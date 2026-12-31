import { Router } from "express";

import authRouter from "./auth.routes";
import { requireGatewaySecret } from "shared";

const API = "/api/v1";

const router = Router();

router.use(`${API}/auth`, requireGatewaySecret, authRouter);

export default router;
