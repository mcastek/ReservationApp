import type { Request, RequestHandler } from "express";
import type { z } from "zod";

type BodySchema = z.ZodType;
type BodySchemaResolver = (req: Request) => BodySchema;

// a function that verifies the validity of the schemas assigned to specific incoming data from the body
export function validateBody(
    schema: BodySchema | BodySchemaResolver,
): RequestHandler {
    return (req, res, next) => {
        const selectedSchema =
            typeof schema === "function" ? schema(req) : schema;
        const result = selectedSchema.safeParse(req.body);

        if (!result.success) {
            res.status(400).json({
                message: "Invalid input",
                errors: result.error.issues,
            });
            return;
        }

        req.body = result.data;
        next();
    };
}
