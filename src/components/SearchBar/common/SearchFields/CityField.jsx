import Dropdown from "./Dropdown";
import useFieldFloating from "../useFieldFloating";

function CityField({
  label,
  city,
  query,
  setQuery,
  placeholder,
  items,
  showDropdown,
  setShowDropdown,
  onSelect,
  fieldRef,
  onClick,
}) {
  const { referenceRef, floatingRef, floatingStyles } = useFieldFloating(fieldRef);

  return (
    <div ref={referenceRef} className="common-field-cell">
      <div className="common-field-inner" onClick={onClick}>
        <div className="fsb-field-label">{label}</div>

        <div className="fsb-big-city">{city.city || city.code}</div>

        <div className="fsb-sub-city">
          {city.code && city.airport
            ? `${city.code}, ${city.airport}`
            : city.airport || "Loading airport..."}
        </div>
      </div>

      {showDropdown && (
        <Dropdown
          query={query}
          setQuery={setQuery}
          placeholder={placeholder}
          items={items}
          onSelect={onSelect}
          getKey={(city) => city.code}
          floatingRef={floatingRef}
          floatingStyles={floatingStyles}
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
