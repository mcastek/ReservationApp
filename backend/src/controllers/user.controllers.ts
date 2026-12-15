import type { Request, Response } from "express";
import { AppError } from "../errors/AppError.js";
import { authenticatedUser } from "../middleware/auth.js";
import { userParamsSchema } from "../schemas/user.schemas.js";
import {
    deleteUser,
    getUserById,
    listUsers,
    updateUser,
} from "../services/user.service.js";

export async function getAllUsers(_req: Request, res: Response) {
    res.status(200).json(await listUsers());
}

export async function getUser(req: Request, res: Response) {
    const { id } = userParamsSchema.parse(req.params);
    const auth = authenticatedUser(req);
    if (auth.role !== "ADMIN" && auth.id !== id) {
        throw new AppError("You cannot access this user", 403);
    }
    res.status(200).json(await getUserById(id));
}

export async function patchUser(req: Request, res: Response) {
    const { id } = userParamsSchema.parse(req.params);
    const auth = authenticatedUser(req);
    if (auth.role !== "ADMIN" && auth.id !== id) {
        throw new AppError("You cannot update this user", 403);
    }
    res.status(200).json(await updateUser(id, req.body));
}

export async function removeUser(req: Request, res: Response) {
    const { id } = userParamsSchema.parse(req.params);
    await deleteUser(id);
    res.status(204).end();
}
