/**
 * "Popular" pill row: a SectionLabel followed by a row of clickable
 * suggestion buttons. Replaces four separate copies (Flight's PopularRoutes,
 * plus inline versions in Hotel/Cab/Package).
 *
 * Two real markup shapes exist in the current app and both are preserved:
 *  - Flight/Package: the row div IS the flex row (no wrapper).
 *  - Hotel/Cab: the row div is a grid cell; an inner `.common-popular-row`
 *    div does the flex layout. Pass `innerClassName` to get this shape.
 * (See ANALYSIS.md — this wrapper difference is load-bearing CSS, not
 * incidental, so it isn't collapsed into one shape.)
 */
export default function PopularSuggestions({
  label = "Popular",
  items,
  getLabel,
  getKey = (item, index) => index,
  onSelect,
  rowClassName = "common-popular-row",
  innerClassName,
  labelClassName = "common-section-label",
  itemClassName = "common-popular-btn",
}) {
  const content = (
    <>
      <span className={labelClassName}>{label}</span>

      {items.map((item, index) => (
        <button
          key={getKey(item, index)}
          type="button"
          className={itemClassName}
          onClick={() => onSelect(item)}
        >
          {getLabel(item)}
        </button>
      ))}
    </>
  );

  return (
    <div className={rowClassName}>
      {innerClassName ? <div className={innerClassName}>{content}</div> : content}
    </div>  
  );
}
