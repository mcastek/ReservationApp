import type { Request, Response } from "express";
import {
    createOffer,
    deleteOffer,
    getOfferById,
    listOffers,
    updateOffer,
} from "../services/offer.service.js";
import { offerParamsSchema } from "../schemas/offer.schemas.js";

export async function getAllOffers(_req: Request, res: Response) {
    res.status(200).json(await listOffers());
}

export async function getOffer(req: Request, res: Response) {
    const { id } = offerParamsSchema.parse(req.params);
    res.status(200).json(await getOfferById(id));
}

export async function postOffer(req: Request, res: Response) {
    res.status(201).json(await createOffer(req.body));
}

export async function patchOffer(req: Request, res: Response) {
    const { id } = offerParamsSchema.parse(req.params);
    res.status(200).json(await updateOffer(id, req.body));
}

export async function removeOffer(req: Request, res: Response) {
    const { id } = offerParamsSchema.parse(req.params);
    await deleteOffer(id);
    res.status(204).end();
}
