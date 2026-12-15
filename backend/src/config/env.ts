import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, "..", "..");

export const env = {
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: process.env.JWT_SECRET ?? "visit-flow-dev-secret-change-in-prod",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "8h",
  dbPath:
    process.env.DB_PATH ?? path.join(backendRoot, "data", "visit-flow.db"),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
};
