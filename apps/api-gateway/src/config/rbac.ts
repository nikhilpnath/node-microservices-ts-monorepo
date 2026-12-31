// Role-Based Access Control (RBAC)

import type { UserRole } from "shared";

export type RbacRule = {
  method: string;
  path: string;
  allowedRoles: UserRole[];
};

const API = "/api/v1";

// Routes accessible without JWT authentication
export const publicRoutes = [
  {
    method: "POST",
    path: `${API}/auth/register`,
  },
  {
    method: "POST",
    path: `${API}/auth/login`,
  },
] as const;

// Protected routes and the roles permitted to access them
export const rbacRules: RbacRule[] = [
  {
    method: "GET",
    path: `${API}/auth/me`,
    allowedRoles: ["USER", "ADMIN"],
  },
];

// Checks if an incoming request path matches a route pattern (supports :param wildcards)
// Example: matchRoutePattern("/api/v1/users/:id", "/api/v1/users/123") -> true

function matchRoutePattern(pattern: string, requestPath: string): boolean {
  if (pattern === requestPath) {
    return true;
  }

  const patternParts = pattern.split("/"); //["", "api", "v1", "users", ":id"] (5 parts)
  const actualParts = requestPath.split("/"); //["", "api", "v1", "users", "42"] (5 parts)

  if (patternParts.length !== actualParts.length) {
    return false;
  }

  // Allow dynamic route parameters (e.g. :id) to match any segment
  return patternParts.every(
    (part, index) => part.startsWith(":") || part === actualParts[index],
  );
}

export function isPublicRoute(method: string, path: string): boolean {
  const normalizedMethod = method.toUpperCase();
  return publicRoutes.some(
    (route) =>
      route.method === normalizedMethod && matchRoutePattern(route.path, path),
  );
}

export function getAllowedRoles(
  method: string,
  path: string,
): UserRole[] | null {
  
  const normalizedMethod = method.toUpperCase();

  const rule = rbacRules.find(
    (currentItem) =>
      currentItem.method === normalizedMethod &&
      matchRoutePattern(currentItem.path, path),
  );

  return rule?.allowedRoles ?? null;
}
