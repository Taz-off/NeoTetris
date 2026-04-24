const scoreFormatter = new Intl.NumberFormat('fr-FR');

export function formatScore(value) {
  return scoreFormatter.format(value);
}
