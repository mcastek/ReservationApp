import bcrypt from "bcryptjs";
import { AppError } from "../errors/AppError.js";
import type { CreateUser } from "../schemas/user.schemas.js";
import { prisma } from "../db/prisma.js";
import { createAccessToken } from "../middleware/auth.js";
import { publicUserSelect } from "./user.service.js";

export async function registerUser(input: CreateUser) {
    const existing = await prisma.user.findUnique({
        where: { email: input.email },
        select: { id: true },
    });
    if (existing) {
        throw new AppError("Email is already registered", 409);
    }

    const user = await prisma.user.create({
        data: {
            firstName: input.firstName,
            lastName: input.lastName,
            email: input.email,
            password: await bcrypt.hash(input.password, 12),
        },
        select: publicUserSelect,
    });

    return { user, accessToken: await createAccessToken(user.id) };
}

export async function loginUser(email: string, password: string) {
    const user = await prisma.user.findUnique({
        where: { email },
    });
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new AppError("Invalid email or password", 401);
    }

    const { password: _password, ...publicUser } = user;
    return {
        user: publicUser,
        accessToken: await createAccessToken(user.id),
    };
}
