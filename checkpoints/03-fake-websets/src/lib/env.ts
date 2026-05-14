import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const libDir = path.dirname(fileURLToPath(import.meta.url));
const checkpointRoot = path.resolve(libDir, "../..");
const workshopRoot = path.resolve(checkpointRoot, "../..");

dotenv.config({ path: path.join(workshopRoot, ".env"), quiet: true, override: true });
dotenv.config({ path: path.join(checkpointRoot, ".env"), quiet: true, override: true });
dotenv.config({ quiet: true });
