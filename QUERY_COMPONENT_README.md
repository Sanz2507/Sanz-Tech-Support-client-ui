# QueryCenter component — integration guide

This repository contains a small, reusable React component: `QueryCenter`.
It renders a compact admin query management view (KPIs, list, contact, report box) and is intentionally dependency-light so you can drop it into other company websites.

Files added:

- `src/components/QueryCenter/QueryCenter.jsx` — main component
- `src/components/QueryCenter/QueryCenter.css` — styles for the component
- `src/components/QueryCenter/index.js` — export wrapper

Integration options (pick one):

1) Copy & paste into an existing React app (recommended, simplest)

   - Copy the folder `src/components/QueryCenter` from this repo into your target project under `src/components/`.
   - Import and use it in your admin page:

```jsx
import QueryCenter from './components/QueryCenter';

function AdminPage(){
  const queries = [ /* fetch from your API */ ];
  return (
    <QueryCenter
      queries={queries}
      onNewQuery={() => {/* handle new query */}}
      onView={(q) => {/* view query details */}}
      contact={{ email: 'support@yourcompany.com', phone: '+91 9XXXXXXXXX' }}
    />
  );
}
```

Notes:
 - The component expects a `queries` array. Each query may use `created`, `createdOn`, or `displayDate` for the created timestamp.
 - Keep date normalization on the server (store `createdOn` as ISO) if possible — the component will try to parse commonly-used fields.

2) Publish as an internal npm package (recommended for many websites)

   - Move `src/components/QueryCenter` into its own package folder, add a `package.json`, and publish to your private npm registry.
   - Consumers install with `npm i @your-company/query-center` and import like `import QueryCenter from '@your-company/query-center';`.

3) Serve as a micro-frontend / iframe (good when embedding in non-React sites)

   - Create a small standalone build (e.g., with CRA or Vite) that only renders `QueryCenter` and expose a simple query-API (window.postMessage or an HTTP endpoint).
   - Deploy the build to your static host and embed it with an `<iframe src="https://reports.example.com/query-center"></iframe>` in any website.

4) Lightweight JS embed (more advanced)

   - Build a UMD bundle of `QueryCenter` and host it; add a small loader script clients can include to mount the component into a target DOM node.

Minimal changes you might make after copying

- Wire the `onNewQuery` and `onView` callbacks to your existing modals or navigation.
- If your projects use different CSS resets, you can namespace or CSS-module the component to avoid collisions.
- Optional: expose props for `search` and `onSearchChange` (the current component includes a basic search input but leaves advanced filtering to the parent app).

How I removed unused code

 - Instead of trying to surgically remove company-specific code from the whole app, I extracted just the page into a focused component with plain props and no app-level router or export logic. This keeps it portable and easier to integrate.

If you want, I can:

- Convert this into a ready-to-publish internal npm package (create `package.json`, add build scripts).
- Create a tiny standalone build suitable for iframe embedding and show the deployment steps.
- Add prop-driven search/filtering and demo story/example page.

Tell me which integration method you prefer and I will finish the packaging steps.
