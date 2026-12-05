import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Repository } from 'typeorm';
import { ProductImage } from './entities/product-image.entity.js';
import { Product } from './entities/product.entity.js';

// The file types we accept and the extension we save them with
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

// URL prefix the files are served under (see main.ts, vite.config.ts, nginx.conf)
export const UPLOADS_URL = '/uploads';

@Injectable()
export class AdminImagesService {
  // Folder on disk, e.g. server/uploads. Configurable so Docker can mount a volume there.
  private readonly uploadDir: string;

  constructor(
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
    @InjectRepository(ProductImage)
    private readonly imagesRepo: Repository<ProductImage>,
    config: ConfigService,
  ) {
    this.uploadDir = resolve(config.get('UPLOAD_DIR', 'uploads'));
  }

  // Save the uploaded file under a random name, then add the ProductImage row
  async add(
    productId: number,
    file: Express.Multer.File,
  ): Promise<ProductImage> {
    const product = await this.productsRepo.findOneBy({ id: productId });
    if (!product) {
      throw new NotFoundException(`Không tìm thấy sản phẩm id=${productId}`);
    }

    // Never reuse the client's file name: it can contain "../", spaces, accents,
    // or collide with another file. A UUID is unique and safe.
    const fileName = `${randomUUID()}.${EXTENSIONS[file.mimetype] ?? 'bin'}`;
    await mkdir(join(this.uploadDir, 'products'), { recursive: true });
    await writeFile(join(this.uploadDir, 'products', fileName), file.buffer);

    const count = await this.imagesRepo.countBy({ productId });
    const image = await this.imagesRepo.save(
      this.imagesRepo.create({
        productId,
        url: `${UPLOADS_URL}/products/${fileName}`,
        sortOrder: count + 1, // new images go last
      }),
    );

    // The first image of a product without a thumbnail becomes its thumbnail
    if (!product.thumbnailUrl) {
      await this.productsRepo.update(
        { id: productId },
        { thumbnailUrl: image.url },
      );
    }
    return image;
  }

  // Delete the row, then the file (only files we uploaded: seed images are external URLs)
  async remove(id: number): Promise<void> {
    const image = await this.imagesRepo.findOneBy({ id });
    if (!image) throw new NotFoundException(`Không tìm thấy ảnh id=${id}`);
    await this.imagesRepo.remove(image);

    if (image.url.startsWith(`${UPLOADS_URL}/`)) {
      const relative = image.url.slice(UPLOADS_URL.length + 1); // "products/x.jpg"
      await rm(join(this.uploadDir, relative), { force: true }); // force: no error if missing
    }
  }
}
