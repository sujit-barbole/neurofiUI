import { useState } from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

/** Change this one line to an App Store link once the app is approved. */
const AVAILABILITY = 'Coming soon on iPhone';

const INVESTOR_CHARTER_URL =
  'https://www.sebi.gov.in/legal/circulars/jun-2025/investor-charter-for-investment-advisers_94354.html';

// Every figure on this page is made up and consistent with a ₹1,20,000 month.
const SPLIT = [
  { key: 'essentials', label: 'Essentials', amount: 38 },
  { key: 'emis', label: 'EMIs', amount: 22 },
  { key: 'lifestyle', label: 'Lifestyle', amount: 27 },
  { key: 'kept', label: 'Kept', amount: 13 },
];

const FINANCES = [
  { label: 'Savings accounts', detail: '2 accounts', amount: '₹2,10,000' },
  { label: 'Fixed deposits', detail: '1 deposit', amount: '₹3,00,000' },
  { label: 'Mutual funds', detail: '4 funds', amount: '₹8,60,000' },
  { label: 'Stocks', detail: '9 stocks', amount: '₹4,70,000' },
];

// Five checks of 20 points each, as in the app. They add up to the score.
const CHECKS = [
  { label: 'Debt load', points: 17 },
  { label: 'Cash flow', points: 14 },
  { label: 'Safety net', points: 9 },
  { label: 'Investing', points: 14 },
  { label: 'Banking habits', points: 18 },
];
const SCORE = CHECKS.reduce((sum, c) => sum + c.points, 0);
const LOWEST = Math.min(...CHECKS.map((c) => c.points));

const QUESTIONS = [
  { q: 'How much do I keep?', a: ['About ₹15,600 a month.', 'That is ₹13 of every ₹100.'] },
  { q: 'What do my EMIs cost?', a: ['₹26,400 a month.', 'That is ₹22 of every ₹100.'] },
  { q: 'What am I worth?', a: ['₹12,25,000.', 'You own ₹18,40,000 and owe ₹6,15,000.'] },
];

function LandingPage() {
  const [active, setActive] = useState(0);
  const current = QUESTIONS[active];

  return (
    <div className="home">
      <header className="home-header">
        <a href="/" className="home-brand">
          <img src="/logo.svg" alt="" width="34" height="34" />
          <span>Neuro<span className="home-brand-fi">fi</span></span>
        </a>
        <span className="home-status">{AVAILABILITY}</span>
      </header>

      <main>
        <section className="hero">
          <div className="hero-top">
            <h1>Where does every ₹100 go?</h1>
            <p className="lead">Link your bank.<br />Neurofi shows you.</p>
          </div>
          <div>
            <ul className="split" aria-label="Example: where ₹100 goes in a month">
              {SPLIT.map((s) => (
                <li key={s.key} className={`split-${s.key}`} style={{ flexGrow: s.amount }}>
                  <span className="split-amount">₹{s.amount}</span>
                  <span className="split-label">{s.label}</span>
                </li>
              ))}
            </ul>
            <p className="note">An example month</p>
          </div>
        </section>

        <section className="worth">
          <h2>All your money.<br />One number.</h2>
          <p className="lead">Banks, deposits, funds, stocks and loans, together.</p>
          <div className="phone" role="img" aria-label="Neurofi home screen with example figures. Net worth ₹12,25,000.">
            <div className="phone-head">
              <img src="/logo.svg" alt="" width="38" height="38" />
              <div>
                <div className="phone-greeting">Good morning</div>
                <div className="phone-title">Your money today</div>
              </div>
            </div>
            <div className="phone-card">
              <span className="phone-label">Net worth</span>
              <span className="phone-total">₹12,25,000</span>
              <div className="phone-pair">
                <div><span className="phone-label">You own</span><strong>₹18,40,000</strong></div>
                <div><span className="phone-label">You owe</span><strong>₹6,15,000</strong></div>
              </div>
            </div>
            <div className="phone-section">Your finances</div>
            <div className="phone-list">
              {FINANCES.map((f) => (
                <div key={f.label} className="phone-row">
                  <div><strong>{f.label}</strong><span>{f.detail}</span></div>
                  <strong>{f.amount}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="health">
          <div className="health-copy">
            <h2>Is it healthy?</h2>
            <p className="lead">One score. Five checks. And the one thing to fix first.</p>
          </div>
          <div className="health-score">
            <p className="score"><span>{SCORE}</span>/100</p>
            <ul className="checks" aria-label="Example score, out of 20 for each check">
              {CHECKS.map((c) => (
                <li key={c.label} className={c.points === LOWEST ? 'check check-first' : 'check'}>
                  <span>{c.label}</span>
                  <span className="check-track" role="img" aria-label={`${c.points} out of 20`}>
                    <span style={{ width: `${c.points * 5}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="ask">
          <h2>Just ask.</h2>
          <div className="ask-box">
            <div className="ask-answer" aria-live="polite">
              <span className="ask-question">{current.q}</span>
              {current.a.map((line) => <span key={line} className="ask-line">{line}</span>)}
            </div>
            <div className="ask-options">
              {QUESTIONS.map((item, i) => (
                <button key={item.q} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
                  {item.q}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="trust">
          <h2>We can look.<br />We can’t touch.</h2>
          <p className="lead">
            Neurofi gets read-only access, with your consent, through India’s RBI&#8209;regulated Account
            Aggregator system. It cannot move your money.
          </p>
        </section>

        <section className="close">
          <img src="/logo.svg" alt="" width="88" height="88" />
          <h2>Know your money.</h2>
          <p className="lead">{AVAILABILITY}.</p>
        </section>
      </main>

      <footer className="home-footer">
        <nav aria-label="Footer">
          <a href="/about-us.html">About</a>
          <a href="/contact-us.html">Contact</a>
          <a href="/privacy-policy.html">Privacy</a>
          <a href="/terms-conditions.html">Terms</a>
          <a href="/refund-cancellation-policy.html">Refunds</a>
          <a href={INVESTOR_CHARTER_URL} target="_blank" rel="noopener">Investor charter</a>
          <a href="/contact-us.html#grievance">Complaints</a>
          <Link to="/login">Staff login</Link>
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

export default LandingPage;
