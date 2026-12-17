import { Navigate, Link, useNavigate } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { loadResults, newGame, saveGame, saveResults, money } from '../store.js';

const LABEL = {
  SAFE: 'Handled safely',
  RECOVERED: 'Recovered',
  UNSAFE: 'Fell for it',
  NOT_HANDLED: 'Not handled (time ran out)',
};

export default function Results() {
  const nav = useNavigate();
  const saved = loadResults();
  if (!saved || !saved.result) return <Navigate to="/" replace />;
  const r = saved.result;
  const review = r.scenarios.filter((s) => s.status !== 'SAFE');

  const again = () => { saveResults(null); saveGame(newGame()); nav('/play'); };

  return (
    <div className="results">
      <h1>Your results</h1>
      <p className="lead">
        You handled <strong>{r.safe} of {r.total}</strong> scenarios safely.
        {r.recovered > 0 && <> You recovered in {r.recovered} more.</>}
      </p>

      <dl className="figures">
        <div><dt>Handled safely</dt><dd>{r.safe}</dd></div>
        <div><dt>Recovered</dt><dd>{r.recovered}</dd></div>
        <div><dt>Fell for it</dt><dd>{r.unsafe}</dd></div>
        <div><dt>Not handled</dt><dd>{r.notHandled}</dd></div>
        <div><dt>Money saved</dt><dd>{money(r.moneySaved)}</dd></div>
        <div><dt>Money lost</dt><dd>{money(r.moneyLost)}</dd></div>
        <div><dt>Wallet left</dt><dd>{money(r.walletEnd)}</dd></div>
      </dl>
      <p className="muted small">
        Money saved is what you kept compared with taking the worst choice in each scenario.
        Recovered means you slipped but escaped at a later stage, so it does not count as safe.
      </p>

      <section aria-labelledby="weak-h" className="chart-block">
        <h2 id="weak-h">Your weak spots</h2>
        <p className="muted">Share of scenarios handled safely in each category.</p>
        <div className="chart" role="img" aria-label={'Percent handled safely by category: ' + r.categories.map((c) => `${c.category} ${c.percentSafe}%`).join(', ')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={r.categories} margin={{ top: 22, right: 8, left: -12, bottom: 4 }}>
              <CartesianGrid vertical={false} stroke="#294463" />
              <XAxis dataKey="category" interval={0} angle={-30} textAnchor="end" height={64} tick={{ fontSize: 12, fill: "#E7EDF4" }} />
              <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} unit="%" tick={{ fontSize: 12, fill: "#97A9BE" }} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,.06)' }} contentStyle={{ background: '#13283F', border: '1px solid #294463', color: '#E7EDF4' }} labelStyle={{ color: '#E7EDF4' }} itemStyle={{ color: '#E7EDF4' }} formatter={(v) => [`${v}%`, 'Handled safely']} />
              <Bar dataKey="percentSafe" fill="#FFB400" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                <LabelList dataKey="percentSafe" position="top" formatter={(v) => `${v}%`} style={{ fontSize: 12, fill: "#E7EDF4" }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section aria-labelledby="rev-h">
        <h2 id="rev-h">Review of your mistakes</h2>
        {review.length === 0 && <p>You handled every scenario safely. Nothing to review.</p>}
        {review.map((s) => (
          <article className="review" key={s.scenarioId}>
            <h3>Scenario {s.scenarioId}: {s.category} ({s.channel})</h3>
            <p className={`pill ${s.status.toLowerCase()}`}>{s.genuine && s.status === 'UNSAFE' ? 'Got a genuine message wrong' : LABEL[s.status]}</p>

            <h4>What happened</h4>
            <ol className="steps">
              {s.steps.map((st) => (
                <li key={st.stage}>
                  <p><strong>You chose:</strong> {st.choiceText}</p>
                  <p>{st.outcome}{st.loss > 0 && <> (−{money(st.loss)})</>}</p>
                </li>
              ))}
            </ol>

            <h4>Why it was risky</h4>
            <p>{s.explanation}</p>

            <h4>Red flags</h4>
            {s.redFlags.length > 0
              ? <ul>{s.redFlags.map((f) => <li key={f}>{f}</li>)}</ul>
              : <p>None. This message was genuine.</p>}

            <h4>What to do in real life</h4>
            <p>{s.correctAction}</p>
          </article>
        ))}
      </section>

      <div className="actions">
        <button className="btn" onClick={again}>Play again</button>
        <Link className="btn ghost" to="/recovery">Recovery drill</Link>
      </div>
    </div>
  );
}
