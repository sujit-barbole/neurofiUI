import { fundsStory } from './fundsStory';
import { AppSection, AskSection, Bar, EndSection, MotionPage, Step, Story, TrustSection } from './MotionParts';

// Every figure on this page is made up. The funds add up to ₹8,60,000, the shared company
// to ₹59,200 (₹25,600 + ₹16,800 + ₹10,800 + ₹6,000) and the yearly fees to ₹8,600.
const FUNDS = [
  { name: 'Fund A', value: '₹3,20,000', note: 'Beats its index', title: 'Earning its fee', rate: 14.2, index: 12.6, fee: '₹2,240', behind: false },
  { name: 'Fund B', value: '₹2,40,000', note: 'Behind its index', title: 'Behind its index', rate: 9.4, index: 12.1, fee: '₹3,840', behind: true },
  { name: 'Fund C', value: '₹1,80,000', note: 'Close to its index', title: 'About the same as its index', rate: 12.4, index: 12.1, fee: '₹1,440', behind: false },
  { name: 'Fund D', value: '₹1,20,000', note: 'Beats its index', title: 'Earning its fee', rate: 15.1, index: 13.4, fee: '₹1,080', behind: false },
];
type Fund = (typeof FUNDS)[number];

const QUESTIONS = [
  { q: 'What do I own most of?', a: 'One company. ₹59,200, held through all four of your funds.' },
  { q: 'Do my funds overlap?', a: 'Yes. 31 companies are in more than one of your funds.' },
  { q: 'What do my funds charge?', a: 'About ₹8,600 a year, across all four.' },
  { q: 'Is any fund behind?', a: 'One. Fund B grew 9.4% a year. A simple index fund grew 12.1%.' },
];

const LABELS = (
  <>
    {FUNDS.map((fund, i) => (
      <div key={fund.name} className="tag" data-tag={`fund-${i}`}><b>{fund.name}</b>{fund.value}</div>
    ))}
    <div className="tag big au" data-tag="shared"><b>₹59,200</b>in one company</div>
    <div className="tag big" data-tag="index"><b>₹1,77,000</b>Simple index fund</div>
    <div className="tag big au" data-tag="fund"><b>₹1,57,000</b>This fund</div>
  </>
);

const APP_HOME = (
  <>
    <h3>Your investments</h3>
    <div className="card">
      <small>Your mutual funds</small>
      <strong>₹8,60,000</strong>
      <small>₹1,20,000 more than you put in</small>
    </div>
    <div className="soft">
      <b>You own one company 4 times</b>
      ₹59,200 together, through all four funds.
    </div>
  </>
);

function fundDetail(fund: Fund) {
  const top = Math.max(fund.rate, fund.index);
  return (
    <>
      <div>
        <small>{fund.name} is worth</small>
        <h3 className="worth">{fund.value}</h3>
      </div>
      <div className={fund.behind ? 'soft amber' : 'soft'}>
        <b>{fund.title}</b>
        Grew {fund.rate}% a year over 5 years. A simple index fund grew {fund.index}%.
      </div>
      <div className="pair">
        <Bar label={fund.name} value={`${fund.rate}%`} share={fund.rate / top} color={fund.behind ? '#b97a1e' : undefined} />
        <Bar label="Index fund" value={`${fund.index}%`} share={fund.index / top} color="#b8b9ec" />
      </div>
      <div className="rows fee">
        <b>Takes {fund.fee} a year in fees</b>
        <small>Shown in rupees, not hidden in a percentage.</small>
      </div>
    </>
  );
}

/** The home page when the backend experience is "mf": mutual funds first. */
function FundsPage() {
  return (
    <MotionPage story={fundsStory}>
      <Story labels={LABELS}>
        <Step hero>
          <h1>Look inside your mutual funds.</h1>
          <p className="lead">You picked four. See what’s really in them.</p>
          <span className="cue">Scroll to look inside</span>
        </Step>
        <Step>
          <h2>One company. In all four.</h2>
          <p className="lead">
            Four different funds. The same company inside each one. That’s ₹59,200 of your money you never knew
            was together.
          </p>
          <p className="fine">Example figures</p>
        </Step>
        <Step>
          <h2>What do you really own?</h2>
          <p className="lead">
            142 companies. 31 of them more than once. See every name, and how much of your money is in it.
          </p>
          <p className="fine">Example figures</p>
        </Step>
        <Step>
          <h2>Is it earning its fee?</h2>
          <p className="lead">This fund takes ₹3,840 a year. A simple index fund did better.</p>
          <p className="fine">
            ₹1,00,000 over 5 years, at 9.4% and 12.1% a year. A made-up example, not a real fund. Past returns
            don’t promise future ones.
          </p>
        </Step>
      </Story>
      <AppSection
        title={<>Every fund.<br />A straight answer.</>}
        lead="Tap a fund. Facts, not tips. You decide."
        fine="Example figures, not real funds. Past returns don’t promise future ones."
        items={FUNDS}
        pickNote={(fund) => fund.note}
        home={APP_HOME}
        back="Your funds"
        detail={fundDetail}
      />
      <AskSection questions={QUESTIONS} />
      <TrustSection limit="It cannot buy, sell or move anything." />
      <EndSection title="Know what you own." />
    </MotionPage>
  );
}

export default FundsPage;
