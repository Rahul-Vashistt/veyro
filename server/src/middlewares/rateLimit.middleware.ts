import rateLimit from "express-rate-limit";

function limiter(windowMinutes: number, max: number, message: string) {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit: max,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message },
  });
}

export const apiLimiter = limiter(
  15,
  600,
  "Too many requests. Please slow down",
);

export const authLimiter = limiter(
  15,
  30,
  "Too many attempts. Please try again in a few minutes",
);

export const emailLimiter = limiter(
  60,
  8,
  "Too many email requests. Please try again later",
);
