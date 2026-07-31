# Wanderlust / YatraB2B — Project Style Guide
_Extracted from uploaded `src.zip` on request. Re-upload this file in any new
chat and ask Claude to follow it — Claude has no cross-chat memory unless you
enable Memory in Settings._

## Stack
- Vite + React (functional components, hooks only)
- `react-router-dom` (`BrowserRouter` in `App.jsx`, all routes centralized in
  `booking/routes/bookingRoutes.jsx`, shared state lives in `BookingApp.jsx`
  and is passed down as props)
- `bootstrap-icons` for all icons (`<i className="bi bi-xxx" />`) — no emoji,
  no icon library like lucide
- Fonts: **DM Sans** (body/UI), **Manrope** (some display use) via Google Fonts import

## Design tokens (from `booking/booking.css`)
```css
:root {
  --navy: #102a43;
  --blue: #087dd1;     /* primary action color */
  --blue2: #055fa5;    /* hover/darker */
  --sky: #eaf6ff;      /* light tint bg */
  --coral: #ff5b4d;    /* accent/badges */
  --booking-int: #152536;      /* body text */
  --muted: #21262b;
  --line: #dfe7ef;      /* borders */
  --bg: #f4f7fa;        /* page background */
  --green: #14865c;     /* success/tags */
  --shadow: 0 12px 40px rgba(20, 52, 81, 0.12);
}
```

## Folder / naming convention
- One folder per module: `src/booking/modules/<Name>/<Name>.jsx` +
  `<Name>.css` — same base filename, co-located, imported as
  `import "./Name.css"` at top of the component file.
- All CSS classes prefixed `sb-` (e.g. `.sb-header`, `.sb-card`,
  `.sb-flight-card`, `.sb-stepper`) to keep styles scoped without CSS
  modules/Tailwind.
- Feature areas outside `booking/` (e.g. `features/packages/`) follow a
  similar `components/`, `pages/`, `styles/`, `hooks/` split — but are less
  consistent (mixed color usage). When extending, prefer the `booking/`
  module conventions as the source of truth.

## Layout patterns
- **Header**: `.sb-header`, sticky, 72px height, max-width 1100px centered.
  Has a transparent variant (`.sb-header-hero`) for hero sections, toggled
  via a `transparent` prop. Nav = plain links + icon buttons (My Trips,
  Sign up, Login), not a hamburger-first design on desktop.
- **Stepper**: numbered circles (25px, `#e6ebef` bg) connected by a thin
  horizontal line (`em` element); active step + line turn `var(--blue)`;
  completed steps show a checkmark icon instead of a number.
- **Cards**: `border-radius: 12px`, white bg, subtle border `1px solid
  var(--line)`, hover = `translateY(-1px)` + `box-shadow: var(--shadow)`.
- **Buttons**: solid `var(--blue)` primary, rounded, no heavy shadow tricks;
  secondary/ghost buttons are transparent with border or plain text.
- **State management**: booking-wide state (search, traveller, contact, GST,
  insurance, promo, confirmation) lives once in `BookingApp.jsx` and flows
  down via props through the route table — no separate context or redux.
- **Persistence**: on final confirm, booking data is written to
  `localStorage` (`YatraB2B-last-booking` / `YatraB2B-last-hotel-booking`).

## When asked to build something new in this style
1. Use React + plain CSS (co-located per component), not Tailwind.
2. Prefix new component classes consistently (pick one prefix, e.g. `sb-` or
   a feature-specific one, and stick to it).
3. Use `#087dd1` as the primary/button color, `--line`/`--bg`/`--shadow`
   tokens above for borders/background/elevation.
4. Use `react-router-dom` if multi-page, or the same "shared state lifted to
   one parent, passed via props" pattern if single-app.
5. Use `bootstrap-icons` classes for icons unless told otherwise.
