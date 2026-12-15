import app from "./app.js";
import { env } from "./config.ts/env.js";

app.listen(env.PORT, () => {
    console.log("Server on");
});
