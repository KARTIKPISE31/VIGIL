import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { getScenarios, postAnswer, postResults } from '../api.js';
import { loadGame, saveGame, saveResults, loadTimerOn, saveTimerOn, newGame, money } from '../store.js';
import Channel from '../components/Channel.jsx';
import Timer from '../components/Timer.jsx';
import RedFlagHunt from '../components/RedFlagHunt.jsx';

export default function Game() {
  const nav = useNavigate();
  const [scenarios, setScenarios] = useState(null);
  const [error, setError] = useState('');
  const [game, setGame] = useState(loadGame);
  const [busy, setBusy] = useState(false);
  const [timerOn, setTimerOn] = useState(loadTimerOn);

  useEffect(() => {
    let live = true;
    getScenarios().then((s) => live && setScenarios(s)).catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, []);
  useEffect(() => { if (game) saveGame(game); }, [game]);
  useEffect(() => { if (game && game.finished) nav('/results', { replace: true }); }, [game, nav]);

  if (!game) return <Navigate to="/" replace />;
  if (game.finished) return null;
  if (!scenarios) {
    return error
      ? <div className="panel"><p role="alert" className="error">{error}</p><button className="btn" onClick={() => window.location.reload()}>Try again</button></div>
      : <p className="muted">Loading scenarios…</p>;
  }
  if (game.idx >= scenarios.length) return <Navigate to="/" replace />;

  const sc = scenarios[game.idx];
  const stageData = game.stage === 1 ? sc.firstStage : game.stageData;
  const seen = game.stage === 1 ? [{ stage: 1, message: sc.firstStage.message }] : game.seen;
  const p = game.pending;
  const scenarioEnded = game.phase === 'hunt' || game.phase === 'review' || (game.phase === 'outcome' && p && !p.nextStage);
  const progress = ((game.idx + (scenarioEnded ? 1 : 0)) / scenarios.length) * 100;

  async function submit(choiceId, timedOut = false) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const r = await postAnswer({ scenarioId: sc.id, stage: game.stage, choiceId, timedOut });
      const deducted = Math.min(game.wallet, r.loss);
      setGame({
        ...game,
        wallet: game.wallet - deducted,
        steps: timedOut ? game.steps : [...game.steps, { stage: game.stage, choiceId }],
        timedOut,
        phase: 'outcome',
        pending: { ...r, deducted },
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function advance() {
    if (p.nextStage) {
      setGame({
        ...game, stage: p.nextStage.stage, stageData: p.nextStage, phase: 'decide', pending: null,
        seen: [...seen, { stage: p.nextStage.stage, message: p.nextStage.message }],
      });
    } else {
      setGame({ ...game, phase: 'hunt' });
    }
  }

  async function finishScenario() {
    const answers = [...game.answers, { scenarioId: sc.id, steps: game.steps, timedOut: game.timedOut }];
    if (game.idx + 1 < scenarios.length) {
      setGame({ ...newGame(), idx: game.idx + 1, wallet: game.wallet, answers });
      return;
    }
    setBusy(true);
    setError('');
    try {
      const result = await postResults({ answers });
      saveResults({ answers, result });
      setGame({ ...game, answers, finished: true, phase: 'done' });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const toggleTimer = () => { const v = !timerOn; setTimerOn(v); saveTimerOn(v); };
  const isLast = game.idx + 1 >= scenarios.length;

  return (
    <div className="game">
      <div className="status">
        <div>
          <span id="prog-l">Scenario {game.idx + 1} of {scenarios.length}</span>
          <div className="progress" role="progressbar" aria-labelledby="prog-l" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
            <div style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div className="wallet">
          <span className="muted">Wallet</span>
          <strong>{money(game.wallet)}</strong>
        </div>
      </div>

      <div className="timer-switch">
        <button className="link" onClick={toggleTimer} aria-pressed={timerOn}>
          Pressure timer: {timerOn ? 'on (turn off)' : 'off (turn on)'}
        </button>
      </div>

      {error && <p role="alert" className="error">{error}</p>}

      {stageData.context && <p className="context">{stageData.context}</p>}
      <Channel channel={sc.channel} sender={sc.sender} subject={sc.subject} message={stageData.message} />

      {game.phase === 'decide' && (
        <section aria-labelledby="dec-h">
          <h2 id="dec-h">What do you do?</h2>
          {sc.urgent && timerOn && !busy && (
            <Timer key={`${sc.id}-${game.stage}`} seconds={20} onExpire={() => submit(null, true)} />
          )}
          <ul className="choices">
            {stageData.choices.map((c) => (
              <li key={c.id}>
                <button className="choice" disabled={busy} onClick={() => submit(c.id)}>{c.text}</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {game.phase === 'outcome' && p && (
        <section className={`panel outcome ${p.timedOut ? 'late' : p.safe ? 'good' : 'bad'}`} aria-live="polite">
          <h2>{p.timedOut ? 'Time ran out' : p.safe ? 'Safe choice' : 'That was risky'}</h2>
          <p>{p.outcome}</p>
          {p.deducted > 0 && <p className="loss">You lose {money(p.deducted)}. Wallet: {money(game.wallet)}.</p>}
          {p.loss > p.deducted && <p className="muted">The wallet cannot go below ₹0.</p>}
          <div className="actions">
            <button className="btn" onClick={advance}>
              {p.nextStage ? 'See what happens next' : 'Spot the red flags'}
            </button>
          </div>
        </section>
      )}

      {game.phase === 'hunt' && p && (
        <>
          <RedFlagHunt key={sc.id} seen={seen} flags={p.redFlags || []} onDone={() => setGame({ ...game, phase: 'review' })} />
        </>
      )}

      {game.phase === 'review' && p && (
        <section className="panel" aria-labelledby="why-h">
          <h2 id="why-h">Why</h2>
          <p>{p.explanation}</p>
          <div className="actions">
            <button className="btn" disabled={busy} onClick={finishScenario}>
              {isLast ? 'See my results' : 'Next scenario'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
