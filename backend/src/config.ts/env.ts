import dotenv from "dotenv";
import z from "zod";

dotenv.config({
    path: process.env.NODE_ENV === "test" ? ".env.test" : ".env",
});

const envSchema = z.object({
    PORT: z.coerce.number().int().default(3001),
    NODE_ENV: z.enum(["development", "test", "production"]),
    DATABASE_URL: z.string().default("file:./dev.db"),
    JWT_SECRET: z.string().min(32),
});

export const env = envSchema.parse(process.env);
