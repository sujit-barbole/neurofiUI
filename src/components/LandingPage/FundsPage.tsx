import { AskSection, CloseSection, SiteFrame, TrustSection } from './SiteParts';

// Every figure on this page is made up. The four funds add up to ₹8,60,000, the shared
// company to ₹59,200 and the yearly fees to ₹8,600.
const FUNDS = [
  { name: 'Fund A', value: '₹3,20,000', shared: '₹25,600', above: [3, 2, 4], below: [3, 4, 2], verdict: 'beats' },
  { name: 'Fund B', value: '₹2,40,000', shared: '₹16,800', above: [4, 3, 2], below: [2, 3, 4], verdict: 'behind' },
  { name: 'Fund C', value: '₹1,80,000', shared: '₹10,800', above: [2, 4, 3], below: [4, 2, 3], verdict: 'close' },
  { name: 'Fund D', value: '₹1,20,000', shared: '₹6,000', above: [3, 3, 3], below: [3, 2, 4], verdict: 'beats' },
] as const;

const VERDICTS = { beats: 'Beats its index', behind: 'Behind its index', close: 'Close to its index' };

const GROWTH = [
  { key: 'fund', label: 'Fund B', rate: 9.4 },
  { key: 'index', label: 'Simple index fund', rate: 12.1 },
];
const TOP_RATE = Math.max(...GROWTH.map((g) => g.rate));

const COMPANIES = 142;
const REPEATED = 31;
const PER_ROW = 16;
// Spreads the repeated companies evenly around the grid (37 and 142 share no factor, so none collide).
const repeated = new Set(Array.from({ length: REPEATED }, (_, i) => (i * 37 + 11) % COMPANIES));

const QUESTIONS = [
  { q: 'What do I own most of?', a: ['One company.', '₹59,200, held through all four of your funds.'] },
  { q: 'Do my funds overlap?', a: ['Yes.', '31 companies are in more than one of your funds.'] },
  { q: 'What do my funds charge?', a: ['About ₹8,600 a year,', 'across all four.'] },
  { q: 'Is any fund behind?', a: ['One.', 'Fund B grew 9.4% a year. A simple index fund grew 12.1%.'] },
];

function Blocks({ sizes, shade }: { sizes: readonly number[]; shade: number }) {
  return (
    <span className="fund-blocks" aria-hidden="true">
      {sizes.map((size, i) => (
        <span key={i} className={`shade-${(i * 2 + shade) % 5}`} style={{ flexGrow: size }} />
      ))}
    </span>
  );
}

/** The home page when the backend experience is "mf": mutual funds first. */
function FundsPage() {
  return (
    <SiteFrame>
      <section className="hero">
        <div>
          <h1>Look inside your mutual funds.</h1>
          <p className="lead">You picked four different funds. They all bought the same company.</p>
        </div>
        <div>
          <ul className="funds" aria-label="Example: one company held by four funds">
            {FUNDS.map((fund, i) => (
              <li key={fund.name}>
                <span className="fund-name">{fund.name}</span>
                <span className="fund-value">{fund.value}</span>
                <span className="fund-stack">
                  <Blocks sizes={fund.above} shade={i} />
                  <span className="fund-shared">{fund.shared}</span>
                  <Blocks sizes={fund.below} shade={i + 3} />
                </span>
              </li>
            ))}
          </ul>
          <p className="note">
            Gold is one company: ₹59,200 of your money, across all four funds. Example figures.
          </p>
        </div>
      </section>

      <section className="owned">
        <div className="half">
          <h2>What do you really own?</h2>
          <p className="lead">
            Four funds. {COMPANIES} companies. <span className="gold">{REPEATED} of them more than once.</span> See
            every name, and how much of your money is in it.
          </p>
        </div>
        <div className="half owned-dots">
          <svg
            viewBox="0 0 480 270"
            role="img"
            aria-label={`${COMPANIES} companies, ${REPEATED} of them in more than one fund`}
          >
            {Array.from({ length: COMPANIES }, (_, i) => (
              <circle
                key={i}
                cx={15 + (i % PER_ROW) * 30}
                cy={15 + Math.floor(i / PER_ROW) * 30}
                r="11"
                className={repeated.has(i) ? 'dot-repeated' : 'dot'}
              />
            ))}
          </svg>
        </div>
      </section>

      <section className="fee">
        <div className="half">
          <h2>Is it earning its fee?</h2>
          <p className="lead">This fund takes ₹3,840 a year. A simple index fund did better.</p>
        </div>
        <div className="half">
          <ul className="growth">
            {GROWTH.map((g) => (
              <li key={g.key} className={`growth-${g.key}`}>
                <span className="growth-label">{g.label}</span>
                <span className="growth-rate">{g.rate}%</span>
                <span className="growth-track" aria-hidden="true">
                  <span style={{ width: `${(g.rate / TOP_RATE) * 100}%` }} />
                </span>
              </li>
            ))}
          </ul>
          <p className="note">
            Yearly growth over 5 years. Made-up example, not a real fund. Past returns don’t promise future ones.
          </p>
        </div>
      </section>

      <section className="verdicts">
        <h2>Every fund.<br />A straight answer.</h2>
        <ul>
          {FUNDS.map((fund) => (
            <li key={fund.name}>
              <span>
                <span className="verdict-name">{fund.name}</span>
                <span className="verdict-value">{fund.value}</span>
              </span>
              <span className={`verdict verdict-${fund.verdict}`}>{VERDICTS[fund.verdict]}</span>
            </li>
          ))}
        </ul>
        <p className="lead">Facts, not tips. You decide.</p>
      </section>

      <AskSection questions={QUESTIONS} />
      <TrustSection limit="It cannot buy, sell or move anything." />
      <CloseSection lines={['Know what', 'you own.']} />
    </SiteFrame>
  );
}

export default FundsPage;
