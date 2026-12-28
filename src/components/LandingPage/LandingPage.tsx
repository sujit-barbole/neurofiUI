import { useState } from 'react';
import './LandingPage.css';

/** Change this one line to an App Store link once the app is approved. */
const AVAILABILITY = 'Coming soon on iPhone';

// Every figure on this page is made up and consistent with a ₹1,20,000 month.
const SPLIT = [
  { key: 'essentials', label: 'Essentials', amount: 38 },
  { key: 'emis', label: 'EMIs', amount: 22 },
  { key: 'lifestyle', label: 'Lifestyle', amount: 27 },
  { key: 'kept', label: 'Kept', amount: 13 },
];

// Together these show the whole picture. Insurance cover is not part of net worth.
const PIECES = [
  { key: 'worth', label: 'Net worth', amount: '₹12,25,000', note: 'You own ₹18,40,000. You owe ₹6,15,000.' },
  { key: 'funds', label: 'Mutual funds', amount: '₹8,60,000', note: '4 funds' },
  { key: 'stocks', label: 'Stocks', amount: '₹3,80,000', note: '9 stocks' },
  { key: 'savings', label: 'Savings', amount: '₹2,10,000', note: '2 accounts' },
  { key: 'deposits', label: 'Deposits', amount: '₹3,00,000', note: '1 deposit' },
  { key: 'etfs', label: 'ETFs', amount: '₹90,000', note: '2 ETFs' },
  { key: 'spent', label: 'Spent last month', amount: '₹1,04,400', note: '₹15,600 kept' },
  { key: 'cover', label: 'Insurance cover', amount: '₹1,10,00,000', note: '2 policies' },
  { key: 'loans', label: 'Loans', amount: '₹6,15,000', note: '1 loan' },
];

const HOLDINGS = [
  { label: 'Mutual funds', putIn: '₹7,40,000', now: '₹8,60,000' },
  { label: 'Stocks', putIn: '₹4,10,000', now: '₹3,80,000' },
  { label: 'ETFs', putIn: '₹80,000', now: '₹90,000' },
];

const POLICIES = [
  { label: 'Life', cover: '₹1,00,00,000', note: '1 policy' },
  { label: 'Health', cover: '₹10,00,000', note: '1 policy' },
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
  { q: 'What am I worth?', a: ['₹12,25,000.', 'You own ₹18,40,000 and owe ₹6,15,000.'] },
  { q: 'How much do I keep?', a: ['About ₹15,600 a month.', 'That is ₹13 of every ₹100.'] },
  { q: 'Do my funds overlap?', a: ['Yes.', 'Four of your funds own the same company.'] },
  { q: 'What cover do I have?', a: ['₹1 crore of life cover.', '₹10 lakh of health cover.'] },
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
          <div>
            <h1>Your whole financial life. <br />Finally together.</h1>
            <p className="lead">Bank, spending, investments, insurance and loans. One app.</p>
          </div>
          <div>
            <ul className="pieces" aria-label="Example: everything Neurofi brings together">
              {PIECES.map((piece) => (
                <li key={piece.key} className={`piece piece-${piece.key}`}>
                  <span className="piece-label">{piece.label}</span>
                  <span>
                    <span className="piece-amount">{piece.amount}</span>
                    <span className="piece-note">{piece.note}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="note">Example figures</p>
          </div>
        </section>

        <section className="spending">
          <h2>Where does every ₹100 go?</h2>
          <ul className="split" aria-label="Example: where ₹100 goes in a month">
            {SPLIT.map((s) => (
              <li key={s.key} className={`split-${s.key}`} style={{ flexGrow: s.amount }}>
                <span className="split-amount">₹{s.amount}</span>
                <span className="split-label">{s.label}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="portfolio">
          <div className="half">
            <h2>Is your portfolio working?</h2>
            <p className="lead">
              What you put in. What it is now. And what you never noticed: the same company, in four of your funds.
            </p>
            <ul className="holdings">
              {HOLDINGS.map((h) => (
                <li key={h.label}>
                  <span className="holding-label">{h.label}</span>
                  <span className="holding-values">
                    <strong>{h.now}</strong>
                    <span>Put in {h.putIn}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="half overlap">
            <svg viewBox="0 0 440 440" role="img" aria-label="Four funds overlapping on one company">
              <g className="overlap-funds">
                <circle cx="160" cy="160" r="128" />
                <circle cx="280" cy="160" r="128" />
                <circle cx="160" cy="280" r="128" />
                <circle cx="280" cy="280" r="128" />
              </g>
              <circle cx="220" cy="220" r="54" className="overlap-company" />
              <g textAnchor="middle" className="overlap-text">
                <text x="102" y="108">Fund A</text>
                <text x="338" y="108">Fund B</text>
                <text x="102" y="344">Fund C</text>
                <text x="338" y="344">Fund D</text>
                <text x="220" y="216" className="overlap-name">One</text>
                <text x="220" y="237" className="overlap-name">company</text>
              </g>
            </svg>
          </div>
        </section>

        <section className="insurance">
          <h2>Are you covered?</h2>
          <p className="lead">Your policies and your cover, out of the drawer.</p>
          <ul className="policies">
            {POLICIES.map((policy) => (
              <li key={policy.label}>
                <span className="policy-label">{policy.label}</span>
                <span className="policy-cover">{policy.cover}</span>
                <span className="policy-note">{policy.note}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="health">
          <div className="half health-copy">
            <h2>Is it all healthy?</h2>
            <p className="lead">One score. Five checks. And the one thing to fix first.</p>
          </div>
          <div className="half">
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
          <h2>Know your money.<br />All of it.</h2>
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

export default LandingPage;
