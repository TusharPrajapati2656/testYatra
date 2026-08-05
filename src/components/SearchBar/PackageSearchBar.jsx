import ServiceNavbar from "./common/SearchBar/ServiceNavbar";
import {
  CityField,
  DateField,
  RoomsGuestsField,
  SwapButton,
} from "./common/SearchFields";
import OptionPillGroup from "./common/OptionPillGroup";
import PopularSuggestions from "./common/PopularSuggestions";
import SearchButton from "./common/SearchButton";
import SearchBenefitsBar from "./common/SearchBenefitsBar/SearchBenefitsBar";
import {
  formatDateDDMMYYYY,
  toISODateString,
  getDayName,
} from "./utils/dateHelpers";
import cityIcon from "../../assets/icons/city.png";
import calendarIcon from "../../assets/icons/calendar.png";
import guestIcon from "../../assets/icons/guest.png";

import "./common.css";
import "./PackageSearchBar.css";

import usePackageSearch from "./hooks/usePackageSearch";
import {
  PACKAGE_DESTINATIONS,
  PACKAGE_POPULAR_DESTINATIONS,
} from "./data/packageDestinations";
import { PACKAGE_BUDGET_RANGES } from "./data/packageBudgetRanges";
import { PACKAGE_TYPES } from "./data/packageTypes";

const packageDropRenderItem = (c) => (
  <div className="psb-drop-row">
    <div>
      <div className="psb-drop-city">{c.city}</div>
      <div className="psb-drop-sub">{c.highlight}</div>
    </div>
    <span className="psb-drop-code">{c.code}</span>
  </div>
);

const packageFieldClassNames = {
  label: "common-field-label",
  value: "common-big-city",
  subtitle: "common-sub-city",
  dropdown: "psb-dropdown",
  dropdownInput: "psb-dropdown-input",
  dropdownItem: "psb-dropdown-item",
};

export default function PackageSearchBar({ initialSearch, onSearch }) {
  const search = usePackageSearch({
    initialSearch,
    cities: PACKAGE_DESTINATIONS,
  });
  const {
    from,
    setFrom,
    to,
    setTo,
    departureDate,
    rooms,
    adults,
    children,
    packageType,
    setPackageType,
    budget,
    setBudget,

    showFromDropdown,
    setShowFromDropdown,
    showToDropdown,
    setShowToDropdown,
    showCalendar,
    setShowCalendar,
    showRoomsGuestsDropdown,
    setShowRoomsGuestsDropdown,
    showBudgetDropdown,
    setShowBudgetDropdown,

    fromQuery,
    setFromQuery,
    toQuery,
    setToQuery,
    filteredFrom,
    filteredTo,

    recentSearches,

    fromRef,
    toRef,
    calendarRef,
    roomsGuestsRef,
    budgetRef,

    swapCities,
    updateRooms,
    updateAdults,
    updateChildren,
    handleDateSelect,
    selectPopularDestination,
    clearRecentSearches,
    handleRecentClick,
    handleSearch,
  } = search;

  return (
    <div className="landing-card">
      {/* TOP NAV */}
      <ServiceNavbar activeTab="packages" />

      {/* PACKAGE TYPE */}
      <OptionPillGroup
        options={PACKAGE_TYPES}
        value={packageType}
        onChange={setPackageType}
        name="packageType"
        ariaLabel="Package type"
        getKey={(type) => type}
        getOptionValue={(type) => type}
        getLabel={(type) => type}
        classNames={{ row: "psb-type-row" }}
      />

      {/* FIELDS */}
      <div className="common-fields-outer">
        {/* FROM */}
        <CityField
          label="From"
          icon={cityIcon}
          value={from}
          query={fromQuery}
          setQuery={setFromQuery}
          placeholder="Search city..."
          items={filteredFrom}
          renderItem={packageDropRenderItem}
          showDropdown={showFromDropdown}
          fieldRef={fromRef}
          onClick={() => {
            setShowFromDropdown(true);
            setFromQuery("");
          }}
          onSelect={(c) => {
            setFrom(c);
            setShowFromDropdown(false);
          }}
          classNames={packageFieldClassNames}
          action={<SwapButton onClick={swapCities} className="psb-swap-btn" />}
        />

        {/* TO */}
        <CityField
          label="To"
          icon={cityIcon}
          value={to}
          query={toQuery}
          setQuery={setToQuery}
          placeholder="Search destination..."
          items={filteredTo}
          renderItem={packageDropRenderItem}
          showDropdown={showToDropdown}
          fieldRef={toRef}
          onClick={() => {
            setShowToDropdown(true);
            setToQuery("");
          }}
          onSelect={(c) => {
            setTo(c);
            setShowToDropdown(false);
          }}
          classNames={packageFieldClassNames}
        />

        {/* DEPARTURE DATE */}
        <DateField
          label="Departure Date"
          icon={calendarIcon}
          value={departureDate}
          subtitle={departureDate ? getDayName(departureDate) : ""}
          placeholder="Select Date"
          showCalendar={showCalendar}
          setShowCalendar={setShowCalendar}
          onDateSelect={handleDateSelect}
          minDate={toISODateString(new Date())}
          fieldRef={calendarRef}
          classNames={{
            cell: "common-field-cell psb-date-cell",
            inner: "common-field-inner psb-date-label",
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
          icon={guestIcon}
          rooms={rooms}
          adults={adults}
          childrenCount={children}
          onRoomsChange={updateRooms}
          onAdultsChange={updateAdults}
          onChildrenChange={updateChildren}
          adultsSub="12+ yrs"
          childrenSub="2-11 yrs"
          showDropdown={showRoomsGuestsDropdown}
          setShowDropdown={setShowRoomsGuestsDropdown}
        />
      </div>

      {/* FILTERS: BUDGET + POPULAR */}
      <div className="common-bottom-section">
        <div className="common-filter-box">
          <div className="common-fare-row">
            <span className="common-section-label">Budget</span>
            <div ref={budgetRef} className="psb-budget-field">
              <button
                type="button"
                className="psb-budget-btn"
                onClick={() => setShowBudgetDropdown((v) => !v)}
              >
                {budget ? budget.label : "Any Budget"}
                <i className="bi bi-chevron-down" />
              </button>
              {showBudgetDropdown && (
                <div className="psb-dropdown psb-budget-dropdown">
                  <div className="psb-price-options">
                    <button
                      className={`psb-price-option ${!budget ? "psb-price-active" : ""}`}
                      type="button"
                      onClick={() => {
                        setBudget(null);
                        setShowBudgetDropdown(false);
                      }}
                    >
                      Any Budget
                    </button>
                    {PACKAGE_BUDGET_RANGES.map((range, idx) => (
                      <button
                        key={idx}
                        className={`psb-price-option ${budget === range ? "psb-price-active" : ""}`}
                        type="button"
                        onClick={() => {
                          setBudget(range);
                          setShowBudgetDropdown(false);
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

          <PopularSuggestions
            label="Popular Searches"
            variant="card"
            items={PACKAGE_POPULAR_DESTINATIONS}
            getLabel={(dest) => dest.city}
            getSubtitle={(dest) => dest.tagline}
            getIcon={(dest) => dest.icon}
            getKey={(dest) => dest.city}
            onSelect={selectPopularDestination}
          />
        </div>

        <SearchButton
          onSearch={() => handleSearch(onSearch)}
          label="Search Packages"
          classNames={{
            wrapper: "common-searching-btn",
            button: "psb-search-btn",
            icon: "psb-search-icon",
          }}
        />
      </div>

      {/* RECENT SEARCHES */}
      {recentSearches.length > 0 && (
        <div className="psb-recent-row">
          <span className="common-section-label">Recent</span>
          <div className="psb-recent-chips">
            {recentSearches.map((entry, idx) => (
              <button
                key={`${entry.fromCode}-${entry.toCode}-${idx}`}
                type="button"
                className="psb-recent-chip"
                onClick={() => handleRecentClick(entry)}
              >
                <i className="bi bi-clock-history" aria-hidden="true" />
                {entry.fromCity} → {entry.toCity}
                {entry.departureDate && (
                  <span className="psb-recent-date">
                    {formatDateDDMMYYYY(entry.departureDate)}
                  </span>
                )}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="psb-recent-clear"
            onClick={clearRecentSearches}
          >
            Clear
          </button>
        </div>
      )}
      <SearchBenefitsBar />
    </div>
  );
}
