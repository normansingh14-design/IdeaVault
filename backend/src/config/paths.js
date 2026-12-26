import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));

export const UPLOADS_DIR = path.resolve(currentDir, "../../uploads");
export const AVATARS_DIR = path.join(UPLOADS_DIR, "avatars");