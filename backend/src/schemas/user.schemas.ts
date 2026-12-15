import { z } from "zod";

export const userRoleSchema = z.enum(["USER", "ADMIN"]);

const userBaseSchema = z.object({
    id: z.uuid(),
    firstName: z.string().trim().min(1),
    lastName: z.string().trim().min(1),
    role: userRoleSchema,
    email: z.email(),
});

export const userSchema = userBaseSchema;

export const createUserSchema = userBaseSchema
    .omit({ id: true, role: true })
    .extend({
        password: z
            .string()
            .min(8)
            .refine((value) => Buffer.byteLength(value, "utf8") <= 72, {
                message: "Password must not exceed 72 UTF-8 bytes",
            }),
    })
    .strict();

export const updateUserSchema = userBaseSchema.omit({
    id: true,
    role: true,
});

export const patchUserSchema = updateUserSchema
    .partial()
    .strict()
    .refine((value) => Object.keys(value).length > 0, {
        message: "At least one field must be provided",
    });

export const userParamsSchema = z.object({ id: z.uuid() });
export const userListSchema = z.array(userSchema);

export type User = z.infer<typeof userSchema>;
export type CreateUser = z.infer<typeof createUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;
export type PatchUser = z.infer<typeof patchUserSchema>;
export type UserParams = z.infer<typeof userParamsSchema>;