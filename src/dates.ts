// Frontmatter dates are UTC midnight; format in UTC so a build in Chile doesn't show the day before.
export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
