import { createHmac, timingSafeEqual } from "crypto";

const SESSION_COOKIE = "hacksl_admin_session";
const SESSION_MAX_AGE = 60 * 60 * 24; // 24 hours

export function getAdminSecret(): string | null {
  const secret = process.env.HACKSL_ADMIN_SECRET?.trim();
  return secret || null;
}

function getAdminCredentials(): { username: string; password: string } | null {
  const username = process.env.HACKSL_ADMIN_USERNAME?.trim();
  const password = process.env.HACKSL_ADMIN_PASSWORD;
  if (!username || !password || !getAdminSecret()) return null;
  return { username, password };
}

export function verifyCredentials(
  username: string,
  password: string
): boolean {
  const credentials = getAdminCredentials();
  if (!credentials) return false;
  const { username: expectedUser, password: expectedPass } = credentials;

  const userBuf = Buffer.from(username, "utf8");
  const passBuf = Buffer.from(password, "utf8");
  const expectedUserBuf = Buffer.from(expectedUser, "utf8");
  const expectedPassBuf = Buffer.from(expectedPass, "utf8");

  if (userBuf.length !== expectedUserBuf.length || passBuf.length !== expectedPassBuf.length) {
    return false;
  }
  return (
    timingSafeEqual(userBuf, expectedUserBuf) &&
    timingSafeEqual(passBuf, expectedPassBuf)
  );
}

export function verifyAdminBearerAuthorization(authorization: string | null): boolean {
  const secret = getAdminSecret();
  if (!secret || !authorization?.startsWith("Bearer ")) return false;

  const provided = Buffer.from(authorization.slice("Bearer ".length), "utf8");
  const expected = Buffer.from(secret, "utf8");
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export function createSessionToken(username: string): string {
  const secret = getAdminSecret();
  if (!secret) throw new Error("Admin authentication is not configured");
  const payload = {
    u: username,
    exp: Date.now() + SESSION_MAX_AGE * 1000,
  };
  const payloadStr = JSON.stringify(payload);
  const payloadB64 = Buffer.from(payloadStr).toString("base64url");
  const sig = createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string): boolean {
  try {
    const secret = getAdminSecret();
    if (!secret) return false;
    const [payloadB64, sig] = token.split(".");
    if (!payloadB64 || !sig) return false;

    const expectedSig = createHmac("sha256", secret)
      .update(payloadB64)
      .digest("base64url");

    if (expectedSig.length !== sig.length) return false;
    if (!timingSafeEqual(Buffer.from(expectedSig), Buffer.from(sig))) return false;

    const payload = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    );
    return payload.exp > Date.now() && !!payload.u;
  } catch {
    return false;
  }
}

export function getSessionCookieName(): string {
  return SESSION_COOKIE;
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: SESSION_MAX_AGE,
    path: "/",
  };
}
