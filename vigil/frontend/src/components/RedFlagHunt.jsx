import { useMemo, useState } from 'react';

const split = (m) => m.split(/\n+|(?<=[.!?])\s+/).filter(Boolean);

// The player taps the lines that looked suspicious, then sees which red flags they missed. No score effect.
export default function RedFlagHunt({ seen, flags, onDone }) {
  const [picked, setPicked] = useState(new Set());
  const [checked, setChecked] = useState(false);

  const blocks = useMemo(() => seen.map((s) => ({
    stage: s.stage,
    chunks: split(s.message).map((text) => ({
      text,
      flag: flags.some((f) => f.stage === s.stage && text.includes(f.phrase)),
    })),
  })), [seen, flags]);

  const total = blocks.reduce((n, b) => n + b.chunks.filter((c) => c.flag).length, 0);
  const found = blocks.reduce((n, b) => n + b.chunks.filter((c, i) => c.flag && picked.has(`${b.stage}:${i}`)).length, 0);

  const toggle = (key) => {
    if (checked) return;
    const next = new Set(picked);
    next.has(key) ? next.delete(key) : next.add(key);
    setPicked(next);
  };

  return (
    <section className="panel" aria-labelledby="hunt-h">
      <h2 id="hunt-h">Spot the red flags</h2>
      <p className="muted">
        {total === 0
          ? 'Tap any line that looked suspicious to you. This does not change your score.'
          : 'Tap the lines that should have made you suspicious. This does not change your score.'}
      </p>
      {blocks.map((b) => (
        <div className="hunt-block" key={b.stage}>
          {blocks.length > 1 && <h3>Stage {b.stage}</h3>}
          <ul className="chunks">
            {b.chunks.map((c, i) => {
              const key = `${b.stage}:${i}`;
              const on = picked.has(key);
              let state = '', tag = '';
              if (checked) {
                if (c.flag && on) { state = 'hit'; tag = 'Found'; }
                else if (c.flag) { state = 'missed'; tag = 'Missed'; }
                else if (on) { state = 'false'; tag = 'Not a red flag'; }
              }
              return (
                <li key={key}>
                  <button type="button" className={`chunk ${on ? 'on' : ''} ${state}`} aria-pressed={on} onClick={() => toggle(key)}>
                    {c.text}{tag && <span className="tag">{tag}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {checked && (
        <p className="summary" role="status">
          {total === 0
            ? 'This message was genuine. There were no red flags to find.'
            : `You found ${found} of ${total} red flags.`}
        </p>
      )}
      <div className="actions">
        {!checked && <button className="btn" onClick={() => setChecked(true)}>Check my picks</button>}
        {checked && <button className="btn" onClick={onDone}>Continue</button>}
        {!checked && <button className="btn ghost" onClick={onDone}>Skip</button>}
      </div>
    </section>
  );
}
