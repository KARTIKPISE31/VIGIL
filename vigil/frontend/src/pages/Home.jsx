import { Link, useNavigate } from 'react-router-dom';
import { newGame, saveGame, saveResults } from '../store.js';

export default function Home() {
  const nav = useNavigate();
  const start = () => {
    saveResults(null);
    saveGame(newGame());
    nav('/play');
  };
  return (
    <div className="home">
      <div className="intro">
        <h1>Get Fooled Here, Not Out There</h1>
        <p className="lead">
          Scammers send messages and make calls that look real. Here you meet ten of them in a safe place,
          choose what to do, and see what it would have cost you.
        </p>
        <p>
          Some messages are genuine, so you will also practise telling the real from the fake.
          No login, and nothing you do here touches real money.
        </p>
        <div className="actions">
          <button className="btn big" onClick={start}>Start the game</button>
          <Link className="btn ghost" to="/recovery">Been scammed? Open the recovery drill</Link>
        </div>
      </div>
      <aside className="sample" aria-label="Example of a scam message">
        <figure className="device sms">
          <figcaption className="bar">AX-NOVABK</figcaption>
          <div className="bubble">
            <p>NOVA BANK: Your account <mark>will be blocked today</mark> due to incomplete KYC. Update now at <mark>http://nova-bank-kyc.example/update</mark></p>
          </div>
        </figure>
        <p className="muted">The underlined parts are red flags. You will learn to spot them.</p>
      </aside>
      <section className="how">
        <h2>How a round works</h2>
        <ol>
          <li>Read the message as it would arrive on your phone or inbox.</li>
          <li>Choose what you would do. Some scenarios give you only 20 seconds.</li>
          <li>See the result, and what it cost your ₹50,000 virtual wallet.</li>
          <li>Tap the red flags you noticed, then see the ones you missed.</li>
        </ol>
      </section>
    </div>
  );
}
