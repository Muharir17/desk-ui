# Integrating DeskUI

DeskUI renders a React frontend. Use JavaScript or TypeScript for that frontend. Laravel, Next.js, or a backend written in another language can provide the data.

For larger result sets, use the [server-side Grid](../README.md#server-side-grid) to request paged rows from your API.

## Install the package and styles

Build the npm tarball from the DeskUI repository.

```sh
npm ci
npm run build
npm pack
```

From your application's directory, install the generated file. Replace the path with the location of your tarball.

```sh
npm install /path/to/deskui-0.3.0.tgz
```

Your frontend needs React and React DOM. The repository tests the package in Vite with React 18 and in the Next.js App Router with React 19. Choose one stylesheet entry point.

- For plain CSS, import `deskui/deskui.css` once from the application entry or root layout.
- For a project already configured for Tailwind CSS v4, replace its base `@import "tailwindcss";` with `@import "deskui/tailwind.css";` in the global stylesheet. Keep your other imports and theme declarations. The DeskUI Tailwind entry includes the Tailwind base import, DeskUI styles, and theme utilities.

## Shared booking grid

Use this component in either framework. Each row has a stable `id`, and the grid has a bounded height for virtual scrolling.

```tsx
import { DeskUIProvider } from 'deskui/Provider';
import { Grid, type GridColumn, type GridRow } from 'deskui/Grid';

export interface BookingRow extends GridRow {
  id: number;
  guest: string;
  checkIn: string;
  status: string;
}

const columns: GridColumn<BookingRow>[] = [
  { id: 'guest', header: 'Guest', filter: 'text' },
  { id: 'checkIn', header: 'Check-in' },
  { id: 'status', header: 'Status', filter: 'text' },
];

export default function BookingsGrid({ bookings }: { bookings: BookingRow[] }) {
  return (
    <DeskUIProvider theme="flat" locale="en">
      <div style={{ display: 'flex', flexDirection: 'column', height: 360 }}>
        <Grid columns={columns} data={bookings} rowNumbers />
      </div>
    </DeskUIProvider>
  );
}
```

## Laravel and Inertia React

Use the Laravel **React starter kit** or an existing Laravel application using the Inertia React adapter. The starter kit puts React pages under `resources/js/pages/`. Other Inertia setups may resolve pages from a different directory. Match the path and casing configured in your application. [Laravel starter kits](https://laravel.com/docs/starter-kits) · [Inertia responses](https://laravel.com/inertia/docs/responses)

1. Install DeskUI in the Laravel application's frontend dependencies. For the Tailwind v4 starter kit, update `resources/css/app.css` as described above. For plain CSS, import `deskui/deskui.css` once in `resources/js/app.tsx`.
2. Save the shared component as `resources/js/components/bookings-grid.tsx`. Add this page as `resources/js/pages/deskui/bookings.tsx`.

```tsx
import { Head } from '@inertiajs/react';
import BookingsGrid, { type BookingRow } from '../../components/bookings-grid';

export default function BookingsPage({ bookings }: { bookings: BookingRow[] }) {
  return (
    <main>
      <Head title="Bookings" />
      <h1>Bookings</h1>
      <BookingsGrid bookings={bookings} />
    </main>
  );
}
```

3. In `routes/web.php`, add the `Inertia` import alongside the existing `Route` import and register this route. Open `/deskui/bookings` while signed in.

```php
use Inertia\Inertia;

Route::get('/deskui/bookings', function () {
    return Inertia::render('deskui/bookings', [
        'bookings' => [
            [
                'id' => 1,
                'guest' => 'Sample Guest',
                'checkIn' => '2027-01-20',
                'status' => 'Confirmed',
            ],
        ],
    ]);
})->middleware('auth');
```

Inertia sends `bookings` as a page prop. Replace the sample rows with your query results using the same field names. For writes, submit through Inertia's form helpers and validate the request in Laravel. [Inertia forms](https://laravel.com/inertia/docs/forms)

## Next.js App Router

1. Import `deskui/deskui.css` in `app/layout.tsx`. If the app already uses Tailwind v4, use the DeskUI Tailwind import in `app/globals.css` instead.
2. Save the shared component as `app/bookings/bookings-grid.tsx` and add `'use client';` as its first line. Keep hooks, event handlers, refs, and any function-valued grid options in that Client Component.
3. Add `app/bookings/page.tsx` as a Server Component that passes serializable booking rows. Open `/bookings`.

```tsx
import BookingsGrid, { type BookingRow } from './bookings-grid';

export default function BookingsPage() {
  const bookings: BookingRow[] = [
    { id: 1, guest: 'Sample Guest', checkIn: '2027-01-20', status: 'Confirmed' },
  ];

  return (
    <main>
      <h1>Bookings</h1>
      <BookingsGrid bookings={bookings} />
    </main>
  );
}
```

Replace the sample array with data from your server query or API. An interactive grid can use columns with render functions defined inside the Client Component. Keep these functions on that side of the server and client boundary. [Next.js Client Components](https://nextjs.org/docs/app/api-reference/directives/use-client) · [Next.js stylesheets](https://nextjs.org/docs/app/getting-started/css) · [DeskUI Next.js fixture](../examples/consumer-next/)

## Other frameworks and languages

| Stack | How DeskUI fits |
| --- | --- |
| React with Vite | Install the package, import the stylesheet, and render components under `DeskUIProvider`. See the [Vite fixture](../examples/consumer-vite/). |
| Laravel Blade, Django templates, or other server-rendered HTML | Mount a React root in a dedicated element for a DeskUI widget or use a separate React frontend. |
| Inertia Vue or Svelte, Angular, or another non-React frontend | Mount a DeskUI widget in a dedicated React root and unmount it when the host component is removed. |
| PHP, Python, Go, Java, .NET, or Node.js backend | Return JSON through an API. The React frontend maps the response to row objects and passes them to DeskUI components. |

For a booking API, the grid example expects an array with row fields like these.

```json
[
  {
    "id": 1,
    "guest": "Sample Guest",
    "checkIn": "2027-01-20",
    "status": "Confirmed"
  }
]
```
