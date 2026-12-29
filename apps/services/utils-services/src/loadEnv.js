import path from "node:path";
import dotenv from "dotenv";

export function loadEnv(serviceRoot) {
  dotenv.config({ path: path.resolve(serviceRoot, "../../.env") });
  dotenv.config({ path: path.resolve(serviceRoot, ".env") });
  dotenv.config();
}
