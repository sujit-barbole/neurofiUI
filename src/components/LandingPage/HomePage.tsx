import { useEffect } from 'react';
import { useExperience } from '../../experience';
import FundsPage from './FundsPage';
import LifePage from './LifePage';

const MF_TITLE = 'Neurofi | Look inside your mutual funds';
const MF_DESCRIPTION =
  'See every company your mutual funds own, where they overlap, and whether each fund is earning its fee. Coming soon on iPhone.';

/** Shows mutual funds or the whole financial life: see experience.ts for the default and the switch. */
function HomePage() {
  const experience = useExperience();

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

  return experience === 'mf' ? <FundsPage /> : <LifePage />;
}

export default HomePage;
