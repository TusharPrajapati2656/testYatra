/**
 * Wraps the portion of `name` that matches `query` in a <mark> element so the
 * matched substring can be visually highlighted inside search suggestions.
 *
 * @param {string} name - Full country name.
 * @param {string} query - Current search query typed by the user.
 * @returns {string|JSX.Element} Original name, or name with the match highlighted.
 */
export function markMatch(name, query) {
  const start = name.toLowerCase().indexOf(query.toLowerCase());
  if (!query || start < 0) return name;

  return (
    <>
      {name.slice(0, start)}
      <mark>{name.slice(start, start + query.length)}</mark>
      {name.slice(start + query.length)}
    </>
  );
}
