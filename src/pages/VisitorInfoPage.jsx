import { useState } from "react";
import { Send, ShieldCheck } from "lucide-react";
import { FAQS, SEASONS, VISITOR_GUIDES } from "../data/heritageData.js";

export default function VisitorInfoPage() {
  const [form, setForm] = useState({ name: "", email: "", topic: "General Planning", message: "" });
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setFeedback({ type: "error", text: "Please enter your name (at least 2 characters)." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setFeedback({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (form.message.trim().length < 10) {
      setFeedback({ type: "error", text: "Please enter at least 10 characters describing your question." });
      return;
    }
    setFeedback({
      type: "success",
      text: `Thank you, ${form.name.trim()}. Your demo enquiry about "${form.topic}" was validated locally (no external backend attached).`
    });
    setForm({ name: "", email: "", topic: "General Planning", message: "" });
  };

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-intro">
          <h1>Visitor Information &amp; Preparation</h1>
          <p>
            Practical travel guidance for Maharashtra heritage circuits. Live transport timetables, entry tariffs, and real-time weather should always be confirmed directly with official operators.
          </p>
        </div>

        <div className="guide-four-grid">
          {VISITOR_GUIDES.map((g) => (
            <div className="panel" key={g.title}>
              <h3>
                <ShieldCheck size={17} style={{ color: "var(--forest)", marginRight: 6, verticalAlign: "-3px" }} aria-hidden="true" />
                {g.title}
              </h3>
              <ul className="detail-list" style={{ marginTop: 12 }}>
                {g.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="visitor-grid" id="seasons" style={{ marginTop: 40 }}>
          <div>
            <h2 style={{ marginBottom: 16 }}>Seasonal Considerations</h2>
            <div className="info-table-wrap">
              <table className="info-table">
                <thead>
                  <tr>
                    <th>Season</th>
                    <th>Best stops</th>
                    <th>Planning notes</th>
                  </tr>
                </thead>
                <tbody>
                  {SEASONS.map((s) => (
                    <tr key={s.season}>
                      <td>
                        <strong>{s.season}</strong>
                        <br />
                        {s.months}
                      </td>
                      <td>{s.stops}</td>
                      <td>{s.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="faq-list">
              {FAQS.map((faq, idx) => (
                <details className="faq-item" key={faq.q} open={idx === 0}>
                  <summary>{faq.q}</summary>
                  <p>{faq.a}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="panel" id="enquiry">
            <h2 style={{ fontSize: "1.65rem", marginBottom: 6 }}>Ask a Trail Question</h2>
            <p className="sample-note" style={{ marginBottom: 18 }}>
              Frontend validation demo — no information leaves your browser.
            </p>
            <form className="enquiry-form" onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="vName">Full name</label>
                  <input
                    id="vName"
                    type="text"
                    placeholder="e.g., Aarav Deshmukh"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="vEmail">Email address</label>
                  <input
                    id="vEmail"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="vTopic">Topic</label>
                <select id="vTopic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                  <option>General Planning</option>
                  <option>Sangamner &amp; Akole Trail</option>
                  <option>Harishchandragad &amp; Raigad Forts</option>
                  <option>Ellora &amp; Sambhajinagar</option>
                  <option>Homestays &amp; Food Culture</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="vMessage">Your question</label>
                <textarea
                  id="vMessage"
                  placeholder="Share what you would like to plan or verify..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required
                />
              </div>
              <button className="btn btn-primary" type="submit">
                <Send size={15} />
                Validate &amp; Submit
              </button>
              {feedback && (
                <div className={`form-feedback is-${feedback.type}`} role="status" aria-live="polite">
                  {feedback.text}
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
