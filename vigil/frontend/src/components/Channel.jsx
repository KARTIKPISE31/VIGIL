// Draws a message the way it would really arrive: SMS, WhatsApp, email, call or web page.
export default function Channel({ channel, sender, subject, message }) {
  const lines = message.split('\n').map((l, i) => <p key={i}>{l}</p>);
  switch (channel) {
    case 'SMS':
      return (
        <figure className="device sms" aria-label="Text message">
          <figcaption className="bar">{sender}</figcaption>
          <div className="bubble">{lines}</div>
        </figure>
      );
    case 'WhatsApp':
      return (
        <figure className="device chat" aria-label="WhatsApp chat">
          <figcaption className="bar">{sender}</figcaption>
          <div className="bubble">{lines}</div>
        </figure>
      );
    case 'email':
      return (
        <figure className="device mail" aria-label="Email">
          <dl className="head">
            <dt>From</dt><dd>{sender}</dd>
            <dt>To</dt><dd>you</dd>
            <dt>Subject</dt><dd>{subject}</dd>
          </dl>
          <div className="body">{lines}</div>
        </figure>
      );
    case 'call':
      return (
        <figure className="device call" aria-label="Phone call">
          <figcaption className="who">{sender}</figcaption>
          <div className="speech">{lines}</div>
        </figure>
      );
    default:
      return (
        <figure className="device web" aria-label="Web page">
          <figcaption className="url">{sender}</figcaption>
          <div className="page">
            {subject && <h3>{subject}</h3>}
            {lines}
          </div>
        </figure>
      );
  }
}
