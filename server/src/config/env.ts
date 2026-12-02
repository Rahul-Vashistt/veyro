import "dotenv/config";

type SameSite = "lax" | "strict" | "none";

function required(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is missing`);
  }

  return value;
}

function parseSameSite(value: string | undefined): SameSite {
  if (value === "strict" || value === "none") return value;

  return "lax";
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

const nodeEnv = process.env.NODE_ENV ?? "development";
const isProduction = nodeEnv === "production";

const frontendUrls = required("FRONTEND_URL")
  .split(",")
  .map((url) => url.trim().replace(/\/$/, ""))
  .filter(Boolean);

const jwtSecret = required("JWT_SECRET");

if (isProduction && jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters in production");
}

const sameSite = parseSameSite(process.env.COOKIE_SAME_SITE);

if (sameSite === "none" && !isProduction) {
  throw new Error("COOKIE_SAME_SITE=none requires NODE_ENV=production");
}

export const env = {
  nodeEnv,
  isProduction,
  port: parsePositiveInt(process.env.PORT, 5001),
  mongoUri: required("MONGO_URI"),
  jwtSecret,
  frontendUrls,
  clientUrl: frontendUrls[0] ?? "http://localhost:5173",
  accessTokenTtlSeconds: parsePositiveInt(
    process.env.ACCESS_TOKEN_TTL_MINUTES,
    15,
  ) * 60,
  refreshTokenTtlDays: parsePositiveInt(process.env.REFRESH_TOKEN_TTL_DAYS, 7),
  cookieSameSite: sameSite,
  cookieDomain: process.env.COOKIE_DOMAIN || undefined,
  resendApiKey: process.env.RESEND_API_KEY || undefined,
  emailFrom: process.env.EMAIL_FROM ?? "Veyro <onboarding@resend.dev>",
} as const;
