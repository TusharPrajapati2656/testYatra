import Dropdown from "./Dropdown";

const DEFAULT_CLASS_NAMES = {
  cell: "common-field-cell",
  inner: "common-field-inner",
  label: "common-field-label",
  value: "common-big-city",
  subtitle: "common-sub-city",
  dropdown: "fsb-dropdown",
  dropdownInput: "fsb-dropdown-input",
  dropdownItem: "fsb-dropdown-item",
  dropdownEmpty: "fsb-dropdown-empty",
};

const defaultRenderItem = (item) => (
  <div className="fsb-drop-row">
    <div>
      <div className="fsb-drop-city">{item.city}</div>
      <div className="fsb-drop-airport">{item.airport}</div>
    </div>
    <span className="fsb-drop-code">{item.code}</span>
  </div>
);

/**
 * Generic location-picker field: a trigger cell (label/value/subtitle) plus
 * a search dropdown. Originally hardcoded to Flight's airport-shaped data
 * (`city.city` / `city.code` / `item.airport`) — generalized via accessor
 * props so Hotel (city/state/properties), Package (city/code/highlight) and
 * Cab (plain location strings) can all use it. Every prop defaults to
 * Flight's exact previous behavior, so FlightSearchBar's own usage renders
 * byte-identical output without passing any of the new props.
 */
export default function CityField({
  label,
  value,
  getTitle = (v) => v?.city ?? "",
  getSubtitle = (v) => (v ? `${v.code ?? ""}, ${v.country ?? ""}` : ""),
  query,
  setQuery,
  placeholder,
  items,
  getItemKey = (item, index) => item?.code ?? index,
  renderItem = defaultRenderItem,
  showDropdown,
  onSelect,
  fieldRef,
  onClick,
  classNames,
  emptyMessage,
}) {
  const cx = { ...DEFAULT_CLASS_NAMES, ...classNames };

  return (
    <div ref={fieldRef} className={cx.cell}>
      <div className={cx.inner} onClick={onClick}>
        <div className={cx.label}>{label}</div>
        <div className={cx.value}>{getTitle(value)}</div>
        <div className={cx.subtitle}>{getSubtitle(value)}</div>
      </div>

      {showDropdown && (
        <Dropdown
          query={query}
          setQuery={setQuery}
          placeholder={placeholder}
          items={items}
          onSelect={onSelect}
          getKey={getItemKey}
          renderItem={renderItem}
          className={cx.dropdown}
          inputClassName={cx.dropdownInput}
          itemClassName={cx.dropdownItem}
          emptyMessage={emptyMessage}
          emptyClassName={cx.dropdownEmpty}
        />
      )}
    </div>
  );
}
