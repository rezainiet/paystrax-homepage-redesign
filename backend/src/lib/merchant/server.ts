import { cache } from "react";
import { cookies } from "next/headers";
import { merchantSession } from "./store.mjs";

export const merchantCookie = "cp_merchant";
export const currentMerchant = cache(async function currentMerchant() {
  return merchantSession((await cookies()).get(merchantCookie)?.value);
});

