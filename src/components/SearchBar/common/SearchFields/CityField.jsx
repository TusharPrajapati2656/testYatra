import Dropdown from "./Dropdown";
import cityIcon from "../../../../assets/icons/city.png";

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
  action,
  icon = cityIcon,
  isLoading = false,
}) {
  const cx = { ...DEFAULT_CLASS_NAMES, ...classNames };

  return (
    <div ref={fieldRef} className={cx.cell}>
      <div className={cx.inner} onClick={onClick}>
        <div className={cx.label}>
          {icon && (
            <span className="common-field-icon">
              {typeof icon === "string" ? (
                <img src={icon} alt="" className="common-field-icon-img" />
              ) : (
                icon
              )}
            </span>
          )}
          <span>{label}</span>
        </div>
        <div className={cx.value}>{getTitle(value)}</div>
        <div className={cx.subtitle}>{getSubtitle(value)}</div>
      </div>

      {action}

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
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
