import { Router } from "express";
import {
    getAllOffers,
    getOffer,
    patchOffer,
    postOffer,
    removeOffer,
} from "../controllers/offer.controllers.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validateBody.js";
import {
    createOfferSchema,
    patchOfferSchema,
} from "../schemas/offer.schemas.js";

const offerRouter = Router();

offerRouter.get("/", getAllOffers);
offerRouter.get("/:id", getOffer);
offerRouter.post(
    "/",
    requireAuth,
    requireAdmin,
    validateBody(createOfferSchema),
    postOffer,
);
offerRouter.patch(
    "/:id",
    requireAuth,
    requireAdmin,
    validateBody(patchOfferSchema),
    patchOffer,
);
offerRouter.delete("/:id", requireAuth, requireAdmin, removeOffer);

export default offerRouter;
