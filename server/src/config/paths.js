import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_ROOT = path.resolve(__dirname, '../..');

export function resolveStoragePaths() {
  const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : null;

  const dbPath = process.env.SQLITE_DB_PATH
    ? path.resolve(process.env.SQLITE_DB_PATH)
    : dataDir
      ? path.join(dataDir, 'sixseasons.db')
      : path.join(SERVER_ROOT, 'sixseasons.db');

  const uploadsRoot = process.env.UPLOADS_DIR
    ? path.resolve(process.env.UPLOADS_DIR)
    : dataDir
      ? path.join(dataDir, 'uploads')
      : path.join(SERVER_ROOT, 'uploads');

  for (const dir of [
    path.dirname(dbPath),
    uploadsRoot,
    path.join(uploadsRoot, 'menu-pages'),
    path.join(uploadsRoot, 'site'),
    path.join(uploadsRoot, 'gallery'),
  ]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  return { dbPath, uploadsRoot };
}
