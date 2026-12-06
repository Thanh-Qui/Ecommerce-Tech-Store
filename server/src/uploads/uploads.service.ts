import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

// The file types we accept and the extension we save them with
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

// URL prefix the files are served under (see main.ts, vite.config.ts, nginx.conf)
export const UPLOADS_URL = '/uploads';

// Saves uploaded images to disk and deletes them again.
// Used by banners (folder "banners") and avatars (folder "avatars").
@Injectable()
export class UploadsService {
  // Folder on disk, e.g. server/uploads. Configurable so Docker can mount a volume there.
  private readonly uploadDir: string;

  constructor(config: ConfigService) {
    this.uploadDir = resolve(config.get('UPLOAD_DIR', 'uploads'));
  }

  // Write the file under a random name and return its public URL, e.g. /uploads/banners/<uuid>.png
  async save(file: Express.Multer.File, folder: string): Promise<string> {
    // Never reuse the client's file name: it can contain "../", accents or collide with another file
    const fileName = `${randomUUID()}.${EXTENSIONS[file.mimetype] ?? 'bin'}`;
    await mkdir(join(this.uploadDir, folder), { recursive: true });
    await writeFile(join(this.uploadDir, folder, fileName), file.buffer);
    return `${UPLOADS_URL}/${folder}/${fileName}`;
  }

  // Delete a file we uploaded. Other URLs (sample images in /images/..., https://...) are left alone.
  async remove(url: string | null | undefined): Promise<void> {
    if (!url?.startsWith(`${UPLOADS_URL}/`)) return;
    const relative = url.slice(UPLOADS_URL.length + 1); // "banners/x.png"
    if (relative.includes('..')) return; // never leave the uploads folder
    await rm(join(this.uploadDir, relative), { force: true }); // force: no error if already gone
  }
}
