# SearchBar Architecture Analysis

Scope note: the zip contains `FlightSearchBar/HotelSearchBar/CabSearchBar/PackageSearchBar` + their shared `common/` folder only. It does **not** include `hooks/useFlightSearch.js`, `hooks/useHotelSearch.js`, flight `constants/`, flight `utils/`, `booking/shared/bookingData.js`, or `pages/Cab/shared/cabData.js` — all of these are imported but live elsewhere in your repo. Findings below are based only on what's in the zip; anything about those external files is inference from how they're consumed.

---

## 1. What's already correctly shared

| Piece | Files | Status |
|---|---|---|
| Top nav (Flights/Hotels/Packages/Visa/Cabs) | `common/SearchBar/ServiceNavbar.jsx` + data + hook + CSS | Clean. Self-contained, co-located CSS, used correctly by all 4. No changes needed. |
| Calendar (date grid) | `common/SearchFields/Calendar.jsx` + `Calendar.css` | Clean. Fully generic, co-located CSS, already used by all 4 (Flight via `DateField`, Hotel/Cab/Package directly). No changes needed. |
| Search/filter dropdown list | `common/SearchFields/Dropdown.jsx` | Structurally generic (`items`, `renderItem`, `getKey`, `onSelect`) but **only used by Flight today** — Hotel/Cab/Package reimplement the same input+list pattern inline. |
| Filter utility | `common/Dropdown/utils/dropdownHelpers.js` → `filterItems()` | Generic `(items, searchText, searchKeys)` matcher. Only imported by Flight (likely used inside `useFlightSearch`, which I can't see). Hotel/Cab/Package each hand-roll the same `.filter(...).toLowerCase().includes(...)` logic. |

## 2. What's duplicated and should become shared

- **City/location field** (trigger cell + search dropdown): Flight's `CityField` is the only one wired up. Hotel (city+state+properties objects), Package (city+code+highlight objects) and Cab (plain location **strings**, not objects) all hand-roll their own version of the same UI. `CityField` currently hardcodes `city.city / city.code / city.country / item.airport`, so it needs accessor props before Hotel/Package/Cab can use it — Cab especially, since its items aren't objects at all.
- **Date field**: `DateField`/`Calendar` are shared-ready; Hotel/Cab/Package call `Calendar` directly and rebuild the trigger cell + label formatting by hand instead of using `DateField`.
- **Counter row** (`− value +`): `TravellerCounter.jsx` is already a clean, generic primitive. Hotel's inline Rooms/Adults/Children counters and Package's inline Rooms/Adults/Children counters are **byte-identical in CSS** to each other and ~95% identical to Flight's Adults/Children/Infants counters. Best extraction candidate in the whole codebase.
- **"Popular X" pill row**: label + row of buttons, used by Flight (`PopularRoutes`), Hotel (popular destinations), Cab (popular routes), Package (popular packages) — four separate copies of the same map-and-render.
- **Search button**: Flight's `SearchButton` hardcodes "Search Flights"; Hotel/Cab/Package each inline their own "Search Hotels/Cabs/Packages" button with the same structure.
- **Swap button**: `SwapButton.jsx` already exists and already accepts a `className` override, but only Flight uses it — Package and Cab each reimplement it (Cab's also needs a `disabled` prop, which `SwapButton` doesn't have yet).
- **Radio-pill option group**: Flight's `TripTypeSelector`, Cab's trip-type row, Package's package-type row, and Hotel's room-type toggle are four inline implementations of the same "row of radio pills with a dot indicator" pattern.
- **Budget/Price range dropdown**: Hotel's price filter and Package's budget filter are near-identical (same options shape, same active-state styling).

## 3. Genuinely page-specific (stays out of `common/`)

- Flight: Multi-city panel, fare type, cabin class, trip-type semantics — all Flight-only concepts, correctly already isolated.
- Cab: pickup/drop **validation + error banner**, time-slot picker, rental-package `<select>` — no equivalent elsewhere.
- Package: recent-searches (localStorage), budget filter — recent-searches has no analogue elsewhere so I'm keeping it in `usePackageSearch` rather than manufacturing a shared hook for a pattern used exactly once.

## 4. Pre-existing bugs / dead code found (none of this is caused by prior refactoring work — flagging for a decision, see bottom)

**Dead files (unused anywhere):**
- `common/SearchFields/TravellerField/HotelTravellerField.jsx` — imports a file that doesn't exist (`./HotelTravellerCounterTravellerCounter`), and its counter rows have mismatched `value`/`onChange` bindings (Adults row reads `travellers.children`, Children row reads `travellers.infants`). Not imported anywhere.
- `common/SearchFields/TravellerField/HotelTravellerCounter.jsx` — exact duplicate of `TravellerCounter.jsx`, not exported from the barrel, not imported anywhere.
- `common/Dropdown/index.js` — re-exports from `"./FareSection"`, a path that doesn't exist inside `common/Dropdown/`. Not imported anywhere itself (nothing does `from "./common/Dropdown"`).
- `PackageSearchBar.jsx`: unused `NAV_TABS`/`TAB_ICONS` consts (superseded by `ServiceNavbar`'s own data file, byte-identical, never deleted).
- `CabSearchBar.jsx`: unused `const [activeNav] = useState("cabs")`.

**Runtime bug:** `FlightSearchBar.jsx` → `handlePopularRoute()` calls `setFrom(...)`/`setTo(...)`, but neither is destructured from the `useFlightSearch()` result or defined locally — clicking a popular route will throw. Pre-existing, unrelated to this refactor.

**Dead CSS (defined, never matched by any rendered className):**
- `.hsb-calendar*`, `.csb-calendar*`, `.psb-calendar*` (full parallel calendar stylesheets, ~60-80 lines each) — superseded when Hotel/Cab/Package switched to the shared `Calendar` component, never removed.
- `.hsb-popular-btn`, `.psb-popular-btn`, `.csb-popular-btn` — superseded by `common-fare-btn`, never removed.
- `common.css`'s nav-related rules (`.fsb-nav-row/tab/active`, `.hsb-…`, `.csb-…`, `.psb-…`) — superseded by `ServiceNavbar`'s own `service-nav-*` classes, never removed.

**Visual bugs currently live (className mismatches — the intended style never applies):**
- Hotel's "Upto N Rooms / Group Deals" toggle: CSS targets `.hsb-option-label.hsb-option-active .hsb-option-circle`, but the rendered markup is `common-radio-label common-radio-active`. The filled/active dot never shows.
- Cab's trip-type dot: JSX renders `<span className="csb-trip-dot">`, CSS defines `.csb-trip-pill` (only inside one mobile media query). The dot has no base styling at any width, and `.csb-radio-hidden` is never defined either, so the native radio input isn't hidden.
- Site-wide: every page defines a `.<prefix>-field-inner:hover` rule, but every field actually renders `className="common-field-inner"` (the shared class), so **the field hover background never fires anywhere**, on any of the 4 bars, today.

**CSS loading fragility (real, currently-working-by-accident):**
- `common.css` — which defines `.common-field-cell`, `.common-radio-label`, `.common-fare-btn`, etc., used by **all four** bars — is only ever `import`ed by `PackageSearchBar.jsx`. If an app ever renders Flight/Hotel/Cab without Package also being in the bundle, these are unstyled.
- The base `.fsb-dropdown` box (position/shadow/scrollbar — as opposed to `.fsb-calendar-dropdown`, which *is* correctly co-located in `Calendar.css`) is only defined in `FlightSearchBar.css`, yet Hotel/Cab/Package's calendar popups reuse the literal class `"fsb-dropdown fsb-calendar-dropdown"`. Same fragility.
- Both are symptoms of the same root cause: shared CSS living in a page-specific file instead of the shared component's own file. Fixing this is in-scope for "merge duplicate CSS / keep reusable CSS inside reusable components," but it does mean common.css's content moves.

**Worth a sanity check on your end:** `common-section-label`/`common-fare-btn` (in `common.css`) read `var(--sb-fare-border/text/label)`, but those three custom properties are only ever declared inside `.fsb-card`'s own local scope in the files I have. For Hotel/Cab/Package cards to render these correctly today, a fallback must exist at `:root` somewhere outside this zip — I can't confirm either way from what was provided, so I'll leave this structure untouched rather than guess.

**Not a bug, just notable:** `CabSearchBar.css` runs at roughly **2x the scale** of the other three files for almost every measurement that has an equivalent elsewhere (e.g. dropdown `64rem/64rem` vs `32rem/32rem` elsewhere, `2.8rem` field padding vs `1.4rem`, `font-size: 3.6rem` on the rental select). Consistent enough that it reads as intentional (a chunkier, touch-first Cab card) rather than a typo — flagging so it isn't "fixed" by accident. Because the plan below keeps each page's own CSS file authoritative for its own classnames, Cab's sizing carries forward unchanged regardless.

## 5. Proposed target architecture

```
common/
  SearchBar/            (existing — ServiceNavbar, untouched)
  SearchFields/
    FieldCell.jsx        NEW  – shared trigger-cell shell (ref, onClick, label, value, subtitle slots)
    CityField.jsx         generalized via accessor props (getTitle/getSubtitle/getKey/renderItem)
    DateField.jsx         className props exposed instead of hardcoded fsb-*
    Dropdown.jsx          className props exposed
    SwapButton.jsx        + disabled prop
    Calendar.jsx / .css   unchanged
    CounterRow.jsx         renamed from TravellerCounter (same component)
    CounterField/
      TravellerCountField.jsx   Flight-shape wrapper (adults/children/infants + cabin class)
      RoomsGuestsField.jsx      Hotel/Package-shape wrapper (rooms/adults/children)
    RangeField.jsx        NEW  – generalized Hotel price / Package budget dropdown
    index.js
  FareSection/            kept; FareType/CabinClass stay Flight-only
  PopularSuggestions/
    PopularSuggestions.jsx  NEW – label + pill row, replaces 4 duplicates
  Dropdown/
    TripTypeSelector.jsx → generalized into OptionPillGroup (props-driven options/dot style)
    utils/dropdownHelpers.js  unchanged, adopted by Hotel/Cab/Package
  MultiCityPanel/          kept, Flight-only

hooks/
  useFlightSearch.js      NOT touched — treated as an opaque existing contract
  useHotelSearch.js       NEW — absorbs HotelSearchBar's inline state/handlers
  useCabSearch.js         NEW — absorbs CabSearchBar's inline state/handlers
  usePackageSearch.js     NEW — absorbs PackageSearchBar's inline state/handlers, incl. recent-searches

data/
  hotelCities.js, hotelPriceRanges.js   extracted from HotelSearchBar.jsx
  packageDestinations.js, packageBudgetRanges.js, packageTypes.js   extracted from PackageSearchBar.jsx
  (Cab's `cabLocations` etc. and Flight's `CITIES` already live outside this zip — left as-is)

utils/
  searchHelpers.js   filterItems, re-exported for the new hooks to use
```

**One deliberate deviation from the tree you sketched:** you proposed nesting everything (fields, calendar, dropdown, popular suggestions...) under `common/SearchBar/`. That name is already taken in your codebase by the top-nav component (`ServiceNavbar` lives at `common/SearchBar/`) — a different concern entirely. Reusing the name would either collide or force renaming `ServiceNavbar`'s home for no reason. I kept the fields-related work under the existing `common/SearchFields/` (already the right home, just needs to grow) instead. Shout if you'd rather I move/rename things to match your sketch exactly.

**Component API principle:** every hardcoded `fsb-*` className inside a shared component becomes a prop with a default equal to Flight's current value. Flight's call sites don't change (defaults apply → zero risk to Flight), Hotel/Cab/Package's new call sites pass their own existing classnames (`hsb-*`/`csb-*`/`psb-*`) so each page's current CSS — including Cab's larger scale and the couple of visual bugs above — keeps applying untouched. This is what makes "reuse the components" and "don't change any pixel" compatible.

## 6. Before I generate the full implementation

Two things I'd rather confirm than guess:

1. **The bugs/dead code in §4** — bug-for-bug preservation, or fix opportunistically while the affected files are already being touched?
2. `useHotelSearch.js` isn't in the zip, only referenced. I'll write a new one that covers everything `HotelSearchBar.jsx` currently pulls from it (6 fields) plus the newly-extracted state — but if the real file (elsewhere in your repo) does more than that, my version would need merging in, not dropping in wholesale.
