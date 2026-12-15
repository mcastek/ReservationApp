import { Router } from "express";
import { login, register } from "../controllers/auth.controllers.js";
import { loginSchema } from "../schemas/auth.schemas.js";
import { createUserSchema } from "../schemas/user.schemas.js";
import { validateBody } from "../middleware/validateBody.js";

const authRouter = Router();

authRouter.post("/register", validateBody(createUserSchema), register);
authRouter.post("/login", validateBody(loginSchema), login);

export default authRouter;
