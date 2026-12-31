import express from "express";
import { config } from "dotenv";
import { resolve } from "node:path";

import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { createProxyMiddleware } from "http-proxy-middleware";

import { errorHandler, httpLogger, logger, notFoundHandler, successResponse } from "shared";
import { gatewayAuth } from "./middleware/auth.middleware";

//root and current folder env configuration
config({ path: resolve(process.cwd(), ".env") });
config({ path: resolve(process.cwd(), "../../.env") });

const PORT = Number(process.env.PORT) || 3000;
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || "http://localhost:3001";

const app = express();

app
  .use(helmet())
  .use(cors())
  .use(
    rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
      standardHeaders: "draft-8",
      legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
    }),
  )
  .use(httpLogger);

app.get("/health", (_req, res) => {
  successResponse(res, { service: "api-gateway" });
});


//proxy for the auth service - Forwarding the requests

const API = "/api/v1";

app.use(
  `${API}/auth`,
  gatewayAuth,
  createProxyMiddleware({
    target: AUTH_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `${API}/auth${path}`,
  }),
);

app.use(notFoundHandler);

app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`api-gateway is running on port ${PORT}`);
});
