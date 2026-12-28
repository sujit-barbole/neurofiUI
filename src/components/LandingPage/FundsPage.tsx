import '@fontsource-variable/inter-tight';
import { useEffect, useRef, useState } from 'react';
import { AVAILABILITY } from './availability';
import { startMoneyField } from './moneyField';
import { SiteFooter } from './SiteParts';
import './FundsPage.css';

// Every figure on this page is made up. The funds add up to ₹8,60,000, the shared company
// to ₹59,200 (₹25,600 + ₹16,800 + ₹10,800 + ₹6,000) and the yearly fees to ₹8,600.
const FUNDS = [
  { name: 'Fund A', value: '₹3,20,000', verdict: 'Beats its index', title: 'Earning its fee', rate: 14.2, index: 12.6, fee: '₹2,240', behind: false },
  { name: 'Fund B', value: '₹2,40,000', verdict: 'Behind its index', title: 'Behind its index', rate: 9.4, index: 12.1, fee: '₹3,840', behind: true },
  { name: 'Fund C', value: '₹1,80,000', verdict: 'Close to its index', title: 'About the same as its index', rate: 12.4, index: 12.1, fee: '₹1,440', behind: false },
  { name: 'Fund D', value: '₹1,20,000', verdict: 'Beats its index', title: 'Earning its fee', rate: 15.1, index: 13.4, fee: '₹1,080', behind: false },
];
type Fund = (typeof FUNDS)[number];

const QUESTIONS = [
  { q: 'What do I own most of?', a: 'One company. ₹59,200, held through all four of your funds.' },
  { q: 'Do my funds overlap?', a: 'Yes. 31 companies are in more than one of your funds.' },
  { q: 'What do my funds charge?', a: 'About ₹8,600 a year, across all four.' },
  { q: 'Is any fund behind?', a: 'One. Fund B grew 9.4% a year. A simple index fund grew 12.1%.' },
];

function Growth({ label, rate, top, color }: { label: string; rate: number; top: number; color?: string }) {
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setGrown(true), 260);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div>
      <span>{label}<span>{rate}%</span></span>
      <i style={{ width: grown ? `${(rate / top) * 100}%` : 0, background: color }} />
    </div>
  );
}

function FundDetail({ fund }: { fund: Fund }) {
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
        <Growth label={fund.name} rate={fund.rate} top={top} color={fund.behind ? '#b97a1e' : undefined} />
        <Growth label="Index fund" rate={fund.index} top={top} color="#b8b9ec" />
      </div>
      <div className="rows fee">
        <b>Takes {fund.fee} a year in fees</b>
        <small>Shown in rupees, not hidden in a percentage.</small>
      </div>
    </>
  );
}

function AppSection() {
  const [open, setOpen] = useState<number | null>(null);
  // Keeps the last fund on screen while its page slides away.
  const [shown, setShown] = useState(0);
  const pick = (i: number) => {
    setShown(i);
    setOpen(open === i ? null : i);
  };

  return (
    <section className="app" data-light>
      <div className="copy">
        <h2>Every fund.<br />A straight answer.</h2>
        <p className="lead">Tap a fund. Facts, not tips. You decide.</p>
        <ul className="pick">
          {FUNDS.map((fund, i) => (
            <li key={fund.name}>
              <button type="button" aria-pressed={open === i} onClick={() => pick(i)}>
                <span>{fund.name}</span>
                <span className={fund.behind ? 'warn' : undefined}>{fund.verdict}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="fine">Example figures, not real funds. Past returns don’t promise future ones.</p>
      </div>
      <div className="scene">
        <div className="phone">
          <div className="screen">
            <div className={open === null ? 'view home-view' : 'view home-view off'}>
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
              <ul className="rows">
                {FUNDS.map((fund, i) => (
                  <li key={fund.name}>
                    <button type="button" onClick={() => pick(i)}>
                      <span>
                        <b>{fund.name}</b>
                        <small className={fund.behind ? 'warn' : undefined}>{fund.verdict}</small>
                      </span>
                      <span>{fund.value}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className={open === null ? 'view detail off' : 'view detail'} aria-live="polite">
              <button type="button" className="back" onClick={() => setOpen(null)}>‹ Your funds</button>
              <FundDetail key={shown} fund={FUNDS[shown]} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function AskSection() {
  const [active, setActive] = useState(0);
  const { q, a } = QUESTIONS[active];
  return (
    <section className="ask" data-light>
      <h2>Just ask.</h2>
      <div className="box">
        <div className="said">{q}</div>
        <div className="reply" aria-live="polite" key={active}>
          {a.split(' ').map((word, i) => (
            <span key={i} style={{ animationDelay: `${0.25 + i * 0.055}s` }}>{word} </span>
          ))}
        </div>
      </div>
      <div className="chips">
        {QUESTIONS.map((item, i) => (
          <button key={item.q} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>{item.q}</button>
        ))}
      </div>
    </section>
  );
}

/** The home page when the backend experience is "mf": mutual funds first. */
function FundsPage() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => startMoneyField(root.current!), []);

  return (
    <div className="mf" ref={root}>
      <header className="top">
        <a href="/"><img src="/logo.svg" alt="" width="32" height="32" />Neurofi</a>
        <span className="pill">{AVAILABILITY}</span>
      </header>
      <main>
        <div className="story">
          <div className="hold" aria-hidden="true">
            <div className="stage">
              <canvas />
              {FUNDS.map((fund, i) => (
                <div key={fund.name} className="tag" data-tag={`fund-${i}`}><b>{fund.name}</b>{fund.value}</div>
              ))}
              <div className="tag big au" data-tag="shared"><b>₹59,200</b>in one company</div>
              <div className="tag big" data-tag="index"><b>₹1,77,000</b>Simple index fund</div>
              <div className="tag big au" data-tag="fund"><b>₹1,57,000</b>This fund</div>
            </div>
          </div>
          <div className="step hero">
            <div>
              <h1>Look inside your mutual funds.</h1>
              <p className="lead">You picked four. See what’s really in them.</p>
              <span className="cue">Scroll to look inside</span>
            </div>
          </div>
          <div className="step">
            <div>
              <h2>One company. In all four.</h2>
              <p className="lead">
                Four different funds. The same company inside each one. That’s ₹59,200 of your money you never knew
                was together.
              </p>
              <p className="fine">Example figures</p>
            </div>
          </div>
          <div className="step">
            <div>
              <h2>What do you really own?</h2>
              <p className="lead">
                142 companies. 31 of them more than once. See every name, and how much of your money is in it.
              </p>
              <p className="fine">Example figures</p>
            </div>
          </div>
          <div className="step">
            <div>
              <h2>Is it earning its fee?</h2>
              <p className="lead">This fund takes ₹3,840 a year. A simple index fund did better.</p>
              <p className="fine">
                ₹1,00,000 over 5 years, at 9.4% and 12.1% a year. A made-up example, not a real fund. Past returns
                don’t promise future ones.
              </p>
            </div>
          </div>
        </div>

        <AppSection />
        <AskSection />

        <section className="trust" data-light>
          <h2>We can look. We can’t touch.</h2>
          <p className="lead">
            Neurofi gets read-only access, with your consent, through India’s RBI&#8209;regulated Account Aggregator
            system. It cannot buy, sell or move anything.
          </p>
        </section>

        <section className="end">
          <canvas aria-hidden="true" />
          <h2>Know what you own.</h2>
          <p className="lead">{AVAILABILITY}.</p>
        </section>
      </main>
      <div className="home" data-light><SiteFooter /></div>
    </div>
  );
}

export default FundsPage;
