import type { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../db/prisma.js";
import { AppError } from "../errors/AppError.js";
import type { PatchUser, UpdateUser } from "../schemas/user.schemas.js";

export const publicUserSelect = {
    id: true,
    firstName: true,
    lastName: true,
    role: true,
    email: true,
} satisfies Prisma.UserSelect;

export async function listUsers() {
    return prisma.user.findMany({ select: publicUserSelect });
}

export async function getUserById(id: string) {
    const user = await prisma.user.findUnique({
        where: { id },
        select: publicUserSelect,
    });
    if (!user) {
        throw new AppError("User not found", 404);
    }
    return user;
}

export async function updateUser(id: string, data: UpdateUser | PatchUser) {
    await getUserById(id);
    const update: Prisma.UserUpdateInput = {};
    if (data.firstName !== undefined) update.firstName = data.firstName;
    if (data.lastName !== undefined) update.lastName = data.lastName;
    if (data.email !== undefined) update.email = data.email;
    return prisma.user.update({
        where: { id },
        data: update,
        select: publicUserSelect,
    });
}

export async function deleteUser(id: string) {
    await getUserById(id);
    await prisma.user.delete({ where: { id } });
}
