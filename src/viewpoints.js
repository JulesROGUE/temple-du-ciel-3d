// Points de vue nommés, proches des angles des photos de référence (voir README).
// position / target en mètres, fov vertical en degrés.
export const VIEWPOINTS = [
  {
    id: 'facade',
    label: 'Façade',
    hint: 'Depuis la cour, face au sud',
    position: [0, 1.8, 98],
    target: [0, 15.5, 0],
    fov: 42,
  },
  {
    id: 'detail',
    label: 'Détail',
    hint: 'Les trois toits au téléobjectif',
    position: [0, 4.4, 70],
    target: [0, 21.2, 0],
    fov: 30,
  },
  {
    id: 'troisquarts',
    label: 'Trois-quarts',
    hint: 'Depuis le sud-est de la cour',
    position: [44, 1.8, 74],
    target: [0, 14.5, 0],
    fov: 46,
  },
  {
    id: 'aerien',
    label: 'Vue aérienne',
    hint: 'La cour, les salles annexes et la porte',
    position: [150, 112, 200],
    target: [0, 4, 30],
    fov: 45,
  },
];

export function viewFromHash(hash = window.location.hash) {
  const id = decodeURIComponent(hash.replace(/^#/, '')).toLowerCase();
  return VIEWPOINTS.find((v) => v.id === id) || null;
}
