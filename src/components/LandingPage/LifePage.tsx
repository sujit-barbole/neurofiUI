import { lifeStory } from './lifeStory';
import {
  AppSection, AskSection, Bar, EndSection, MotionPage, Step, Story, TrustSection, type AppItem,
} from './MotionParts';

// Every figure on this page is made up. The first five add up to ₹18,40,000 owned; take away
// the ₹6,15,000 loan and the net worth is ₹12,25,000. Insurance cover is not part of net worth.
type Amount = { label: string; text: string; amount: number };
type Item = AppItem & { fact: string; more: string; down?: boolean; bars: [Amount, Amount] };

const ITEMS: Item[] = [
  {
    name: 'Savings', note: '2 accounts', value: '₹2,10,000',
    fact: '₹15,600 stayed last month', more: 'Out of ₹1,20,000 that came in.',
    bars: [{ label: 'Spent', text: '₹1,04,400', amount: 104400 }, { label: 'Kept', text: '₹15,600', amount: 15600 }],
  },
  {
    name: 'Deposits', note: '1 deposit', value: '₹3,00,000',
    fact: 'Locked for one year', more: 'At a fixed 7% a year.',
    bars: [{ label: 'Put in', text: '₹3,00,000', amount: 300000 }, { label: 'When it ends', text: '₹3,21,000', amount: 321000 }],
  },
  {
    name: 'Mutual funds', note: '4 funds', value: '₹8,60,000',
    fact: 'One company, in all four funds', more: '₹59,200 of your money is in it.',
    bars: [{ label: 'Put in', text: '₹7,40,000', amount: 740000 }, { label: 'Now', text: '₹8,60,000', amount: 860000 }],
  },
  {
    name: 'Stocks', note: '9 stocks', value: '₹3,80,000',
    fact: '₹30,000 less than you put in', more: 'Across nine companies.', down: true,
    bars: [{ label: 'Put in', text: '₹4,10,000', amount: 410000 }, { label: 'Now', text: '₹3,80,000', amount: 380000 }],
  },
  {
    name: 'ETFs', note: '2 ETFs', value: '₹90,000',
    fact: '₹10,000 more than you put in', more: 'Across two ETFs.',
    bars: [{ label: 'Put in', text: '₹80,000', amount: 80000 }, { label: 'Now', text: '₹90,000', amount: 90000 }],
  },
  {
    name: 'Loans', note: '1 loan', value: '₹6,15,000',
    fact: 'EMIs take ₹22 of every ₹100', more: 'That is ₹26,400 a month.',
    bars: [{ label: 'Borrowed', text: '₹9,00,000', amount: 900000 }, { label: 'Left to pay', text: '₹6,15,000', amount: 615000 }],
  },
  {
    name: 'Insurance', note: '2 policies', value: '₹1,10,00,000',
    fact: 'Cover is not counted as wealth', more: 'So it stays out of your net worth.',
    bars: [{ label: 'Life cover', text: '₹1,00,00,000', amount: 10000000 }, { label: 'Health cover', text: '₹10,00,000', amount: 1000000 }],
  },
];

const QUESTIONS = [
  { q: 'What am I worth?', a: '₹12,25,000. You own ₹18,40,000 and owe ₹6,15,000.' },
  { q: 'How much do I keep?', a: 'About ₹15,600 a month. That is ₹13 of every ₹100.' },
  { q: 'Do my funds overlap?', a: 'Yes. Four of your funds own the same company.' },
  { q: 'What cover do I have?', a: '₹1 crore of life cover, and ₹10 lakh of health cover.' },
];

// The numbers behind the pictures are in lifeStory.ts; keep the two in step.
const LABELS = (
  <>
    <div className="tag" data-tag="funds"><b>Mutual funds</b>₹8,60,000</div>
    <div className="tag" data-tag="stocks"><b>Stocks</b>₹3,80,000</div>
    <div className="tag" data-tag="deposits"><b>Deposits</b>₹3,00,000</div>
    <div className="tag" data-tag="loans"><b>Loans</b>₹6,15,000</div>
    <div className="tag" data-tag="savings"><b>Savings</b>₹2,10,000</div>
    <div className="tag" data-tag="insurance"><b>Insurance</b>₹1,10,00,000 cover</div>
    <div className="tag au" data-tag="you"><b>You</b></div>
    <div className="tag big" data-tag="worth"><b>₹12,25,000</b>Net worth</div>
    <div className="tag side" data-tag="way-0"><b>₹38</b>Essentials</div>
    <div className="tag side" data-tag="way-1"><b>₹22</b>EMIs</div>
    <div className="tag side" data-tag="way-2"><b>₹27</b>Lifestyle</div>
    <div className="tag side au" data-tag="way-3"><b>₹13</b>Kept</div>
    <div className="tag big" data-tag="life"><b>₹1 crore</b>Life cover</div>
    <div className="tag big" data-tag="health"><b>₹10 lakh</b>Health cover</div>
    <div className="tag score" data-tag="score"><b>72</b>out of 100</div>
    <div className="tag au" data-tag="fix"><b>Safety net</b>9 of 20. Fix this first.</div>
  </>
);

const APP_HOME = (
  <>
    <h3>Your money today</h3>
    <div className="card">
      <small>Net worth</small>
      <strong>₹12,25,000</strong>
      <div className="own">
        <span><small>You own</small><b>₹18,40,000</b></span>
        <span><small>You owe</small><b>₹6,15,000</b></span>
      </div>
    </div>
  </>
);

function itemDetail(item: Item) {
  const [first, second] = item.bars;
  const top = Math.max(first.amount, second.amount);
  return (
    <>
      <div>
        <small>{item.name}, {item.note}</small>
        <h3 className="worth">{item.value}</h3>
      </div>
      <div className={item.down ? 'soft amber' : 'soft'}>
        <b>{item.fact}</b>
        {item.more}
      </div>
      <div className="pair">
        <Bar label={first.label} value={first.text} share={first.amount / top} color="#b8b9ec" />
        <Bar label={second.label} value={second.text} share={second.amount / top} color={item.down ? '#b97a1e' : undefined} />
      </div>
    </>
  );
}

/** The home page when the backend experience is "pfm": the whole financial life. */
function LifePage() {
  return (
    <MotionPage story={lifeStory} className="life">
      <Story labels={LABELS}>
        <Step hero>
          <h1>Your whole financial life.<br />Finally together.</h1>
          <p className="lead">Bank, spending, investments, insurance and loans. One app.</p>
          <span className="cue">Scroll to bring it together</span>
        </Step>
        <Step>
          <h2>What are you worth?</h2>
          <p className="lead">
            Everything you own, ₹18,40,000. Minus everything you owe, ₹6,15,000. One honest number.
          </p>
          <p className="fine">Example figures</p>
        </Step>
        <Step>
          <h2>Where does every ₹100 go?</h2>
          <p className="lead">₹1,20,000 came in last month. ₹15,600 stayed.</p>
          <p className="fine">Example figures</p>
        </Step>
        <Step>
          <h2>Are you covered?</h2>
          <p className="lead">Your policies and your cover, out of the drawer.</p>
          <p className="fine">Example figures</p>
        </Step>
        <Step>
          <h2>Is it all healthy?</h2>
          <p className="lead">One score. Five checks. And the one thing to fix first.</p>
          <p className="fine">Example score</p>
        </Step>
      </Story>
      <AppSection
        title={<>All of it.<br />On one screen.</>}
        lead="Tap anything. Facts, not tips. You decide."
        fine="Example figures"
        items={ITEMS}
        pickNote={(item) => item.value}
        home={APP_HOME}
        back="Your money"
        detail={itemDetail}
      />
      <AskSection questions={QUESTIONS} />
      <TrustSection limit="It cannot move your money." />
      <EndSection title={<>Know your money.<br />All of it.</>} />
    </MotionPage>
  );
}

export default LifePage;
