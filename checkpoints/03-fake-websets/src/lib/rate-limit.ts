import type { Request, Response, NextFunction } from "express";

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

export function createRateLimiter(args: { windowMs: number; max: number }) {
  return (request: Request, response: Response, next: NextFunction) => {
    const key = request.ip || "local";
    const now = Date.now();
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt < now) {
      buckets.set(key, { count: 1, resetAt: now + args.windowMs });
      next();
      return;
    }

    bucket.count += 1;
    if (bucket.count > args.max) {
      response.status(429).json({ error: "Too many runs. Wait a moment and try again." });
      return;
    }

    next();
  };
}
