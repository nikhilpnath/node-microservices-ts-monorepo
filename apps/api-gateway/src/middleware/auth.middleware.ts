import type { Request, Response, NextFunction } from "express";
import { AppError, verifyJwtToken } from "shared";
import { getAllowedRoles, isPublicRoute } from "../config/rbac";

const IDENTITY_HEADERS = [
  "x-user-id",
  "x-user-role",
  "x-gateway-secret",
] as const;

function stripIdentityHeaders(req: Request) {
  for (const header of IDENTITY_HEADERS) {
    delete req.headers[header];
  }
}

function attachGatewaySecret(req: Request) {
  const gatewaySecret = process.env.GATEWAY_SECRET;

  if (!gatewaySecret) {
    throw new AppError(500, "GATEWAY_SECRET is not configured");
  }

  req.headers["x-gateway-secret"] = gatewaySecret;
}

function getNormalizedPath(req: Request) {
  const combined = `${req.baseUrl}${req.path}`;

  if (combined.length > 1 && combined.endsWith("/")) {
    return combined.slice(0, -1);
  }

  return combined || "/";
}

function attachHeaders(req: Request, userId: string, role: string) {
  req.headers["x-user-id"] = userId;
  req.headers["x-user-role"] = role;
}

//main middleware
//run on every /auth request before the proxy forwad to auth server

export function gatewayAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    stripIdentityHeaders(req);
    attachGatewaySecret(req);

    const path = getNormalizedPath(req);

    // if the path is public(login or resister) we are passing to next

    if (isPublicRoute(req.method, path)) return next();

    const authHeader = req.header("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError(401, "Missing or invalid auth token");
    }

    const token = authHeader.slice("Bearer ".length).trim();

    const payload = verifyJwtToken(token);

    const allowedRoles = getAllowedRoles(req.method, path);

    if (!allowedRoles) throw new AppError(404, "Route not found");

    //without access - forbidden
    if (!allowedRoles.includes(payload.role)) {
      throw new AppError(403, "You dont have access to this route");
    }

    attachHeaders(req, payload.userId, payload.role);

    next();
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    return next(new AppError(401, "Invalid or expired token"));
  }
}
