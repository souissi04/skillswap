function deuxChiffres(n) {
  return String(n).padStart(2, '0');
}

// "14:05"
export function formatHeure(iso) {
  const d = new Date(iso);
  return `${deuxChiffres(d.getHours())}:${deuxChiffres(d.getMinutes())}`;
}

// Aujourd'hui : "14:05", sinon "22/11"
export function formatDateCourte(iso) {
  const d = new Date(iso);
  const now = new Date();
  const memeJour =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  if (memeJour) {
    return formatHeure(iso);
  }
  return `${deuxChiffres(d.getDate())}/${deuxChiffres(d.getMonth() + 1)}`;
}
// "2026-11-22" -> "22/11/2026"
export function formatDate(dateIso) {
  const [annee, mois, jour] = String(dateIso).split('-');
  return `${jour}/${mois}/${annee}`;
}