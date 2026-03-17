import { Request, Response, NextFunction } from "express";
import crypto from "crypto";

export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const startTime = Date.now();

  // Reuse incoming request-id if present (gateway / proxy support)
  const requestId =
    (req.headers["x-request-id"] as string) ??
    crypto.randomUUID();

  (req as any).requestId = requestId;
  res.setHeader("x-request-id", requestId);

  res.on("finish", () => {
    const durationMs = Date.now() - startTime;
    const user = (req as any).user;

    let level: "info" | "warn" | "error" = "info";
    if (res.statusCode >= 500) level = "error";
    else if (res.statusCode >= 400) level = "warn";

    const logPayload: Record<string, unknown> = {
      level,
      ts: new Date().toISOString(),
      requestId,
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    };

    if (Object.keys(req.query || {}).length > 0) {
      logPayload.query = req.query;
    }

    if (req.body && typeof req.body === "object") {
      logPayload.bodyKeys = Object.keys(req.body);
    }

    if (user?.id) {
      logPayload.userId = user.id;
      logPayload.role = user.role;
    }

    if (process.env.NODE_ENV === "production") {
      console.log(JSON.stringify(logPayload));
    } else {
      const userInfo = user
        ? ` user=${user.role}(${user.id})`
        : "";

      console.log(
        `[${level.toUpperCase()}] [${logPayload.ts}] [${requestId}] ${req.method} ${req.originalUrl} ` +
          `${res.statusCode} ${durationMs}ms${userInfo}`
      );
    }
  });

  next();
}
