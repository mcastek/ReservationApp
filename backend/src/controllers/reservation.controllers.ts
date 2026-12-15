import type { Request, Response } from "express";
import { authenticatedUser } from "../middleware/auth.js";
import {
    reservationParamsSchema,
} from "../schemas/reservation.schemas.js";
import {
    createReservation,
    deleteReservation,
    getReservationById,
    listReservations,
    updateReservation,
} from "../services/reservation.service.js";

export async function getAllReservations(req: Request, res: Response) {
    const auth = authenticatedUser(req);
    res.status(200).json(await listReservations(auth.id, auth.role));
}

export async function getReservation(req: Request, res: Response) {
    const { id } = reservationParamsSchema.parse(req.params);
    const auth = authenticatedUser(req);
    res.status(200).json(await getReservationById(id, auth.id, auth.role));
}

export async function postReservation(req: Request, res: Response) {
    const auth = authenticatedUser(req);
    res.status(201).json(await createReservation(auth.id, req.body));
}

export async function patchReservation(req: Request, res: Response) {
    const { id } = reservationParamsSchema.parse(req.params);
    const auth = authenticatedUser(req);
    res.status(200).json(
        await updateReservation(id, auth.id, auth.role, req.body),
    );
}

export async function removeReservation(req: Request, res: Response) {
    const { id } = reservationParamsSchema.parse(req.params);
    const auth = authenticatedUser(req);
    await deleteReservation(id, auth.id, auth.role);
    res.status(204).end();
}
