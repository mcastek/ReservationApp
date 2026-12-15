import { z } from "zod";

const statusSchema = z.enum([
    "ACTIVE",
    "DURING",
    "COMPLETED",
    "NOSHOW",
    "CANCELED",
]);

const dateInputSchema = z
    .union([z.iso.datetime({ offset: true }), z.iso.date()])
    .transform((value) => new Date(value));

const reservationBaseSchema = z.object({
    id: z.uuid(),
    dateFrom: z.coerce.date(),
    dateTo: z.coerce.date(),
    status: statusSchema,
    userId: z.uuid().nullable(),
    offerId: z.uuid().nullable(),
});

export const reservationSchema = reservationBaseSchema.refine(
    ({ dateFrom, dateTo }) => dateFrom <= dateTo,
    {
        message: "dateFrom cannot be later than dateTo",
        path: ["dateTo"],
    },
);

export const createReservationSchema = reservationBaseSchema
    .pick({ dateFrom: true, dateTo: true })
    .extend({
        dateFrom: dateInputSchema,
        dateTo: dateInputSchema,
    })
    .extend({
        offerId: z.uuid().nullable().optional(),
    })
    .strict()
    .refine(({ dateFrom, dateTo }) => dateFrom <= dateTo, {
        message: "dateFrom cannot be later than dateTo",
        path: ["dateTo"],
    });

export const updateReservationSchema = createReservationSchema
    .extend({ status: statusSchema })
    .refine(({ dateFrom, dateTo }) => dateFrom <= dateTo, {
        message: "dateFrom cannot be later than dateTo",
        path: ["dateTo"],
    });

export const patchReservationSchema = z
    .object({
        dateFrom: dateInputSchema.optional(),
        dateTo: dateInputSchema.optional(),
        status: statusSchema.optional(),
        userId: z.uuid().nullable().optional(),
        offerId: z.uuid().nullable().optional(),
    })
    .strict()
    .refine((value) => Object.keys(value).length > 0, {
        message: "At least one field must be provided",
    })
    .refine(
        ({ dateFrom, dateTo }) =>
            !dateFrom || !dateTo || dateFrom <= dateTo,
        {
            message: "dateFrom cannot be later than dateTo",
            path: ["dateTo"],
        },
    );

export const ownerPatchReservationSchema = z
    .object({
        dateFrom: dateInputSchema.optional(),
        dateTo: dateInputSchema.optional(),
        status: z.literal("CANCELED").optional(),
    })
    .strict()
    .refine((value) => Object.keys(value).length > 0, {
        message: "At least one field must be provided",
    })
    .refine(
        ({ dateFrom, dateTo }) =>
            !dateFrom || !dateTo || dateFrom <= dateTo,
        {
            message: "dateFrom cannot be later than dateTo",
            path: ["dateTo"],
        },
    );

export const reservationParamsSchema = z.object({ id: z.uuid() });
export const reservationListSchema = z.array(reservationSchema);

export type Reservation = z.infer<typeof reservationSchema>;
export type CreateReservation = z.infer<typeof createReservationSchema>;
export type UpdateReservation = z.infer<typeof updateReservationSchema>;
export type PatchReservation = z.infer<typeof patchReservationSchema>;
export type ReservationParams = z.infer<typeof reservationParamsSchema>;
