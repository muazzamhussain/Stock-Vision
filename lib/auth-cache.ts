import { cache } from "react";
import { headers } from "next/headers";
import { auth } from "@/lib/better-auth/auth";

export const getSessionCached = cache(async () => {
  return auth?.api.getSession({ headers: await headers() });
});
