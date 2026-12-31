import { cache } from "react";
import { headers } from "next/headers";
import { getAuth } from "@/lib/better-auth/auth";

export const getSessionCached = cache(async () => {
  const hdrs = await headers();
  const auth = await getAuth();
  return auth?.api.getSession({ headers: hdrs });
});
