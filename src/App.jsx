// Temple du Ciel 3D — monte la scène Three.js plein écran et la surcouche HTML.
import { useEffect, useRef, useState } from 'react';
import { createViewer } from './scene/createViewer.js';
import { VIEWPOINTS, viewFromHash } from './viewpoints.js';
import Overlay from './ui/Overlay.jsx';
import './ui/overlay.css';

const isDarkTheme = () => document.documentElement.dataset.theme === 'dark';

export default function App() {
  const hostRef = useRef(null);
  const viewerRef = useRef(null);
  const [view, setView] = useState(() => (viewFromHash() || VIEWPOINTS[0]).id);
  const [night, setNight] = useState(isDarkTheme);
  const [touring, setTouring] = useState(false);

  useEffect(() => {
    const initial = viewFromHash() || VIEWPOINTS[0];
    const viewer = createViewer(hostRef.current, { view: initial, night: isDarkTheme(), onTourChange: setTouring });
    viewerRef.current = viewer;

    const onHash = () => {
      const v = viewFromHash();
      if (!v) return;
      setView(v.id);
      viewer.flyTo(v);
    };
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const i = ['1', '2', '3', '4'].indexOf(e.key);
      if (i >= 0 && VIEWPOINTS[i]) {
        if (window.location.hash === `#${VIEWPOINTS[i].id}`) onHash();
        else window.location.hash = VIEWPOINTS[i].id;
      }
    };
    const observer = new MutationObserver(() => {
      const n = isDarkTheme();
      if (n !== viewer.night) viewer.setNight(n);
      setNight(n);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('hashchange', onHash);
    window.addEventListener('keydown', onKey);
    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('keydown', onKey);
      viewer.dispose();
      viewerRef.current = null;
    };
  }, []);

  const goTo = (id) => {
    if (window.location.hash === `#${id}`) {
      const v = VIEWPOINTS.find((x) => x.id === id);
      setView(id);
      viewerRef.current?.flyTo(v);
    } else {
      window.location.hash = id;
    }
  };

  const toggleNight = () => {
    document.documentElement.dataset.theme = night ? 'light' : 'dark';
  };

  const toggleTour = () => {
    const v = viewerRef.current;
    if (v) v.setTour(!v.touring);
  };

  return (
    <div className={`scene-root ${night ? 'night' : ''}`} ref={hostRef}>
      <Overlay view={view} night={night} touring={touring} onView={goTo} onToggleNight={toggleNight} onToggleTour={toggleTour} />
    </div>
  );
}
