import express from "express";
import { config } from "dotenv";
import { resolve } from "node:path";

import {
  notFoundHandler,
  errorHandler,
  httpLogger,
  logger,
  successResponse,
} from "shared";


//root and current folder env configuration
config({ path: resolve(process.cwd(), ".env") });
config({ path: resolve(process.cwd(), "../../.env") });

const PORT = Number(process.env.TASK_PORT) || 3002;

const app = express();

app.use(httpLogger);
app.use(express.json());

app.get("/health", (_req, res) => {
  successResponse(res, { service: "task-service" });
});


app.use(notFoundHandler);

app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`task-service is running on port ${PORT}`);
});
