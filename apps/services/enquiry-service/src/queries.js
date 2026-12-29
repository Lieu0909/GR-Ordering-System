import path from "node:path";
import { fileURLToPath } from "node:url";
import { createReadQuery } from "../../utils-services/src/db/readQuery.js";

export const readQuery = createReadQuery(path.join(path.dirname(fileURLToPath(import.meta.url)), "queries"));
