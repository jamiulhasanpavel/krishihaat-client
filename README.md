This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Windows compiler fallback

If Windows Application Control blocks the native Next.js SWC binary, use the matching WASM compiler:

```bash
npm run dev:wasm
```

For a local production build with the same fallback, run `npm run build:wasm`. Standard `dev` and `build` scripts remain unchanged for environments where the native compiler is allowed.

## Backend connection

Set `NEXT_PUBLIC_API_URL` in the client `.env` file to the backend origin, for example
`http://localhost:5000`. Start the KrishiHaat server before using login or registration.
Authentication and session cookies are handled by Better Auth on the backend. The home
page and harvest catalog/details use the live batch API; buyer orders and operator batch
management use authenticated backend APIs. Operator permissions are assigned on the
server, so choosing the operator account type during registration does not grant access.

Checkout creates an order and starts SSLCommerz payment. Configure the backend's
SSLCommerz environment variables for payment gateway redirects. If gateway setup is
unavailable, the saved order remains visible in the buyer dashboard. Crop showcase cards,
user/order admin analytics, operator verification, and operator-side buyer reservations
are still demo-only or unavailable because the backend does not expose those APIs. Admin
catalogue statistics are available through the protected admin overview API.

The AI Assistant is available to signed-in users and requires `GEMINI_API_KEY` on the
backend. Chat history stays in the current page; only the latest four complete turns are
sent with a request, and the backend does not store it.
