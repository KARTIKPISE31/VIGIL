import { useEffect, useRef, useState } from 'react';

// Counts down while mounted. The parent mounts it only while a decision is open.
export default function Timer({ seconds = 20, onExpire }) {
  const [left, setLeft] = useState(seconds);
  const cb = useRef(onExpire);
  cb.current = onExpire;

  useEffect(() => {
    const end = Date.now() + seconds * 1000;
    const t = setInterval(() => {
      const l = Math.max(0, (end - Date.now()) / 1000);
      setLeft(l);
      if (l <= 0) { clearInterval(t); cb.current(); }
    }, 200);
    return () => clearInterval(t);
  }, [seconds]);

  return (
    <div className={'timer' + (left <= 6 ? ' low' : '')} role="timer">
      <span>Urgent. Decide within {seconds} seconds: {Math.ceil(left)} left</span>
      <div className="track"><div className="fill" style={{ width: `${(left / seconds) * 100}%` }} /></div>
    </div>
  );
}
