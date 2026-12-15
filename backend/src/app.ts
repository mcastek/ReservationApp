import express from "express";
import { errorHandler } from "./middleware/errorHandler.js";
import authRouter from "./routes/auth.routes.js";
import offerRouter from "./routes/offer.routes.js";
import reservationRouter from "./routes/reservation.routes.js";
import userRouter from "./routes/user.routes.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Welcome to my backend");
});

app.use("/api/auth", authRouter);
app.use("/api/offers", offerRouter);
app.use("/api/users", userRouter);
app.use("/api/reservations", reservationRouter);
app.use(errorHandler);

export default app;
