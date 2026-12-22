# KrishiHaat

KrishiHaat is a farm-to-home harvest pre-order platform for Bangladesh. Verified operators publish upcoming harvest batches, buyers reserve quantities, complete SSLCommerz payments, and track fulfilment through role-based dashboards.

- Live URL: https://krishihaat.vercel.app
- Client repository: https://github.com/jamiulhasanpavel/krishihaat-client
- Frontend: Next.js App Router, React, Tailwind CSS
- UI and animation: shadcn-style components, Lucide icons, Framer Motion
- Authentication: Better Auth with JWT and Google sign-in support
- Notifications: Sonner

## Assignment setup

Set `NEXT_PUBLIC_API_URL` to the deployed backend origin. The client uses role-protected APIs for buyer orders, operator batches, and admin management.

```env
NEXT_PUBLIC_API_URL=https://your-api-domain.example
NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=false
```

Gemini, MongoDB, JWT, Better Auth, and SSLCommerz secrets must remain on the server.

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
Google sign-in is optional. Configure backend `GOOGLE_CLIENT_ID` and
`GOOGLE_CLIENT_SECRET`, then set `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=true` in the client
environment to show the login option. For local Google Cloud OAuth, use
`http://localhost:3000` as the JavaScript origin and
`http://localhost:5000/api/auth/callback/google` as the redirect URI.
Authentication and session cookies are handled by Better Auth on the backend. The home
page and harvest catalog/details use the live batch API; buyer orders and operator batch
management use authenticated backend APIs. Registration captures a phone number and
district; operator applications remain pending until an administrator approves them.
Forgot-password requests send a one-hour reset link through the backend SMTP configuration.
Homepage crop search and footer category links open the live catalogue with those filters
applied. Batch cards and details show booked-versus-available progress from live inventory.

Checkout verifies that SSLCommerz is configured before creating an order, then starts
payment. Configure the backend's SSLCommerz environment variables for gateway redirects.
If payment setup is unavailable, the user sees a message and no order is created. Crop showcase cards
use the backend crop catalog. Buyers can review order progress and payment attempts;
operators can review orders and buyer reservations for their own batches. The protected
admin workspace includes marketplace analytics, operator approval, and crop catalog
management.

The AI Assistant is available to signed-in users and requires `GEMINI_API_KEY` on the
backend. Chat history stays in the current page; only the latest four complete turns are
sent with a request, and the backend does not store it.
