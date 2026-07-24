import Dropdown from "./Dropdown";

function CityField({
  label,
  city,
  query,
  setQuery,
  placeholder,
  items,
  isLoading,
  showDropdown,
  setShowDropdown,
  onSelect,
  fieldRef,
  onClick,
}) {
  return (
    <div ref={fieldRef} className="common-field-cell">
      <div className="common-field-inner" onClick={onClick}>
        <div className="fsb-field-label">{label}</div>

        <div className="fsb-big-city">{city.city}</div>

        <div className="fsb-sub-city">
          {city.code}, {city.country}
        </div>
      </div>

      {showDropdown && (
        <Dropdown
          query={query}
          setQuery={setQuery}
          placeholder={placeholder}
          items={items}
          isLoading={isLoading}
          onSelect={onSelect}
          getKey={(city) => city.code}
          renderItem={(item) => (
            <div className="fsb-drop-row">
              <div>
                <div className="fsb-drop-city">{item.city}</div>

                <div className="fsb-drop-airport">{item.airport}</div>
              </div>

              <span className="fsb-drop-code">{item.code}</span>
            </div>
          )}
        />
      )}
    </div>
  );
}

export default CityField;
