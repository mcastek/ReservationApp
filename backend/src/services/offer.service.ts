import type { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../db/prisma.js";
import { AppError } from "../errors/AppError.js";
import type {
    CreateOffer,
    PatchOffer,
    UpdateOffer,
} from "../schemas/offer.schemas.js";

export async function listOffers() {
    return prisma.offer.findMany();
}

export async function getOfferById(id: string) {
    const offer = await prisma.offer.findUnique({ where: { id } });
    if (!offer) {
        throw new AppError("Offer not found", 404);
    }
    return offer;
}

export async function createOffer(data: CreateOffer) {
    return prisma.offer.create({ data });
}

export async function updateOffer(id: string, data: UpdateOffer | PatchOffer) {
    await getOfferById(id);
    const update: Prisma.OfferUpdateInput = {};
    if (data.title !== undefined) update.title = data.title;
    if (data.description !== undefined) update.description = data.description;
    if (data.price !== undefined) update.price = data.price;
    return prisma.offer.update({ where: { id }, data: update });
}

export async function deleteOffer(id: string) {
    await getOfferById(id);
    await prisma.offer.delete({ where: { id } });
}
