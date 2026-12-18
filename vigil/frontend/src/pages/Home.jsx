import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { newGame, saveGame, saveResults } from '../store.js';
import { LossBars, ScamAnatomy } from '../components/Diagrams.jsx';

const reduced = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function CountUp({ to }) {
  const [v, setV] = useState(reduced() ? to : 0);
  useEffect(() => {
    if (reduced()) { setV(to); return undefined; }
    let raf, t0;
    const step = (t) => {
      if (!t0) t0 = t;
      const p = Math.min(1, (t - t0) / 1400);
      setV(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{Math.round(v).toLocaleString('en-IN')}</>;
}

const STATS = [
  { to: 22845, unit: 'crore rupees', text: 'lost to cyber fraud in India in 2024, across 36.37 lakh complaints.', src: 'Government data given to Parliament, July 2025' },
  { to: 22495, unit: 'crore rupees', text: 'in fraud reported on the national portal in 2025. Cases kept rising.', src: 'National Cyber Crime Reporting Portal, 2025' },
  { to: 7130, unit: 'crore rupees', text: 'saved in 23 lakh+ complaints, because victims called 1930 quickly.', src: 'PIB, Ministry of Home Affairs, to 31 Oct 2025' },
];

const FLAGS = [
  { id: 'a', text: 'will be blocked today', why: 'A threat with a deadline. Banks do not work this way.' },
  { id: 'b', text: 'http://nova-bank-kyc.example/update', why: 'A link to a look-alike site. Open your bank app yourself.' },
  { id: 'c', text: 'Ignore and you lose access', why: 'Pressure to act before you think.' },
];

function Demo() {
  const [found, setFound] = useState([]);
  const toggle = (id) => setFound((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  const Flag = ({ id }) => {
    const f = FLAGS.find((x) => x.id === id);
    const on = found.includes(id);
    return <button type="button" className={'flag' + (on ? ' found' : '')} aria-pressed={on} onClick={() => toggle(id)}>{f.text}</button>;
  };
  return (
    <div className="demo">
      <p className="label">Try it: tap the red flags</p>
      <figure className="device sms">
        <figcaption className="bar">AX-NOVABK</figcaption>
        <div className="bubble">
          <p>NOVA BANK: Your account <Flag id="a" /> due to incomplete KYC. Update PAN now at <Flag id="b" />. <Flag id="c" />.</p>
        </div>
      </figure>
      <p className="label" role="status">Found {found.length} of {FLAGS.length}</p>
      <ul className="whys">
        {FLAGS.filter((f) => found.includes(f.id)).map((f) => (<li key={f.id}><strong>{f.text}</strong>: {f.why}</li>))}
      </ul>
    </div>
  );
}

const TRICKS = [
  { k: 'UPI', what: 'A request to "receive" money that actually takes it from you.', tell: 'Receiving money never needs a PIN.' },
  { k: 'Phishing', what: 'An SMS or email with a link to a fake bank, courier or portal.', tell: 'A deadline plus a link.' },
  { k: 'OTP', what: 'A caller who says they are protecting your account and needs one code.', tell: 'Anyone who asks for an OTP is the scam.' },
  { k: 'Job', what: 'Easy work and high pay, then a fee to get started, then bigger deposits.', tell: 'You pay to get paid.' },
  { k: 'Impersonation', what: 'A fake police officer, or a "relative" on a new number.', tell: 'Fear or love, plus urgency, plus secrecy.' },
  { k: 'CSRF', what: 'A link that makes your logged-in browser act for an attacker.', tell: 'Log out of banking. Skip unknown links.' },
  { k: 'Genuine', what: 'Real messages exist too. Calling everything a scam also costs you.', tell: 'You asked for it, no link, no pressure.' },
];

function Tricks() {
  const [i, setI] = useState(0);
  const t = TRICKS[i];
  return (
    <div className="tricks">
      <h2>What you will face</h2>
      <div className="tabs" role="group" aria-label="Scam categories">
        {TRICKS.map((x, n) => (
          <button key={x.k} type="button" className={'tab' + (n === i ? ' on' : '')} aria-pressed={n === i} onClick={() => setI(n)}>{x.k}</button>
        ))}
      </div>
      <div className="trick" aria-live="polite">
        <p>{t.what}</p>
        <p className="tell"><span className="label">The tell</span> {t.tell}</p>
      </div>
    </div>
  );
}

const RULES = [
  'A real bank never needs your OTP.',
  'Urgency is a tool. Scammers use it so you cannot think.',
  'Receiving money never needs a PIN.',
  'If a message scares you or thrills you, pause. Both are the hook.',
  'Hang up, look up the number yourself, then call back.',
];

function Rules() {
  const [i, setI] = useState(0);
  return (
    <figure className="rule">
      <blockquote aria-live="polite">{RULES[i]}</blockquote>
      <figcaption className="label">VIGIL rule {i + 1} of {RULES.length}</figcaption>
      <div className="actions tight">
        <button type="button" className="btn ghost small-btn" onClick={() => setI((i + RULES.length - 1) % RULES.length)}>Previous</button>
        <button type="button" className="btn ghost small-btn" onClick={() => setI((i + 1) % RULES.length)}>Next rule</button>
      </div>
    </figure>
  );
}

export default function Home() {
  const nav = useNavigate();
  const start = () => { saveResults(null); saveGame(newGame()); nav('/play'); };

  return (
    <div className="home">
      <div className="tape" aria-hidden="true" />

      <section className="hero">
        <div>
          <p className="label">Scam awareness training · India</p>
          <h1>Get Fooled Here, Not Out There</h1>
          <p className="lead">
            Email and messaging apps filter links and spam. They cannot filter your feelings. Scammers write
            messages that look real, sound urgent and arrive at the worst moment. You learn to spot them by practising.
          </p>
          <p>
            Ten realistic situations. You decide, you see what it would have cost you, and you find out what to do instead.
            Some messages are genuine, so you also learn not to panic at everything.
          </p>
          <div className="actions">
            <button className="btn big" onClick={start}>Start the game</button>
            <Link className="btn ghost" to="/practice">Practice arena</Link>
            <Link className="btn ghost" to="/recovery">Been scammed? Recovery drill</Link>
          </div>
        </div>
        <Demo />
      </section>

      <section className="why" aria-labelledby="why-h">
        <h2 id="why-h">Why this matters</h2>
        <p className="lead narrow-p">
          Cyber fraud is now one of the most common crimes in India. Most victims are not careless.
          They were rushed, frightened or flattered at the exact moment the message arrived.
        </p>
        <div className="stats">
          {STATS.map((s) => (
            <div className="stat" key={s.to}>
              <p className="num">₹<CountUp to={s.to} /></p>
              <p className="unit">{s.unit}</p>
              <p>{s.text}</p>
              <p className="src">{s.src}</p>
            </div>
          ))}
        </div>
        <p className="src wide">
          Figures are rounded and count only reported cases. Reports use different counting methods, so check cybercrime.gov.in
          and pib.gov.in for the latest numbers.
        </p>
      </section>

      <section className="trio">
        <aside aria-labelledby="d1">
          <h2 id="d1">Anatomy of a scam</h2>
          <ScamAnatomy />
        </aside>
        <div>
          <Tricks />
          <Rules />
        </div>
        <aside aria-labelledby="d2">
          <h2 id="d2">The cost, in ₹ crore</h2>
          <LossBars />
          <div className="sos">
            <p className="label">If it already happened</p>
            <p className="big-num">1930</p>
            <p>Call the cyber crime helpline, then report at <strong>cybercrime.gov.in</strong>. The first hours matter most.</p>
          </div>
        </aside>
      </section>

      <section className="cta">
        <h2>Ready to get fooled safely?</h2>
        <div className="actions">
          <button className="btn big" onClick={start}>Start the game</button>
        </div>
        <p className="src">No login. Nothing you type is stored. All names, numbers and links in the game are made up.</p>
      </section>
    </div>
  );
}
