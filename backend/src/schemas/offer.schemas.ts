import { z } from "zod";

const offerBaseSchema = z.object({
    id: z.uuid(),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    price: z.coerce.number().finite().positive(),
});

export const offerSchema = offerBaseSchema;
export const createOfferSchema = offerBaseSchema.omit({ id: true }).strict();
export const updateOfferSchema = offerBaseSchema.omit({ id: true }).strict();
export const patchOfferSchema = updateOfferSchema
    .partial()
    .strict()
    .refine((value) => Object.keys(value).length > 0, {
        message: "At least one field must be provided",
    });

export const offerParamsSchema = z.object({ id: z.uuid() });
export const offerListSchema = z.array(offerSchema);

export type Offer = z.infer<typeof offerSchema>;
export type CreateOffer = z.infer<typeof createOfferSchema>;
export type UpdateOffer = z.infer<typeof updateOfferSchema>;
export type PatchOffer = z.infer<typeof patchOfferSchema>;
export type OfferParams = z.infer<typeof offerParamsSchema>;