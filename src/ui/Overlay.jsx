// Surcouche HTML : carte d'identité du monument, barre de commandes et aide.
import { VIEWPOINTS } from '../viewpoints.js';
import { FACTS } from '../model/dimensions.js';

export default function Overlay({ view, night, touring, onView, onToggleNight, onToggleTour }) {
  return (
    <div className={`overlay ${night ? 'is-night' : 'is-day'}`}>
      <section className="info-card" aria-label="Le monument">
        <p className="info-kicker">Reproduction 3D stylisée</p>
        <h1 className="info-title">Temple du Ciel</h1>
        <p className="info-sub">Salle des prières pour de bonnes moissons</p>
        <p className="info-meta">Pékin, Chine · 1420 · reconstruite après l'incendie de 1889</p>
        <ul className="info-facts">
          {FACTS.map((f) => (
            <li key={f.label}>
              <strong>{f.value}</strong>
              <span>{f.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <nav className="control-bar" aria-label="Commandes">
        <div className="seg" role="group" aria-label="Points de vue">
          {VIEWPOINTS.map((v, i) => (
            <button
              key={v.id}
              type="button"
              className={view === v.id ? 'active' : ''}
              title={`${v.hint} (touche ${i + 1})`}
              onClick={() => onView(v.id)}
            >
              <span className="key">{i + 1}</span>
              {v.label}
            </button>
          ))}
        </div>
        <button type="button" className="pill" onClick={onToggleNight} title="Changer d'ambiance">
          {night ? 'Jour' : 'Nuit'}
        </button>
        <button type="button" className={`pill ${touring ? 'active' : ''}`} onClick={onToggleTour} title="Rotation lente autour de la salle">
          {touring ? 'Arrêter la visite' : 'Visite'}
        </button>
      </nav>

      <p className="help">Glisser : tourner · Molette : zoomer · Clic droit : déplacer</p>
    </div>
  );
}
