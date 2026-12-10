// Pure dashboard computations shared by widgets (and unit-tested).

// Mean business rating across verified submissions, or null when unrated.
export function computeAvgRating(submissions = []) {
  const rated = submissions.filter(s => s.business_rating != null);
  if (rated.length === 0) return null;
  return (rated.reduce((a, s) => a + s.business_rating, 0) / rated.length).toFixed(1);
}

// Distinct active days in the trailing 7-day window, from submission
// timestamps plus goal updates. Drives the engagement streak signal.
export function computeActiveDays(submissions = [], goals = [], now = Date.now()) {
  const cutoff = now - 7 * 86400000;
  const days = new Set();
  for (const s of submissions) {
    const t = new Date(s.created_at).getTime();
    if (Number.isFinite(t) && t >= cutoff) days.add(new Date(t).toDateString());
  }
  for (const g of goals) {
    const t = new Date(g.updated_at || g.created_at).getTime();
    if (Number.isFinite(t) && t >= cutoff) days.add(new Date(t).toDateString());
  }
  return days.size;
}
