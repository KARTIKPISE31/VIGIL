import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getScenarios } from '../api.js';
import { DIFFICULTY, STATUS_LABEL, loadPractice, resetPractice } from '../practice.js';

export default function Practice() {
  const nav = useNavigate();
  const [scenarios, setScenarios] = useState(null);
  const [error, setError] = useState('');
  const [prog, setProg] = useState(loadPractice);
  const [diff, setDiff] = useState('All');
  const [show, setShow] = useState('All');
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    let live = true;
    getScenarios().then((s) => live && setScenarios(s)).catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, []);

  if (!scenarios) {
    return error
      ? <div className="panel"><p role="alert" className="error">{error}</p><button className="btn" onClick={() => window.location.reload()}>Try again</button></div>
      : <p className="muted">Loading…</p>;
  }

  const solved = scenarios.filter((s) => prog[s.id]?.best === 'SAFE').length;
  const attempted = scenarios.filter((s) => prog[s.id]).length;
  const attempts = scenarios.reduce((n, s) => n + (prog[s.id]?.attempts || 0), 0);
  const rows = scenarios.filter((s) => {
    if (diff !== 'All' && DIFFICULTY[s.id] !== diff) return false;
    const isSolved = prog[s.id]?.best === 'SAFE';
    if (show === 'Solved' && !isSolved) return false;
    if (show === 'Unsolved' && isSolved) return false;
    return true;
  });

  const reset = () => { resetPractice(); setProg({}); setConfirm(false); };

  return (
    <div className="practice">
      <h1>Practice arena</h1>
      <p className="lead">Pick any scenario and solve it, like a coding problem. Retry until you handle it safely. Your progress stays in this browser.</p>

      <dl className="figures">
        <div><dt>Solved</dt><dd>{solved} / {scenarios.length}</dd></div>
        <div><dt>Attempted</dt><dd>{attempted}</dd></div>
        <div><dt>Total attempts</dt><dd>{attempts}</dd></div>
      </dl>
      <div className="progress" role="progressbar" aria-label="Scenarios solved" aria-valuemin={0} aria-valuemax={scenarios.length} aria-valuenow={solved}>
        <div style={{ width: `${(solved / scenarios.length) * 100}%` }} />
      </div>

      <section className="panel" aria-labelledby="test-h">
        <h2 id="test-h">Test session</h2>
        <p>Five random scenarios, no feedback until the end, like an exam. You get the full analysis and weakness chart afterwards.</p>
        <div className="actions tight"><button className="btn" onClick={() => nav('/test')}>Start a test session</button></div>
      </section>

      <h2>Scenarios</h2>
      <div className="filters">
        <div className="tabs" role="group" aria-label="Filter by difficulty">
          {['All', 'Easy', 'Medium', 'Hard'].map((d) => (
            <button key={d} type="button" className={'tab' + (diff === d ? ' on' : '')} aria-pressed={diff === d} onClick={() => setDiff(d)}>{d}</button>
          ))}
        </div>
        <div className="tabs" role="group" aria-label="Filter by status">
          {['All', 'Unsolved', 'Solved'].map((d) => (
            <button key={d} type="button" className={'tab' + (show === d ? ' on' : '')} aria-pressed={show === d} onClick={() => setShow(d)}>{d}</button>
          ))}
        </div>
      </div>

      <div className="tablewrap">
        <table className="problems">
          <thead>
            <tr><th>Status</th><th>#</th><th>Scenario</th><th>Channel</th><th>Level</th><th>Tries</th><th><span className="sr">Action</span></th></tr>
          </thead>
          <tbody>
            {rows.map((s) => {
              const pr = prog[s.id];
              const st = pr ? pr.best : null;
              return (
                <tr key={s.id}>
                  <td><span className={'st ' + (st ? st.toLowerCase() : 'none')}>{st ? STATUS_LABEL[st] : 'Not tried'}</span></td>
                  <td>{s.id}</td>
                  <td>{s.subject || s.sender}</td>
                  <td>{s.channel}</td>
                  <td><span className={'diff ' + DIFFICULTY[s.id].toLowerCase()}>{DIFFICULTY[s.id]}</span></td>
                  <td>{pr ? pr.attempts : 0}</td>
                  <td><button className="btn ghost small-btn" onClick={() => nav(`/practice/${s.id}`)}>{pr ? 'Retry' : 'Practise'}</button></td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan="7" className="muted">Nothing matches these filters.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="actions">
        {!confirm
          ? <button className="link" onClick={() => setConfirm(true)}>Reset my progress</button>
          : <>
              <span>Clear all practice progress?</span>
              <button className="btn ghost small-btn" onClick={reset}>Yes, clear it</button>
              <button className="btn ghost small-btn" onClick={() => setConfirm(false)}>Cancel</button>
            </>}
      </div>
    </div>
  );
}