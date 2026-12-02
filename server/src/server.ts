import { env } from "./config/env.js";
import app from "./app.js";
import connectToMongoDB from "./config/db.js";
import mongoose from "mongoose";

await connectToMongoDB(env.mongoUri);

const server = app.listen(env.port, () =>
  console.log(`Server started on PORT: ${env.port}`),
);

async function shutdown(signal: string) {
  console.log(`${signal} received, shutting down`);

  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });

  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
});
