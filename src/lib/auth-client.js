"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
import { API_ORIGIN } from "@/lib/api";

const authClient = createAuthClient({
  baseURL: API_ORIGIN,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [jwtClient()],
});

export { authClient };
