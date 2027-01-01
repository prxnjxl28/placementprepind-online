import { createApp } from "./app.js";
import { connectDb, installGracefulShutdown } from "./lib/db.js";
import { env } from "./lib/env.js";
const db = await connectDb();
const server = createApp().listen(env.PORT, () => console.log(`placementprep-api (${env.NODE_ENV}) on :${env.PORT}, database=${db}`));
installGracefulShutdown(server);
