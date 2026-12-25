# Keeping DeskUI applications lightweight

An application should download only the components needed for its first screen. The npm package can contain the full library while the browser loads a smaller bundle for each screen.

## Package and loading strategy

1. **Use compiled ESM for bundled applications.** Public component entry points such as `deskui/Button` and `deskui/Grid` re-export the same underlying modules as `deskui`. The build keeps React and React DOM as peer dependencies and keeps shared state, including Provider context, in one module. Keep import-time work free of side effects so bundlers can drop unused exports. Use `deskui/grid-utils` for CSV export and aggregation without importing Grid.
2. **Split by screen or feature.** Load the application shell and the components visible on the first route eagerly. Load charts, full-screen pickers, reports, and other infrequently used features at the route, tab, or dialog that needs them. Import each feature inside that asynchronous boundary. Group components that always appear together so opening a screen does not trigger a chain of tiny requests.
3. **Load heavier dependencies on demand.** The XLSX and PDF exporters are separate entry points, `deskui/grid-xlsx` and `deskui/grid-pdf`. Import them dynamically when the user requests an export so they never join the initial bundle; jsPDF is imported inside `grid-pdf` only. Any future exporters should follow the same pattern and stay out of Grid, Provider, and the shell's static import graph. Use a shared promise for repeated requests within the same operation if needed.
4. **Choose one stylesheet entry point.** Use `deskui/deskui.css` for plain CSS or `deskui/tailwind.css` for Tailwind v4. All themes share component rules and change their appearance through CSS custom properties. Track CSS size on its own before considering feature-specific stylesheets.
5. **Cache content-hashed chunks.** Deploy assets whose filenames contain a content hash with a long cache lifetime. Use revalidation for HTML and fixed names such as `main.js` so a reload can discover new chunks after a deployment.

The prebuilt `deskui.global.min.js` is a standalone distribution for script-tag consumers with React and React DOM available globally. Applications with a bundler can use ESM entry points to select components. Minification reduces the size of the global bundle, which still contains the full component library.

The Provider's context menu and toolbar dropdowns load their menu module when opened. The delegated tooltip manager loads after the first hover or keyboard focus that carries a tooltip attribute. The consumer fixtures verify that the menu and tooltip code stay outside their initial bundle.

### Load an optional report on first use

```jsx
import { lazy, Suspense } from 'react';
import { SkeletonChart } from 'deskui/SkeletonChart';

const RevenueReport = lazy(() => import('./RevenueReport.jsx'));

export function ReportsPanel({ open }) {
  if (!open) return null;

  return (
    <Suspense fallback={<SkeletonChart height={260} />}>
      <RevenueReport />
    </Suspense>
  );
}
```

Put the `deskui/Chart` import in `RevenueReport.jsx`. In an application with a router, apply the same approach at the route when the report has its own screen.

## Rendering large datasets

- **Grid** virtualizes rows. Give the grid a bounded viewport, keep column definitions stable across renders, and keep custom cell renderers inexpensive. Deferred filtering keeps input responsive while updates are pending. As data grows beyond what the browser should hold, use server-side filtering, sorting, and paging where the application exposes them.
- **List** virtualizes when `itemHeight` is set and the item count exceeds `virtualThreshold`, which defaults to 150. Use predictable item heights and set the threshold for the density of the view.
- **DataView** works well with pagination for large card collections. Keep the number of mounted cards proportional to the page size.
- **Tabs** defer mounting until first use. Keep `keepAlive` for panels that need to preserve state. Store meaningful user state separately when a heavy tab can be unmounted after use.

## Performance checks

| Check | Budget or acceptance criterion |
| --- | --- |
| Initial demo JavaScript | At most **50 KiB gzip** (51,200 bytes), excluding React and React DOM. Sum the entry and each unique statically imported JS chunk using the esbuild metafile. `npm run build` enforces this budget. |
| Minimal application fixture | **10 KiB gzip** for Provider and Button, excluding framework peer dependencies. Its bundle must exclude Grid, Chart, ColorPicker, and FileUpload. |
| Grid application fixture | **16 KiB gzip** for Provider, Button, and Grid under the same conditions. Its bundle must exclude Chart, ColorPicker, and FileUpload. |
| Utility-only fixture | `deskui/grid-utils` must omit the Grid component, Provider, and Chart. Check the actual bundled module graph. |
| CSS and optional screens | Report initial CSS and the compressed bytes added by opening each optional screen. Count each changed chunk once and include asynchronous imports triggered automatically by startup in a separate cold-load measurement. |
| Large Grid fixture | With 100,000 rows on a documented browser and runner, target ≥55 fps while scrolling, ≤150 ms for a text filter, and ≤300 ms for the first render. Record results from repeatable production builds. |

On the 0.3 integration build, a minified esbuild test measured **8,574 bytes gzip** for Provider and Button, **14,394 bytes** when Grid was added, and **378 bytes** for the grid utilities alone. These measurements use small synthetic entry points, exclude React and React DOM, and exclude CSS. The demo budget measures a fuller application, with its own JavaScript and layout.

The production build enforces the demo budget. The CI consumer checks catch a dependency entering the wrong bundle even if the demo still fits under 50 KiB. Repeat the large Grid benchmark when changes touch rendering, filtering, or data handling.

## Run the 100,000-row Grid benchmark

```sh
npm ci
npx playwright install --only-shell chromium
npm run test:performance
```

The benchmark runs a production React and DeskUI build in headless Chromium at 1280 × 720. It reports three separate page runs and checks the median of each measurement.

| Measurement | Start and finish | Budget |
| --- | --- | --- |
| First render | From mounting with the data already available to the first Grid paint | ≤ 300 ms |
| Text filter | From the header input event to the painted result of filtering 100,000 rows down to 1,000 | ≤ 150 ms |
| Scroll | Animation frames that show a different window of rows during a two-second scroll through the full Grid | ≥ 55 fps |

Each run verifies the filter results, reaches the last row, and checks that virtualization mounts at most 60 rows. The script prints the browser version and runner details alongside the timings. GitHub Actions installs Chromium and runs the same checks against the production build on pushes to `main` and pull requests.

The first local baseline on Apple M4 with Chromium 160.0.8195.19 measured medians of **32.4 ms** for the first render, **46.3 ms** for filtering, and **57.50 fps** while scrolling. The peak across the three runs was **33 mounted rows**.
