import type { Request, Response } from "express";
import { loginUser, registerUser } from "../services/auth.service.js";

export async function register(req: Request, res: Response) {
    res.status(201).json(await registerUser(req.body));
}

export async function login(req: Request, res: Response) {
    res.status(200).json(await loginUser(req.body.email, req.body.password));
}
