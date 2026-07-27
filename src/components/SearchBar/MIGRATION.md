# Migration Guide

Companion to ANALYSIS.md. Covers what changed and how to drop it into your repo.

## Scope reminder

This zip only contained the SearchBar component tree, not `hooks/useFlightSearch.js`,
flight's `constants/`/`utils/`, `booking/shared/bookingData.js`, or
`pages/Cab/shared/cabData.js`. Those are treated as external, and — except for
`useHotelSearch.js` — left completely untouched.

**`useHotelSearch.js` is a full replacement, not a patch.** The old one (not in
this zip) only exposed 6 fields (calendar visibility + refs). The new one absorbs
everything that used to be inline in `HotelSearchBar.jsx`. Before dropping this
in, grep your repo for other imports of `useHotelSearch` — if anything else
depends on the old 6-field shape, merge rather than overwrite.

`useCabSearch.js` and `usePackageSearch.js` are brand new (Cab and Package had no
dedicated hooks before).

## Step 1 — Files to create

```
hooks/useCabSearch.js
hooks/usePackageSearch.js
data/hotelCities.js
data/hotelPriceRanges.js
data/packageDestinations.js
data/packageBudgetRanges.js
data/packageTypes.js
utils/dateHelpers.js
utils/searchHelpers.js
common/OptionPillGroup/OptionPillGroup.jsx
common/OptionPillGroup/index.js
common/PopularSuggestions/PopularSuggestions.jsx
common/PopularSuggestions/index.js
common/SectionLabel.jsx
common/SearchButton.jsx
common/SearchFields/TravellerField/CounterRow.jsx
common/SearchFields/TravellerField/CounterPanel.jsx
common/SearchFields/TravellerField/RoomsGuestsField.jsx
```
Place `hooks/`, `data/`, `utils/` at the same level your existing `hooks/`
folder already lives (siblings, reached via `../../hooks`, `../../data`,
`../../utils` from the SearchBar files — matching how `useFlightSearch` is
already imported today).

## Step 2 — Files to replace in place (same path, new contents)

```
FlightSearchBar.jsx / .css
HotelSearchBar.jsx / .css
CabSearchBar.jsx / .css
PackageSearchBar.jsx / .css
common.css
hooks/useHotelSearch.js                              (full replacement — see above)
common/SearchFields/CityField.jsx
common/SearchFields/DateField.jsx
common/SearchFields/Dropdown.jsx
common/SearchFields/SwapButton.jsx
common/SearchFields/SearchFields.jsx
common/SearchFields/index.js
common/SearchFields/TravellerField/TravellerField.jsx
common/SearchFields/TravellerField/index.js
common/FareSection/FareSection.jsx
common/FareSection/FareType.jsx
common/FareSection/PopularRoutes.jsx
common/FareSection/index.js
common/Dropdown/index.js
common/Dropdown/TripTypeSelector/TripTypeSelector.jsx
```

Not touched — verified clean, no changes: `common/SearchFields/Calendar.jsx`,
`Calendar.css`, all of `common/SearchBar/` (ServiceNavbar), all of
`common/MultiCityPanel/`, `CabinClass.jsx`, `dropdownHelpers.js`,
`TripTypeSelector/index.js`.

## Step 3 — Files to delete

```
common/SearchFields/TravellerField/HotelTravellerField.jsx     (broken, unused, imported a nonexistent file)
common/SearchFields/TravellerField/HotelTravellerCounter.jsx   (exact duplicate of TravellerCounter.jsx)
common/SearchFields/TravellerField/TravellerCounter.jsx        (renamed → CounterRow.jsx)
common/FareSection/SearchButton.jsx                            (moved → common/SearchButton.jsx)
```

## Step 4 — Import changes outside this zip

If anything in your app imports these directly (rather than through the
barrels), update the paths:
- `TravellerCounter` → now `CounterRow`, from `common/SearchFields/TravellerField`
- `common/FareSection/SearchButton` → now `common/SearchButton`

Everything else is consumed through `common/SearchFields`, `common/FareSection`,
or `common/Dropdown`'s `index.js`, so barrel imports elsewhere in your app
(`import { CityField } from ".../common/SearchFields"`, etc.) don't need changes.

## Step 5 — Replacing the old bars

Nothing outside this component tree needs to change. `FlightSearchBar`,
`HotelSearchBar`, `CabSearchBar`, `PackageSearchBar` all keep their existing
export signature and props (`initialSearch`, `onSearch`). Wherever they're
currently rendered, no call-site changes are needed.

## Step 6 — Verification checklist

- [ ] `useHotelSearch.js` merged with any other current consumers (Step above)
- [ ] Popular-route click on Flight no longer throws (`setFrom`/`setTo` fix)
- [ ] Hotel/Cab/Package render correctly even if `PackageSearchBar` isn't in
      the same bundle (`common.css` is now imported by all four directly)
- [ ] Trip type / room type / package type dot indicators are visible and
      fill in when selected on all four bars (previously broken on all four
      to varying degrees — see ANALYSIS.md §4)
- [ ] Cab's swap button is disabled during Rental, same as before
- [ ] Cab's native radio inputs are hidden (previously visible)
- [ ] `npm run build` (or your bundler's build) completes without errors

## Step 7 — Testing checklist

For each of Flight / Hotel / Cab / Package:
- [ ] City/location field: open, search-filter, select, closes dropdown
- [ ] Date field(s): open calendar, select a date, min-date constraints hold
      (Hotel's check-out can't precede check-in; Cab/Package can't pick a
      past date)
- [ ] Counter fields (Flight travellers, Hotel/Package rooms & guests):
      +/- respects min/max, Apply closes the panel
- [ ] Trip/room/package type selector: switching updates state and the
      visual dot
- [ ] Popular suggestions: clicking one fills the expected field(s)
- [ ] Search button: navigates to the right route with the right state
- [ ] Swap button (Flight/Package/Cab): swaps correctly; Cab's stays
      disabled during Rental
- [ ] Cab-only: validation messages appear for each invalid case; error
      clears when a field is corrected
- [ ] Package-only: recent searches persist across reload, "Clear" empties
      the list and localStorage
- [ ] Resize to mobile width: layouts match pre-refactor screenshots
