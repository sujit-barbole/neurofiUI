import '@fontsource-variable/inter-tight';
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { AVAILABILITY } from './availability';
import { startMoneyField, type Point, type Story as FieldStory } from './moneyField';
import { SwitchVersion } from './SwitchVersion';
import './MotionPage.css';

function SiteFooter() {
  return (
    <footer className="site-footer">
      <nav aria-label="Footer">
        <a href="/about-us.html">About</a>
        <a href="/contact-us.html">Contact</a>
        <a href="/privacy-policy.html">Privacy</a>
        <a href="/terms-conditions.html">Terms</a>
        <a href="/refund-cancellation-policy.html">Refunds</a>
        <a href="/contact-us.html#grievance">Complaints</a>
        <SwitchVersion />
      </nav>
      <p className="site-footer-legal">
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
  );
}

type MotionPageProps<P extends Point> = {
  /** Must be the same function on every render: it is the page's moving picture. */
  story: (onPhone: boolean, random: () => number) => FieldStory<P>;
  className?: string;
  children: ReactNode;
};

/** Header, footer and moving picture around a home page. */
export function MotionPage<P extends Point>({ story, className = '', children }: MotionPageProps<P>) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => startMoneyField(root.current!, story), [story]);

  return (
    <div className={`motion ${className}`.trim()} ref={root}>
      <header className="top">
        <a href="/"><img src="/logo.svg" alt="" width="32" height="32" />Neurofi</a>
        <span className="pill">{AVAILABILITY}</span>
      </header>
      <main>{children}</main>
      <div data-light><SiteFooter /></div>
    </div>
  );
}

/** The scrolling story. `labels` are the words drawn over the picture. */
export function Story({ labels, children }: { labels: ReactNode; children: ReactNode }) {
  return (
    <div className="story">
      <div className="hold" aria-hidden="true">
        <div className="stage">
          <canvas />
          {labels}
        </div>
      </div>
      {children}
    </div>
  );
}

export function Step({ children, hero = false }: { children: ReactNode; hero?: boolean }) {
  return <div className={hero ? 'step hero' : 'step'}><div>{children}</div></div>;
}

/** A bar in the phone mock-up that grows to its share of `top`. */
export function Bar({ label, value, share, color }: { label: string; value: string; share: number; color?: string }) {
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setGrown(true), 260);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div>
      <span>{label}<span>{value}</span></span>
      <i style={{ width: grown ? `${share * 100}%` : 0, background: color }} />
    </div>
  );
}

export type AppItem = { name: string; note: string; value: string; behind?: boolean };

type AppSectionProps<T extends AppItem> = {
  title: ReactNode;
  lead: string;
  fine: string;
  items: T[];
  /** What the list beside the phone shows for each item. */
  pickNote: (item: T) => string;
  home: ReactNode;
  back: string;
  detail: (item: T) => ReactNode;
};

/** The app on a phone. Tapping an item, beside the phone or on it, opens that item. */
export function AppSection<T extends AppItem>({ title, lead, fine, items, pickNote, home, back, detail }: AppSectionProps<T>) {
  const [open, setOpen] = useState<number | null>(null);
  // Keeps the last item on screen while its page slides away.
  const [shown, setShown] = useState(0);
  const pick = (i: number) => {
    setShown(i);
    setOpen(open === i ? null : i);
  };
  const tone = (item: T) => (item.behind ? 'warn' : undefined);

  return (
    <section className="app" data-light>
      <div className="copy">
        <h2>{title}</h2>
        <p className="lead">{lead}</p>
        <ul className="pick">
          {items.map((item, i) => (
            <li key={item.name}>
              <button type="button" aria-pressed={open === i} onClick={() => pick(i)}>
                <span>{item.name}</span>
                <span className={tone(item)}>{pickNote(item)}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="fine">{fine}</p>
      </div>
      <div className="scene">
        <div className="phone">
          <div className="screen">
            <div className={open === null ? 'view home-view' : 'view home-view off'}>
              {home}
              <ul className="rows">
                {items.map((item, i) => (
                  <li key={item.name}>
                    <button type="button" onClick={() => pick(i)}>
                      <span><b>{item.name}</b><small className={tone(item)}>{item.note}</small></span>
                      <span>{item.value}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className={open === null ? 'view detail off' : 'view detail'} aria-live="polite">
              <button type="button" className="back" onClick={() => setOpen(null)}>‹ {back}</button>
              <Fragment key={shown}>{detail(items[shown])}</Fragment>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AskSection({ questions }: { questions: { q: string; a: string }[] }) {
  const [active, setActive] = useState(0);
  const { q, a } = questions[active];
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
        {questions.map((item, i) => (
          <button key={item.q} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>{item.q}</button>
        ))}
      </div>
    </section>
  );
}

export function TrustSection({ limit }: { limit: string }) {
  return (
    <section className="trust" data-light>
      <h2>We can look. We can’t touch.</h2>
      <p className="lead">
        Neurofi gets read-only access, with your consent, through India’s RBI&#8209;regulated Account Aggregator
        system. {limit}
      </p>
    </section>
  );
}

export function EndSection({ title }: { title: ReactNode }) {
  return (
    <section className="end">
      <canvas aria-hidden="true" />
      <h2>{title}</h2>
      <p className="lead">{AVAILABILITY}.</p>
    </section>
  );
}
