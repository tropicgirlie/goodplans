export const INVITATION_COVERS = [
  { id: 'together', label: 'Time together', image: 'good-plans-mark.webp' },
  { id: 'dining', label: 'Lunch & dinner', image: 'invite-dining.webp' },
  { id: 'make', label: 'Make something', image: 'idea-make.webp' },
  { id: 'loud', label: 'Music & dancing', image: 'idea-loud.webp' },
  { id: 'city', label: 'Around the city', image: 'idea-city.webp' },
  { id: 'away', label: 'A little escape', image: 'idea-away.webp' },
  { id: 'none', label: 'No illustration', image: null },
];

export function validCoverId(value) {
  return value === 'auto' || INVITATION_COVERS.some(cover => cover.id === value);
}

export function invitationCover(plan = {}) {
  const explicit = INVITATION_COVERS.find(cover => cover.id === plan.coverId);
  if (explicit) return explicit;
  const title = String(plan.title || '').toLocaleLowerCase();
  const id = /\b(dinner|lunch|brunch|pizza|tapas|meal|food|bring.*dish)\b/.test(title) ? 'dining'
    : /\b(danc\w*|music|gig|concert|cinema|loud)\b/.test(title) ? 'loud'
    : /\b(pottery|clay|paint\w*|watercolou?r|workshop|craft|make|collage)\b/.test(title) ? 'make'
    : /\b(trip|retreat|spa|escape|away|weekend|hike)\b/.test(title) ? 'away'
    : /\b(walk|gallery|city|market|exhibition|museum|scenic)\b/.test(title) ? 'city'
    : 'together';
  return INVITATION_COVERS.find(cover => cover.id === id);
}
