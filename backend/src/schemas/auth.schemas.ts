import { z } from "zod";

export const loginSchema = z.object({
    email: z.email(),
    password: z
        .string()
        .min(1)
        .refine((value) => Buffer.byteLength(value, "utf8") <= 72, {
            message: "Password must not exceed 72 UTF-8 bytes",
        }),
});

export type Login = z.infer<typeof loginSchema>;
