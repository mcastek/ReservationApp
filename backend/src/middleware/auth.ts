import { errors as joseErrors, jwtVerify, SignJWT } from "jose";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config.ts/env.js";
import { prisma } from "../db/prisma.js";
import { AppError } from "../errors/AppError.js";

const jwtKey = new TextEncoder().encode(env.JWT_SECRET);

export async function createAccessToken(userId: string): Promise<string> {
    return new SignJWT({})
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(userId)
        .setIssuedAt()
        .setExpirationTime("1h")
        .sign(jwtKey);
}

export async function requireAuth(
    req: Request,
    _res: Response,
    next: NextFunction,
) {
    const authorization = req.header("authorization");
    const [scheme, token, ...extra] = authorization?.split(" ") ?? [];

    if (scheme !== "Bearer" || !token || extra.length > 0) {
        return next(new AppError("Authentication required", 401));
    }

    let subject: string;
    try {
        const { payload } = await jwtVerify(token, jwtKey, {
            algorithms: ["HS256"],
        });
        if (typeof payload.sub !== "string") {
            return next(new AppError("Invalid access token", 401));
        }
        subject = payload.sub;
    } catch (error) {
        if (error instanceof joseErrors.JOSEError) {
            return next(new AppError("Invalid or expired access token", 401));
        }
        return next(error);
    }

    const user = await prisma.user.findUnique({
        where: { id: subject },
        select: { id: true, role: true },
    });
    if (!user) {
        return next(new AppError("Invalid access token", 401));
    }

    req.auth = user;
    return next();
}

export function requireAdmin(
    req: Request,
    _res: Response,
    next: NextFunction,
) {
    if (req.auth?.role !== "ADMIN") {
        return next(new AppError("Administrator access required", 403));
    }
    return next();
}

export function authenticatedUser(req: Request) {
    if (!req.auth) {
        throw new AppError("Authentication required", 401);
    }
    return req.auth;
}
