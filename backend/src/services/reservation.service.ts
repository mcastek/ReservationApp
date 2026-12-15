import type { Prisma } from "../../generated/prisma/client.js";
import type { Role } from "../../generated/prisma/enums.js";
import { prisma } from "../db/prisma.js";
import { AppError } from "../errors/AppError.js";
import type {
    CreateReservation,
    PatchReservation,
} from "../schemas/reservation.schemas.js";

export async function listReservations(userId: string, role: Role) {
    // The admin has access to all reservations
    return prisma.reservation.findMany({
        where: role === "ADMIN" ? {} : { userId },
    });
}

export async function getReservationById(
    id: string,
    userId: string,
    role: Role,
) {
    const reservation = await prisma.reservation.findUnique({ where: { id } });
    if (!reservation) {
        throw new AppError("Reservation not found", 404);
    }
    if (role !== "ADMIN" && reservation.userId !== userId) {
        throw new AppError("You cannot access this reservation", 403);
    }
    return reservation;
}

export async function createReservation(
    userId: string,
    data: CreateReservation,
) {

    // Checking whether an offer exists in order to assign it to a reservation
    if (data.offerId) {
        const offer = await prisma.offer.findUnique({
            where: { id: data.offerId },
            select: { id: true },
        });
        if (!offer) {
            throw new AppError("Offer not found", 404);
        }
    }

    return prisma.reservation.create({
        data: {
            dateFrom: data.dateFrom,
            dateTo: data.dateTo,
            offerId: data.offerId ?? null,
            userId,
        },
    });
}

export async function updateReservation(
    id: string,
    userId: string,
    role: Role,
    data: PatchReservation,
) {
    const current = await getReservationById(id, userId, role);

    if (role !== "ADMIN") {
        if (current.status !== "ACTIVE") {
            throw new AppError("Only active reservations can be changed", 409);
        }
        if (data.userId !== undefined || data.offerId !== undefined) {
            throw new AppError("Reservation fields cannot be changed", 403);
        }
        if (data.status !== undefined && data.status !== "CANCELED") {
            throw new AppError("Owners may only cancel a reservation", 403);
        }
        const dateFrom = data.dateFrom ?? current.dateFrom;
        const dateTo = data.dateTo ?? current.dateTo;
        if (dateFrom > dateTo) {
            throw new AppError("dateFrom cannot be later than dateTo", 400);
        }

        // We are creating a new array, with types assigned by the Prisma TypeScript compiler.
        const patch: Prisma.ReservationUncheckedUpdateManyInput = {};
        if (data.dateFrom !== undefined) patch.dateFrom = data.dateFrom;
        if (data.dateTo !== undefined) patch.dateTo = data.dateTo;
        if (data.status !== undefined) patch.status = data.status;

        const result = await prisma.reservation.updateMany({
            where: { id, userId, status: "ACTIVE" },
            data: patch,
        });
        if (result.count !== 1) {
            throw new AppError("Reservation is no longer active", 409);
        }
        return prisma.reservation.findUniqueOrThrow({ where: { id } });
    }

    const dateFrom = data.dateFrom ?? current.dateFrom;
    const dateTo = data.dateTo ?? current.dateTo;
    if (dateFrom > dateTo) {
        throw new AppError("dateFrom cannot be later than dateTo", 400);
    }
    if (data.userId) {
        const user = await prisma.user.findUnique({
            where: { id: data.userId },
            select: { id: true },
        });
        if (!user) {
            throw new AppError("User not found", 404);
        }
    }
    if (data.offerId) {
        const offer = await prisma.offer.findUnique({
            where: { id: data.offerId },
            select: { id: true },
        });
        if (!offer) {
            throw new AppError("Offer not found", 404);
        }
    }

    const update: Prisma.ReservationUncheckedUpdateInput = {};
    if (data.dateFrom !== undefined) update.dateFrom = data.dateFrom;
    if (data.dateTo !== undefined) update.dateTo = data.dateTo;
    if (data.status !== undefined) update.status = data.status;
    if (data.userId !== undefined) update.userId = data.userId;
    if (data.offerId !== undefined) update.offerId = data.offerId;
    return prisma.reservation.update({ where: { id }, data: update });
}

export async function deleteReservation(
    id: string,
    userId: string,
    role: Role,
) {
    if (role === "ADMIN") {
        await getReservationById(id, userId, role);
        await prisma.reservation.delete({ where: { id } });
        return;
    }

    const result = await prisma.reservation.deleteMany({
        where: { id, userId },
    });
    if (result.count !== 1) {
        await getReservationById(id, userId, role);
        throw new AppError("Reservation could not be deleted", 409);
    }
}
