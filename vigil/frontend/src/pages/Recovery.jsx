import { useState } from 'react';
import { Link } from 'react-router-dom';

const STEPS = [
  { id: 1, title: 'Call your bank to block the account or card', why: 'Every minute counts. Use the number on your card or in the official app, not one from a message.' },
  { id: 2, title: 'Call the 1930 cyber crime helpline', why: 'Early reports give the best chance of freezing the money before it moves on.' },
  { id: 3, title: 'Report at cybercrime.gov.in', why: 'File a complaint on the national portal with every detail you have.' },
  { id: 4, title: 'Keep screenshots and transaction IDs', why: 'Save chats, numbers, links and payment references. Do not delete anything. Start saving as soon as you can.' },
  { id: 5, title: 'Change your passwords', why: 'Start with banking, email and UPI. Use new passwords and turn on two-step login.' },
];

const shuffle = () => {
  const a = [...STEPS];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export default function Recovery() {
  const [pool, setPool] = useState(shuffle);
  const [done, setDone] = useState([]);
  const [misses, setMisses] = useState(0);
  const [hint, setHint] = useState('');

  const pick = (step) => {
    if (step.id === done.length + 1) {
      setDone([...done, step]);
      setPool(pool.filter((s) => s.id !== step.id));
      setHint('');
    } else {
      setMisses(misses + 1);
      setHint('Not yet. Ask yourself what stops more money leaving, and what can wait.');
    }
  };
  const reset = () => { setPool(shuffle()); setDone([]); setMisses(0); setHint(''); };
  const finished = pool.length === 0;

  return (
    <div className="recovery">
      <h1>You've been scammed. What now?</h1>
      <p className="lead">Stay calm and act in the right order. Tap the step you would do next.</p>

      {done.length > 0 && (
        <ol className="done" aria-label="Steps you have done">
          {done.map((s) => (<li key={s.id}><strong>{s.title}</strong><p>{s.why}</p></li>))}
        </ol>
      )}

      {!finished && (
        <section aria-labelledby="next-h">
          <h2 id="next-h">What comes next? (step {done.length + 1} of {STEPS.length})</h2>
          <ul className="choices">
            {pool.map((s) => (<li key={s.id}><button className="choice" onClick={() => pick(s)}>{s.title}</button></li>))}
          </ul>
          <p role="status" className="hint">{hint}</p>
        </section>
      )}

      {finished && (
        <section className="panel good" role="status">
          <h2>All five steps done</h2>
          <p>{misses === 0 ? 'No wrong taps. ' : `You tapped the wrong step ${misses} time${misses > 1 ? 's' : ''}. `}
            Remember: bank first, then 1930, then cybercrime.gov.in. Keep your evidence, and change your passwords.</p>
        </section>
      )}

      <div className="actions">
        <button className="btn ghost" onClick={reset}>Start the drill again</button>
        <Link className="btn ghost" to="/">Home</Link>
      </div>
    </div>
  );
}
