import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { getScenarios, postAnswer, postResults } from '../api.js';
import { loadTimerOn, saveResults } from '../store.js';
import { DIFFICULTY, STATUS_LABEL, recordResult } from '../practice.js';
import Channel from '../components/Channel.jsx';
import Timer from '../components/Timer.jsx';
import RedFlagHunt from '../components/RedFlagHunt.jsx';

const EXAM_SIZE = 5;
const fresh = () => ({ qi: 0, stage: 1, stageData: null, seen: [], steps: [], answers: [], phase: 'decide', pending: null, timedOut: false });
const sample = (ids, n) => {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
};

// mode 'learn': one scenario with instant feedback (/practice/:id).
// mode 'test': five random scenarios, no feedback until the end (/test).
export default function Session({ mode }) {
  const { id } = useParams();
  const nav = useNavigate();
  const [scenarios, setScenarios] = useState(null);
  const [error, setError] = useState('');
  const [s, setS] = useState(fresh);
  const [busy, setBusy] = useState(false);
  const [verdict, setVerdict] = useState(null);
  const timerOn = loadTimerOn();

  useEffect(() => {
    let live = true;
    getScenarios().then((x) => live && setScenarios(x)).catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, []);

  const queue = useMemo(() => {
    if (!scenarios) return null;
    const ids = scenarios.map((x) => x.id);
    if (mode === 'test') return sample(ids, EXAM_SIZE);
    return ids.includes(Number(id)) ? [Number(id)] : [];
  }, [scenarios, mode, id]);

  if (!scenarios) {
    return error
      ? <div className="panel"><p role="alert" className="error">{error}</p><button className="btn" onClick={() => window.location.reload()}>Try again</button></div>
      : <p className="muted">Loading…</p>;
  }
  if (queue.length === 0) return <Navigate to="/practice" replace />;

  const sc = scenarios.find((x) => x.id === queue[s.qi]);
  const stageData = s.stage === 1 ? sc.firstStage : s.stageData;
  const seen = s.stage === 1 ? [{ stage: 1, message: sc.firstStage.message }] : s.seen;
  const p = s.pending;
  const isTest = mode === 'test';
  const progress = (s.qi / queue.length) * 100;

  async function finishAll(answers) {
    const result = await postResults({ answers });
    recordResult(result.scenarios);
    if (isTest) {
      saveResults({ answers, result });
      nav('/results');
    } else {
      setVerdict(result.scenarios[0]);
      setS((cur) => ({ ...cur, phase: 'done' }));
    }
  }

  async function completeScenario(cur) {
    const answers = [...cur.answers, { scenarioId: sc.id, steps: cur.steps, timedOut: cur.timedOut }];
    if (cur.qi + 1 < queue.length) {
      setS({ ...fresh(), qi: cur.qi + 1, answers });
      return;
    }
    await finishAll(answers);
  }

  async function submit(choiceId, timedOut = false) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const r = await postAnswer({ scenarioId: sc.id, stage: s.stage, choiceId, timedOut });
      const steps = timedOut ? s.steps : [...s.steps, { stage: s.stage, choiceId }];
      if (isTest) {
        if (r.nextStage) {
          setS({ ...s, steps, stage: r.nextStage.stage, stageData: r.nextStage });
        } else {
          await completeScenario({ ...s, steps, timedOut });
        }
      } else {
        setS({ ...s, steps, timedOut, phase: 'outcome', pending: r });
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function advance() {
    if (p.nextStage) {
      setS({ ...s, stage: p.nextStage.stage, stageData: p.nextStage, phase: 'decide', pending: null,
        seen: [...seen, { stage: p.nextStage.stage, message: p.nextStage.message }] });
    } else {
      setS({ ...s, phase: 'hunt' });
    }
  }

  async function finishLearn() {
    setBusy(true);
    setError('');
    try {
      await finishAll([{ scenarioId: sc.id, steps: s.steps, timedOut: s.timedOut }]);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const retry = () => { setVerdict(null); setS(fresh()); };

  return (
    <div className="game">
      {isTest ? (
        <div className="status">
          <div>
            <span id="prog-l">Test session: question {s.qi + 1} of {queue.length}</span>
            <div className="progress" role="progressbar" aria-labelledby="prog-l" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
              <div style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      ) : (
        <p className="label">Practice · Scenario {sc.id} · {DIFFICULTY[sc.id]}</p>
      )}
      {isTest && <p className="muted small">No feedback until the end. Answer as you would in real life.</p>}

      {error && <p role="alert" className="error">{error}</p>}

      {s.phase !== 'done' && (
        <>
          {stageData.context && <p className="context">{stageData.context}</p>}
          <Channel channel={sc.channel} sender={sc.sender} subject={sc.subject} message={stageData.message} />
        </>
      )}

      {s.phase === 'decide' && (
        <section aria-labelledby="dec-h">
          <h2 id="dec-h">What do you do?</h2>
          {sc.urgent && timerOn && !busy && (
            <Timer key={`${sc.id}-${s.qi}-${s.stage}`} seconds={20} onExpire={() => submit(null, true)} />
          )}
          <ul className="choices">
            {stageData.choices.map((c) => (
              <li key={c.id}><button className="choice" disabled={busy} onClick={() => submit(c.id)}>{c.text}</button></li>
            ))}
          </ul>
        </section>
      )}

      {s.phase === 'outcome' && p && (
        <section className={`panel outcome ${p.timedOut ? 'late' : p.safe ? 'good' : 'bad'}`} aria-live="polite">
          <h2>{p.timedOut ? 'Time ran out' : p.safe ? 'Safe choice' : 'That was risky'}</h2>
          <p>{p.outcome}</p>
          {p.loss > 0 && <p className="loss">You would lose ₹{p.loss.toLocaleString('en-IN')}.</p>}
          <div className="actions">
            <button className="btn" onClick={advance}>{p.nextStage ? 'See what happens next' : 'Spot the red flags'}</button>
          </div>
        </section>
      )}

      {s.phase === 'hunt' && p && (
        <RedFlagHunt key={sc.id} seen={seen} flags={p.redFlags || []} onDone={() => setS({ ...s, phase: 'review' })} />
      )}

      {s.phase === 'review' && p && (
        <section className="panel" aria-labelledby="why-h">
          <h2 id="why-h">Why</h2>
          <p>{p.explanation}</p>
          <div className="actions">
            <button className="btn" disabled={busy} onClick={finishLearn}>See my verdict</button>
          </div>
        </section>
      )}

      {s.phase === 'done' && verdict && (
        <section className="panel" aria-labelledby="v-h">
          <h2 id="v-h">Verdict: <span className={`pill ${verdict.status.toLowerCase()}`}>{STATUS_LABEL[verdict.status]}</span></h2>
          {verdict.moneyLost > 0 && <p className="loss">Lost in this attempt: ₹{verdict.moneyLost.toLocaleString('en-IN')}</p>}
          <ol className="steps">
            {verdict.steps.map((st) => (
              <li key={st.stage}><p><strong>You chose:</strong> {st.choiceText}</p></li>
            ))}
          </ol>
          <h4>What to do in real life</h4>
          <p>{verdict.correctAction}</p>
          <div className="actions">
            <button className="btn" onClick={retry}>Try again</button>
            <button className="btn ghost" onClick={() => nav('/practice')}>Back to practice</button>
          </div>
        </section>
      )}
    </div>
  );
}