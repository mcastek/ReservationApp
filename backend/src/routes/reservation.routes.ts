import { Router } from "express";
import {
    getAllReservations,
    getReservation,
    patchReservation,
    postReservation,
    removeReservation,
} from "../controllers/reservation.controllers.js";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validateBody.js";
import {
    createReservationSchema,
    ownerPatchReservationSchema,
    patchReservationSchema,
} from "../schemas/reservation.schemas.js";

const reservationRouter = Router();

reservationRouter.use(requireAuth);
reservationRouter.get("/", getAllReservations);
reservationRouter.get("/:id", getReservation);
reservationRouter.post(
    "/",
    validateBody(createReservationSchema),
    postReservation,
);
reservationRouter.patch(
    "/:id",
    validateBody((req) =>
        req.auth?.role === "ADMIN"
            ? patchReservationSchema
            : ownerPatchReservationSchema,
    ),
    patchReservation,
);
reservationRouter.delete("/:id", removeReservation);

export default reservationRouter;
