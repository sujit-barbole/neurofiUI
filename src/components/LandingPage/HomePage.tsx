import { useEffect, useState } from 'react';
import { loadExperience, type Experience } from '../../experience';
import FundsPage from './FundsPage';
import LandingPage from './LandingPage';
import './LandingPage.css';

const MF_TITLE = 'Neurofi | Look inside your mutual funds';
const MF_DESCRIPTION =
  'See every company your mutual funds own, where they overlap, and whether each fund is earning its fee. Coming soon on iPhone.';

/** Shows the version of the home page the backend asks for, and never swaps it once it is on screen. */
function HomePage() {
  const [experience, setExperience] = useState<Experience | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadExperience().then((value) => {
      if (!cancelled) setExperience(value);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // index.html already carries the pfm title and description.
  useEffect(() => {
    if (experience !== 'mf') return;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const before = { title: document.title, description: meta?.content ?? '' };
    document.title = MF_TITLE;
    if (meta) meta.content = MF_DESCRIPTION;
    return () => {
      document.title = before.title;
      if (meta) meta.content = before.description;
    };
  }, [experience]);

  if (experience === null) return <div className="home home-waiting" aria-busy="true" />;
  return experience === 'mf' ? <FundsPage /> : <LandingPage />;
}

export default HomePage;
