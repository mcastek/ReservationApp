import assert from "node:assert/strict";
import { after, test } from "node:test";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import type { AddressInfo } from "node:net";
import app from "../app.js";
import { env } from "../config.ts/env.js";
import { prisma } from "../db/prisma.js";
import { createAccessToken } from "../middleware/auth.js";

const server = app.listen(0);
const address = await new Promise<AddressInfo>((resolve, reject) => {
    server.once("listening", () => {
        const currentAddress = server.address();
        if (!currentAddress || typeof currentAddress === "string") {
            reject(new Error("Server did not bind to a TCP address"));
            return;
        }
        resolve(currentAddress);
    });
    server.once("error", reject);
});
const baseUrl = `http://127.0.0.1:${address.port}`;

after(async () => {
    await new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
    });
    await prisma.$disconnect();
});

async function request(
    pathname: string,
    options: RequestInit = {},
    token?: string,
) {
    return fetch(`${baseUrl}${pathname}`, {
        ...options,
        headers: {
            ...(options.body ? { "content-type": "application/json" } : {}),
            ...(token ? { authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });
}

test("API routes enforce owner/admin rules and token-derived reservation ownership", async () => {
    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const ownerEmail = `owner-${suffix}@example.test`;
    const otherEmail = `other-${suffix}@example.test`;
    const adminEmail = `admin-${suffix}@example.test`;
    const password = "correct-horse-battery";

    const roleInjection = await request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
            firstName: "Injected",
            lastName: "Admin",
            email: `injected-${suffix}@example.test`,
            password,
            role: "ADMIN",
        }),
    });
    assert.equal(roleInjection.status, 400);
    const roleInjectionBody = (await roleInjection.json()) as {
        message: string;
        errors: unknown[];
    };
    assert.equal(roleInjectionBody.message, "Invalid input");
    assert.ok(roleInjectionBody.errors.length > 0);

    const malformedJson = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: '{"email":',
    });
    assert.equal(malformedJson.status, 400);
    assert.equal(
        ((await malformedJson.json()) as { message: string }).message,
        "Invalid JSON body",
    );

    const registered = await request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
            firstName: "Owner",
            lastName: "One",
            email: ownerEmail,
            password,
        }),
    });
    assert.equal(registered.status, 201);
    const registeredBody = (await registered.json()) as {
        user: { id: string; role: string; password?: string };
        accessToken: string;
    };
    assert.equal(registeredBody.user.role, "USER");
    assert.equal("password" in registeredBody.user, false);

    const login = await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: ownerEmail, password }),
    });
    assert.equal(login.status, 200);
    const loginBody = (await login.json()) as { accessToken: string };
    const ownerToken = loginBody.accessToken;
    const ownerId = registeredBody.user.id;
    assert.equal(
        (await request("/api/reservations", {}, "not.a.valid.jwt")).status,
        401,
    );
    const forgedAdminToken = await new SignJWT({ role: "ADMIN" })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(ownerId)
        .setExpirationTime("1h")
        .sign(new TextEncoder().encode(env.JWT_SECRET));
    assert.equal(
        (await request("/api/users", {}, forgedAdminToken)).status,
        403,
    );

    const otherRegister = await request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
            firstName: "Other",
            lastName: "User",
            email: otherEmail,
            password,
        }),
    });
    assert.equal(otherRegister.status, 201);
    const otherBody = (await otherRegister.json()) as {
        user: { id: string };
        accessToken: string;
    };

    const admin = await prisma.user.create({
        data: {
            firstName: "Admin",
            lastName: "User",
            email: adminEmail,
            password: await bcrypt.hash(password, 12),
            role: "ADMIN",
        },
    });
    const adminToken = await createAccessToken(admin.id);

    assert.equal((await request("/api/offers")).status, 200);
    assert.equal((await request("/api/reservations")).status, 401);
    assert.equal(
        (
            await request("/api/offers", {
                method: "POST",
                body: JSON.stringify({
                    title: "Suite",
                    description: "Test suite",
                    price: 99,
                }),
            }, ownerToken)
        ).status,
        403,
    );

    const offerResponse = await request(
        "/api/offers",
        {
            method: "POST",
            body: JSON.stringify({
                title: "Suite",
                description: "Test suite",
                price: 99,
            }),
        },
        adminToken,
    );
    assert.equal(offerResponse.status, 201);
    const offer = (await offerResponse.json()) as { id: string };
    assert.equal((await request(`/api/offers/${offer.id}`)).status, 200);
    assert.equal(
        (
            await request(
                `/api/offers/${offer.id}`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ title: "Not allowed" }),
                },
                ownerToken,
            )
        ).status,
        403,
    );
    assert.equal(
        (
            await request(
                `/api/offers/${offer.id}`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ title: "Updated suite" }),
                },
                adminToken,
            )
        ).status,
        200,
    );

    const forgedReservation = await request(
        "/api/reservations",
        {
            method: "POST",
            body: JSON.stringify({
                dateFrom: "2030-01-01",
                dateTo: "2030-01-02",
                userId: admin.id,
                offerId: offer.id,
            }),
        },
        ownerToken,
    );
    assert.equal(forgedReservation.status, 400);

    for (const invalidDate of [null, false, 0]) {
        const invalidDateResponse = await request(
            "/api/reservations",
            {
                method: "POST",
                body: JSON.stringify({
                    dateFrom: invalidDate,
                    dateTo: "2030-01-02",
                    offerId: offer.id,
                }),
            },
            ownerToken,
        );
        assert.equal(invalidDateResponse.status, 400);
    }

    const ownerReservationResponse = await request(
        "/api/reservations",
        {
            method: "POST",
            body: JSON.stringify({
                dateFrom: "2030-01-01",
                dateTo: "2030-01-02",
                offerId: offer.id,
            }),
        },
        ownerToken,
    );
    assert.equal(ownerReservationResponse.status, 201);
    const ownerReservation = (await ownerReservationResponse.json()) as {
        id: string;
        userId: string;
    };
    assert.equal(ownerReservation.userId, ownerId);

    const otherReservation = await prisma.reservation.create({
        data: {
            dateFrom: new Date("2030-02-01"),
            dateTo: new Date("2030-02-02"),
            userId: otherBody.user.id,
            offerId: offer.id,
        },
    });

    const ownerList = await request("/api/reservations", {}, ownerToken);
    assert.equal(ownerList.status, 200);
    assert.equal(((await ownerList.json()) as unknown[]).length, 1);
    const adminList = await request("/api/reservations", {}, adminToken);
    assert.equal(((await adminList.json()) as unknown[]).length, 2);
    assert.equal(
        (
            await request(
                `/api/reservations/${otherReservation.id}`,
                {},
                ownerToken,
            )
        ).status,
        403,
    );

    const ownerPatch = await request(
        `/api/reservations/${ownerReservation.id}`,
        {
            method: "PATCH",
            body: JSON.stringify({ dateTo: "2030-01-03" }),
        },
        ownerToken,
    );
    assert.equal(ownerPatch.status, 200);
    assert.equal(
        (
            await request(
                `/api/reservations/${ownerReservation.id}`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ status: "COMPLETED" }),
                },
                ownerToken,
            )
        ).status,
        400,
    );
    assert.equal(
        (
            await request(
                `/api/reservations/${otherReservation.id}`,
                { method: "DELETE" },
                ownerToken,
            )
        ).status,
        403,
    );

    const cancellation = await request(
        `/api/reservations/${ownerReservation.id}`,
        {
            method: "PATCH",
            body: JSON.stringify({ status: "CANCELED" }),
        },
        ownerToken,
    );
    assert.equal(cancellation.status, 200);
    assert.equal(
        (
            await request(
                `/api/reservations/${ownerReservation.id}`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ dateTo: "2030-01-04" }),
                },
                ownerToken,
            )
        ).status,
        409,
    );

    const adminPatch = await request(
        `/api/reservations/${ownerReservation.id}`,
        {
            method: "PATCH",
            body: JSON.stringify({
                status: "COMPLETED",
                userId: otherBody.user.id,
            }),
        },
        adminToken,
    );
    assert.equal(adminPatch.status, 200);
    const updated = (await adminPatch.json()) as {
        status: string;
        userId: string;
    };
    assert.equal(updated.status, "COMPLETED");
    assert.equal(updated.userId, otherBody.user.id);

    const ownDeletableReservation = await request(
        "/api/reservations",
        {
            method: "POST",
            body: JSON.stringify({
                dateFrom: "2030-03-01",
                dateTo: "2030-03-02",
            }),
        },
        ownerToken,
    );
    assert.equal(ownDeletableReservation.status, 201);
    const deletable = (await ownDeletableReservation.json()) as { id: string };
    assert.equal(
        (
            await request(
                `/api/reservations/${deletable.id}`,
                { method: "DELETE" },
                ownerToken,
            )
        ).status,
        204,
    );
    assert.equal(
        (
            await request(
                `/api/reservations/${ownerReservation.id}`,
                { method: "DELETE" },
                adminToken,
            )
        ).status,
        204,
    );

    assert.equal((await request("/api/users", {}, ownerToken)).status, 403);
    assert.equal((await request("/api/users", {}, adminToken)).status, 200);
    assert.equal(
        (await request(`/api/users/${ownerId}`, {}, ownerToken)).status,
        200,
    );
    assert.equal(
        (
            await request(
                `/api/users/${otherBody.user.id}`,
                {},
                ownerToken,
            )
        ).status,
        403,
    );
    assert.equal(
        (
            await request(
                `/api/users/${ownerId}`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ firstName: "Updated" }),
                },
                ownerToken,
            )
        ).status,
        200,
    );
    assert.equal(
        (
            await request(
                `/api/users/${ownerId}`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ role: "ADMIN" }),
                },
                ownerToken,
            )
        ).status,
        400,
    );
    assert.equal(
        (
            await request(
                `/api/users/${otherBody.user.id}`,
                { method: "DELETE" },
                ownerToken,
            )
        ).status,
        403,
    );
    assert.equal(
        (
            await request(
                `/api/users/${otherBody.user.id}`,
                { method: "DELETE" },
                adminToken,
            )
        ).status,
        204,
    );
    assert.equal(
        (
            await request(
                `/api/offers/${offer.id}`,
                { method: "DELETE" },
                ownerToken,
            )
        ).status,
        403,
    );
    assert.equal(
        (
            await request(
                `/api/offers/${offer.id}`,
                { method: "DELETE" },
                adminToken,
            )
        ).status,
        204,
    );

    await prisma.user.update({
        where: { id: admin.id },
        data: { role: "USER" },
    });
    assert.equal((await request("/api/users", {}, adminToken)).status, 403);
});
