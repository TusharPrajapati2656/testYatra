import { defaultHotelSearch } from "../../booking/shared/bookingData";
import ServiceNavbar from "./common/SearchBar/ServiceNavbar";
import "./common.css";
import "./HotelSearchBar.css";

import { CityField, DateField, RoomsGuestsField } from "./common/SearchFields";
import OptionPillGroup from "./common/OptionPillGroup";
import PopularSuggestions from "./common/PopularSuggestions";
import SearchButton from "./common/SearchButton";

import useHotelSearch from "./hooks/useHotelSearch";
import { HOTEL_CITIES, HOTEL_POPULAR_DESTINATIONS } from "./data/hotelCities";
import { HOTEL_PRICE_RANGES } from "./data/hotelPriceRanges";

export default function HotelSearchBar({
  initialSearch = defaultHotelSearch,
  onSearch,
}) {
  const search = useHotelSearch({ initialSearch, cities: HOTEL_CITIES });
  const {
    city,
    setCity,
    checkIn,
    checkOut,
    rooms,
    adults,
    children,
    priceRange,
    setPriceRange,
    groupDeals,
    setGroupDeals,

    showCityDropdown,
    setShowCityDropdown,
    showRoomsGuestsDropdown,
    setShowRoomsGuestsDropdown,
    showPriceDropdown,
    setShowPriceDropdown,
    showCheckInCalendar,
    setShowCheckInCalendar,
    showCheckOutCalendar,
    setShowCheckOutCalendar,

    cityQuery,
    setCityQuery,
    filteredCities,

    cityRef,
    roomsGuestsRef,
    priceRef,
    startDateRef,
    endDateRef,

    handleCheckInSelect,
    handleCheckOutSelect,
    updateRooms,
    updateAdults,
    updateChildren,
    formatDate,
    getMonthDayName,
    handleSearch,
  } = search;

  const roomTypeOptions = [
    {
      key: "standard",
      value: false,
      label: `Upto ${rooms} Room${rooms > 1 ? "s" : ""}`,
    },
    {
      key: "group",
      value: true,
      label: (
        <>
          Group Deals <span className="hsb-new-badge">new</span>
        </>
      ),
    },
  ];

  const handlePopularDestination = (dest) => {
    const found = HOTEL_CITIES.find((c) => c.city === dest.city);
    if (found) {
      setCity(found);
    } else {
      setCity({ city: dest.city, country: dest.country, cityId: "" });
    }
  };

  return (
    <div className="hsb-card">
      {/* TOP NAV */}
      <ServiceNavbar activeTab="hotels" />

      {/* HOTEL OPTIONS */}
      <OptionPillGroup
        options={roomTypeOptions}
        value={groupDeals}
        onChange={setGroupDeals}
        name="hotelType"
        ariaLabel="Room type"
        getOptionValue={(opt) => opt.value}
        classNames={{ row: "hsb-hotel-options" }}
      />

      {/* FIELDS */}
      <div className="common-fields-outer">
        {/* CITY */}
        <CityField
          label="City, Property Name Or Location"
          value={city}
          getTitle={(c) => c?.city || ""}
          getSubtitle={(c) =>
            c ? `${c.state ? `${c.state}, ` : ""}${c.country || ""}` : ""
          }
          query={cityQuery}
          setQuery={setCityQuery}
          placeholder="Search city or property..."
          items={filteredCities}
          getItemKey={(c, idx) => c.cityId || c.city || idx}
          renderItem={(c) => (
            <div className="hsb-drop-row">
              <div>
                <div className="hsb-drop-city">{c.city}</div>
                <div className="hsb-drop-sub">
                  {c.state} • {c.properties || 120} properties
                </div>
              </div>
            </div>
          )}
          showDropdown={showCityDropdown}
          fieldRef={cityRef}
          onClick={() => {
            setShowCityDropdown(true);
            setCityQuery("");
          }}
          onSelect={(c) => {
            setCity({
              ...c,
              cityId: String(c.cityId || c.id || ""),
            });

            setShowCityDropdown(false);
          }}
          classNames={{
            label: "common-field-label",
            value: "common-big-city",
            subtitle: "common-sub-city",
            dropdown: "fsb-dropdown",
            dropdownInput: "fsb-dropdown-input",
            dropdownItem: "fsb-dropdown-item",
          }}
        />

        {/* CHECK-IN */}
        <DateField
          label="Check-In"
          value={checkIn}
          formatter={(v) => formatDate(v).split("-")[0]}
          subtitle={
            checkIn
              ? `${formatDate(checkIn).split("-")[1]} ${getMonthDayName(checkIn).substring(0, 3)}'${checkIn.split("-")[0].slice(-2)}`
              : ""
          }
          placeholder="Select Date"
          showCalendar={showCheckInCalendar}
          setShowCalendar={setShowCheckInCalendar}
          onDateSelect={handleCheckInSelect}
          minDate={new Date().toISOString().split("T")[0]}
          fieldRef={startDateRef}
          classNames={{
            cell: "common-field-cell hsb-date-cell",
            inner: "common-field-inner hsb-date-label",
            label: "common-field-label",
            value: "common-big-city",
            subtitle: "common-sub-city",
            addLabel: "common-big-city",
            dropdown: "fsb-dropdown fsb-calendar-dropdown",
          }}
        />

        {/* CHECK-OUT */}
        <DateField
          label="Check-Out"
          value={checkOut}
          formatter={(v) => formatDate(v).split("-")[0]}
          subtitle={
            checkOut
              ? `${formatDate(checkOut).split("-")[1]} ${getMonthDayName(checkOut).substring(0, 3)}'${checkOut.split("-")[0].slice(-2)}`
              : ""
          }
          placeholder="Select Date"
          showCalendar={showCheckOutCalendar}
          setShowCalendar={setShowCheckOutCalendar}
          onDateSelect={handleCheckOutSelect}
          minDate={checkIn}
          fieldRef={endDateRef}
          classNames={{
            cell: "common-field-cell hsb-date-cell",
            inner: "common-field-inner hsb-date-label",
            label: "common-field-label",
            value: "common-big-city",
            subtitle: "common-sub-city",
            addLabel: "common-big-city",
            dropdown: "fsb-dropdown fsb-calendar-dropdown",
          }}
        />

        {/* ROOMS & GUESTS */}
        <RoomsGuestsField
          fieldRef={roomsGuestsRef}
          rooms={rooms}
          adults={adults}
          childrenCount={children}
          onRoomsChange={updateRooms}
          onAdultsChange={updateAdults}
          onChildrenChange={updateChildren}
          adultsSub="18+ yrs"
          childrenSub="2-17 yrs"
          showDropdown={showRoomsGuestsDropdown}
          setShowDropdown={setShowRoomsGuestsDropdown}
        />

        {/* PRICE RANGE */}
        <div ref={priceRef} className="common-field-cell">
          <div
            className="common-field-inner"
            onClick={() => setShowPriceDropdown((v) => !v)}
          >
            <div className="common-field-label">Price Per Night</div>
            <div className="common-big-city">
              {priceRange ? priceRange.label : "Any Price"}
            </div>
            <div className="common-sub-city">Select price range</div>
          </div>
          {showPriceDropdown && (
            <div className="fsb-dropdown hsb-price-dropdown">
              <div className="hsb-price-options">
                <button
                  className={`hsb-price-option ${!priceRange ? "hsb-price-active" : ""}`}
                  type="button"
                  onClick={() => {
                    setPriceRange(null);
                    setShowPriceDropdown(false);
                  }}
                >
                  Any Price
                </button>
                {HOTEL_PRICE_RANGES.map((range, idx) => (
                  <button
                    key={idx}
                    className={`hsb-price-option ${priceRange === range ? "hsb-price-active" : ""}`}
                    type="button"
                    onClick={() => {
                      setPriceRange(range);
                      setShowPriceDropdown(false);
                    }}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* POPULAR DESTINATIONS + SEARCH */}
      <div className="common-bottom-section">
        <PopularSuggestions
          items={HOTEL_POPULAR_DESTINATIONS}
          getLabel={(dest) => dest.city}
          getKey={(dest, i) => i}
          onSelect={handlePopularDestination}
          rowClassName="common-popular-row"
          itemClassName="common-popular-btn"
        />

        <SearchButton
          onSearch={() => handleSearch(onSearch)}
          label="Search Hotels"
          classNames={{
            wrapper: "common-searching-btn",
            button: "hsb-search-btn",
            icon: "hsb-search-icon",
          }}
        />
      </div>
    </div>
  );
}
