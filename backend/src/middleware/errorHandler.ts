import type { NextFunction, Request, Response } from "express";
import { Prisma } from "../../generated/prisma/client.js";
import { ZodError } from "zod";
import { AppError } from "../errors/AppError.js";

export function errorHandler(
    error: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction,
) {
    if (
        typeof error === "object" &&
        error !== null &&
        "type" in error &&
        error.type === "entity.parse.failed"
    ) {
        res.status(400).json({ message: "Invalid JSON body" });
        return;
    }

    // outputting an error message using the AppError class, which stores information regarding the code
    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            message: error.message,
            ...(error.details === undefined ? {} : { errors: error.details }),
        });
        return;
    }

    if (error instanceof ZodError) {
        res.status(400).json({
            message: "Invalid input",
            errors: error.issues,
        });
        return;
    }

    if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        typeof error === "object" &&
        error !== null &&
        "code" in error
    ) {
        const code = error.code;

        // detecting an item that already exists in the database
        if (code === "P2002") {
            res.status(409).json({
                message: "A record with this value already exists",
            });
            return;
        }
        if (code === "P2025") {
            res.status(404).json({ message: "Record not found" });
            return;
        }

        // detecting the absence of an available foreign key
        if (code === "P2003") {
            res.status(400).json({
                message: "Referenced record does not exist",
            });
            return;
        }
    }

    console.error("Unhandled request error:", error);
    res.status(500).json({ message: "Unexpected error" });
}
