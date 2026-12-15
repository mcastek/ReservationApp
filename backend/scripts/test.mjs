import { spawnSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const backendDirectory = fileURLToPath(new URL("../", import.meta.url));
const databaseFile = `.test-${process.pid}.db`;
const databaseUrl = `file:./${databaseFile}`;
const environment = {
    ...process.env,
    DATABASE_URL: databaseUrl,
    JWT_SECRET: "test-only-secret-key-at-least-32-characters-long",
    NODE_ENV: "test",
};
const prismaCli = path.join(
    backendDirectory,
    "node_modules",
    "prisma",
    "build",
    "index.js",
);

function runNode(args) {
    const result = spawnSync(process.execPath, args, {
        cwd: backendDirectory,
        env: environment,
        stdio: "inherit",
    });
    if (result.error) throw result.error;
    if (result.status !== 0) {
        throw new Error(`Command failed with exit code ${result.status}`);
    }
}

try {
    runNode([prismaCli, "db", "push"]);
    runNode([
        "--import",
        "tsx",
        "--test",
        "src/tests/api.integration.test.ts",
    ]);
} finally {
    for (const suffix of ["", "-journal", "-shm", "-wal"]) {
        const file = path.join(backendDirectory, `${databaseFile}${suffix}`);
        if (existsSync(file)) rmSync(file);
    }
}
