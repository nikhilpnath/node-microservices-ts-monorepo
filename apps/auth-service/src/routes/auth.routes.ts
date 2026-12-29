import { Router } from "express";

import * as authcontroller from "../controllers/auth.controller";

import { validateBody } from "shared";
import { registerSchema, loginSchema } from "../schemas/auth.schema";


const router = Router();

router.post("/register", validateBody(registerSchema), authcontroller.register);
router.post("/login", validateBody(loginSchema), authcontroller.login);

router.get("/me", authcontroller.getUser);

export default router;
