import { AskSection, CloseSection, SiteFrame, TrustSection } from './SiteParts';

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

/** The home page when the backend experience is "pfm": the whole financial life. */
function LandingPage() {
  return (
    <SiteFrame>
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

      <AskSection questions={QUESTIONS} />
      <TrustSection limit="It cannot move your money." />
      <CloseSection lines={['Know your money.', 'All of it.']} />
    </SiteFrame>
  );
}

export default LandingPage;
