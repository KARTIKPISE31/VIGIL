// Two small SVG diagrams for the home page. Colours come from CSS classes so they follow the theme.
const STEPS = [
  ['Contact', 'SMS, call, WhatsApp or email'],
  ['Hook', 'Fear, greed or love'],
  ['Pressure', 'Deadline, secrecy, "don\'t call"'],
  ['The ask', 'OTP, PIN, link, fee or transfer'],
  ['Loss', 'Money gone within minutes'],
];

export function ScamAnatomy() {
  return (
    <svg viewBox="0 0 270 400" role="img" aria-label="How a scam unfolds: contact, hook, pressure, the ask, then loss. You can break the chain at the pressure step by verifying on your own." className="dg">
      {STEPS.map(([t, s], i) => {
        const y = 8 + i * 78;
        return (
          <g key={t}>
            <rect x="8" y={y} width="254" height="54" rx="6" className={'dg-box' + (i === 2 ? ' hot' : '') + (i === 4 ? ' end' : '')} />
            <text x="22" y={y + 23} className="dg-t">{t}</text>
            <text x="22" y={y + 42} className="dg-s">{s}</text>
            {i < STEPS.length - 1 && (
              <path d={`M135 ${y + 56} v18 m-5 -6 l5 6 l5 -6`} className="dg-arrow" fill="none" />
            )}
          </g>
        );
      })}
      <text x="254" y="164" textAnchor="end" className="dg-note">break the chain here</text>
    </svg>
  );
}

const BARS = [
  { label: 'Lost in 2024', value: 22845, kind: 'lost' },
  { label: 'Reported lost in 2025', value: 22495, kind: 'lost' },
  { label: 'Saved via 1930 (to Oct 2025)', value: 7130, kind: 'saved' },
];

export function LossBars() {
  const max = 22845;
  return (
    <svg viewBox="0 0 300 190" role="img" aria-label="Bar chart in crore rupees: lost in 2024, 22,845. Reported lost in 2025, 22,495. Saved through the 1930 system up to October 2025, 7,130." className="dg">
      {BARS.map((b, i) => {
        const y = 10 + i * 58;
        const w = (b.value / max) * 230;
        return (
          <g key={b.label}>
            <text x="4" y={y + 12} className="dg-s">{b.label}</text>
            <rect x="4" y={y + 20} width={w} height="18" rx="3" className={'bar ' + b.kind} />
            <text x={Math.min(w + 10, 232)} y={y + 34} className={'dg-v' + (w > 200 ? ' in' : '')}>₹{b.value.toLocaleString('en-IN')} cr</text>
          </g>
        );
      })}
    </svg>
  );
}
