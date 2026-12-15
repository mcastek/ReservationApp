import { Router } from "express";
import {
    getAllUsers,
    getUser,
    patchUser,
    removeUser,
} from "../controllers/user.controllers.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validateBody.js";
import { patchUserSchema } from "../schemas/user.schemas.js";

const userRouter = Router();

userRouter.use(requireAuth);
userRouter.get("/", requireAdmin, getAllUsers);
userRouter.get("/:id", getUser);
userRouter.patch("/:id", validateBody(patchUserSchema), patchUser);
userRouter.delete("/:id", requireAdmin, removeUser);

export default userRouter;
