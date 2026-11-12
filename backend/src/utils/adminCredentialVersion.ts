import { createHmac } from "crypto";

/** A non-reversible token version that changes whenever configured admin credentials change. */
export const getAdminCredentialVersion = (): string | undefined => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const jwtSecret = process.env.JWT_SECRET;

  if (!email || !password || !jwtSecret) return undefined;

  return createHmac("sha256", jwtSecret)
    .update(`${email}\0${password}`)
    .digest("hex");
};
