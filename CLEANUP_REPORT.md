# Cleanup Report

Static reachability analysis traced every import (static imports, dynamic `import()`, `require()`, `export … from`, barrel files, CSS `@import`, CSS `url()` asset references) starting from `src/main.jsx`. No `React.lazy()`, no template-literal dynamic imports, and no path aliases exist anywhere in the app, so the trace is exhaustive and deterministic. Only files that were **never reachable from any code path** were deleted.

## 1. Deleted Files — App Code (7)

| File | Reason |
|---|---|
| `src/components/offers/index.js` | Empty barrel file, 0 bytes, never imported |
| `src/components/common/commonCards/destination-card-preview.html` | Standalone dev preview file, not part of the app |
| `src/pages/Cab/modules/CabSearchBar/CabSearchBar.jsx` | Dead duplicate — the live cab search bar is `src/components/SearchBar/CabSearchBar.jsx`. The sibling `CabSearchBar.css` in this folder is still imported elsewhere and was **kept**. |
| `src/pages/CabResultPage/CabResults.jsx` | Entire folder unreferenced by any route or import — superseded by `src/pages/Cab/modules/CabResults/` |
| `src/pages/CabResultPage/RideOptionList.jsx` | Same orphaned folder |
| `src/pages/CabResultPage/cabCards.js` | Same orphaned folder |
| `src/pages/CabResultPage/CabResults.css` | Same orphaned folder |
| `src/pages/CabResultPage/RideOptionList.css` | Same orphaned folder |

## 2. Deleted Folders (22, all now empty or fully removed)

```
src/pages/CabResultPage/                              (entire folder — 5 files)
src/components/offers/utils/
src/components/offers/assets/offers/, assets/
src/assets/ui/assets/scss/  (+ components, layout, pages, utils, vendors subfolders)
src/assets/ui/assets/css/
src/assets/ui/assets/fonts/
src/assets/ui/assets/plugins/  (+ tabler-icons, tabler-icons/fonts, fontawesome, fontawesome/webfonts, ion-rangeslider)
src/assets/ui/assets/img/cruise/, flags/, icons/, users/
```

## 3. Deleted Assets (163)

**Unused vendor template (ThemeForest "DreamsTour") — the app never references this template's stylesheet, so none of its source assets are reachable:**
- 87 SCSS source files under `assets/ui/assets/scss/**`
- `assets/ui/assets/plugins/tabler-icons/` — `tabler-icons.scss`, `tabler-icons.woff2` (no `ti-` icon classes used anywhere in JSX)
- `assets/ui/assets/plugins/fontawesome/webfonts/` — `fa-brands-400.woff2`, `fa-solid-900.woff2`
- `assets/ui/assets/fonts/iconsax.ttf`
- 11 cruise images, 3 flag SVGs, 8 icon SVGs, 10 user avatar JPGs, `logo-dark.svg`, `favicon.png`
- 14 of 16 `img/menu/*` images (only `car.jpg` and `visa.jpg` are actually imported — by `CabHome.jsx`, `CabSearchBar.jsx`, and `VisaFlow.jsx` — and were **kept**)

**Unused project images:**
- `src/assets/images/back.jfif`, `cabDetailsBanner.png`, `hotel-background1.jpg`, `hotel-background2.jpg`, `img2.jpg`
- `src/assets/images/logo/logo-dark1.png`, `logo-light.png`, `logo-light1.png`

**Unused meal-selection images (8 of 9 — only `image8.png` is imported by `SeatSelect.jsx`):**
- `95098561-efa0-4740-8142-40f680087db7.png`, `hotel-background.jpg`, `image2.png`, `image3.png`, `image4.png`, `image5.png`, `image6.png`, `image7.png`, `image9.png`

## 4. Deleted CSS

`src/pages/CabResultPage/CabResults.css` and `RideOptionList.css` — removed as part of the orphaned `CabResultPage` folder (see §1/§2). No other standalone CSS files were unreferenced.

## 5. Deleted Utilities

None this pass — `src/components/offers/utils/clipboard.js` was already absent from this upload.

## 6. Imports Fixed

None required — deletions were driven strictly by the reachability graph, so no remaining file imported a deleted file. Verified by re-running the reachability trace after cleanup: **0 broken imports, 0 unresolved paths.** One stale code comment referencing the now-deleted `CabResultPage` folder was corrected in `src/styles/variables.css`.

## 7. Empty Folders Removed

22 (listed in §2).

## 8. Total Files Deleted

**170**

## 9. Project Size Before

**70 MB**, 424 files (`src/`)

## 10. Project Size After

**26 MB**, 254 files (`src/`) — a 63% reduction in size, 40% reduction in file count.

## 11. Build Status

No `package.json` / `vite.config.*` was included in the uploaded project (only `src/`), so `npm install` / `npm run build` could not be executed literally. In its place, a full static verification was run instead:

- ✅ Re-traced the entire import graph from `src/main.jsx` after deletion — every remaining file resolves, **0 broken imports**.
- ✅ Every CSS `@import` chain and `url()` asset reference re-verified — resolves cleanly.
- ✅ No JSX, routes, `React.lazy()`, or dynamic `import()` calls reference any deleted path.
- ✅ New file `whyChooseUsData.jsx` (added since the last upload) confirmed correctly wired — imported by `WhyChooseUs.jsx` and kept.

## Note on Judgment Calls

- **Kept** `src/pages/Package/STYLE_GUIDE.md` — unreferenced by the app (expected; it's documentation, not code) but not deleted, since removing developer documentation isn't "dead code" and Phase 8 instructs keeping anything uncertain.
- **Kept** `src/pages/Cab/modules/CabSearchBar/CabSearchBar.css` — its sibling `.jsx` is dead, but the CSS file itself is still actively imported by `CabConfirmation.jsx` and `CabDetails.jsx`.
- Did **not** attempt heuristic removal of individual unused CSS selectors/class names within otherwise-live stylesheets. Reliably proving a selector is unused requires resolving every dynamic/conditional `className` (template literals, `clsx`/`cx`, ternaries) across the whole app; guessing wrong would violate the explicit "do not change UI/styling" constraint. Only selectors that were provably dead — because their entire file was unreachable — were removed.
