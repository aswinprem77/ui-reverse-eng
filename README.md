# NEXORA

Initial electronics storefront built with Vite, React, React Router, and Lucide icons.

## Development

Use Node.js 22.12 or newer. Install with `npm ci`, then run `npm run dev`.
Run `npm run build` for production and `npm run preview` to preview locally.

## Screens

| Screen | Route |
| --- | --- |
| Home | `/` |
| Shop | `/shop` |
| New In | `/new-in` |
| PC Builder | `/pc-builder` |
| Offers | `/offers` |

Navigation uses React Router in the same browser tab. A responsive shared header and footer appear on every screen. Content is intentionally placeholder content for this initialization stage; there is no checkout or backend integration.

The application entry is `src/main.jsx`; components and responsive styles are in `src/initialization/`.

Production hosting must serve `index.html` for unknown paths so direct screen links work with BrowserRouter.
