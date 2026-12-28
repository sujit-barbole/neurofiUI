import { useState, type ReactNode } from 'react';
import './LandingPage.css';

/** Change this one line to an App Store link once the app is approved. */
const AVAILABILITY = 'Coming soon on iPhone';

/** Header and footer shared by both versions of the home page. */
export function SiteFrame({ children }: { children?: ReactNode }) {
  return (
    <div className="home">
      <header className="home-header">
        <a href="/" className="home-brand">
          <img src="/logo.svg" alt="" width="34" height="34" />
          <span>Neuro<span className="home-brand-fi">fi</span></span>
        </a>
        <span className="home-status">{AVAILABILITY}</span>
      </header>

      <main>{children}</main>

      <footer className="home-footer">
        <nav aria-label="Footer">
          <a href="/about-us.html">About</a>
          <a href="/contact-us.html">Contact</a>
          <a href="/privacy-policy.html">Privacy</a>
          <a href="/terms-conditions.html">Terms</a>
          <a href="/refund-cancellation-policy.html">Refunds</a>
          <a href="/contact-us.html#grievance">Complaints</a>
        </nav>
        <p className="home-footer-legal">
          NeuroFi Wealth Advisory. SEBI Registered Investment Adviser, registration no. INA000023029, valid
          from 16 July 2026 until suspended or cancelled.<br />
          33, 1st Floor, 1st Main, 1st Cross, Lakshmipura Layout, Devasandra, K R Puram, Bengaluru, Karnataka
          560036. <a href="tel:+919113662144">+91 91136 62144</a>. <a href="mailto:staff@neurofi.com">staff@neurofi.com</a>
        </p>
        <p>
          Investment in securities market are subject to market risks. Read all the related documents carefully
          before investing. Registration granted by SEBI and certification from NISM in no way guarantee
          performance of the intermediary or provide any assurance of returns to investors.
        </p>
        <p>Figures shown are examples. © 2026 NeuroFi Wealth Advisory.</p>
      </footer>
    </div>
  );
}

export type Question = { q: string; a: string[] };

export function AskSection({ questions }: { questions: Question[] }) {
  const [active, setActive] = useState(0);
  const current = questions[active];

  return (
    <section className="ask">
      <h2>Just ask.</h2>
      <div className="ask-box">
        <div className="ask-answer" aria-live="polite">
          <span className="ask-question">{current.q}</span>
          {current.a.map((line) => <span key={line} className="ask-line">{line}</span>)}
        </div>
        <div className="ask-options">
          {questions.map((item, i) => (
            <button key={item.q} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
              {item.q}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TrustSection({ limit }: { limit: string }) {
  return (
    <section className="trust">
      <h2>We can look.<br />We can’t touch.</h2>
      <p className="lead">
        Neurofi gets read-only access, with your consent, through India’s RBI&#8209;regulated Account
        Aggregator system. {limit}
      </p>
    </section>
  );
}

export function CloseSection({ lines }: { lines: [string, string] }) {
  return (
    <section className="close">
      <img src="/logo.svg" alt="" width="88" height="88" />
      <h2>{lines[0]}<br />{lines[1]}</h2>
      <p className="lead">{AVAILABILITY}.</p>
    </section>
  );
}
