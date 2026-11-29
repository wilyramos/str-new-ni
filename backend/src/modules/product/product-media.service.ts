// backend/src/modules/product-v3/product-media.service.ts
import { v4 as uuid } from 'uuid';
import sharp from 'sharp';
import cloudinary from '../../config/cloudinary';
import { AppError } from '../../utils/app-error';
import { IProductRepository } from './repositories/product.repository.interface';

export interface UploadedFile {
    filepath: string;
}

const MAX_IMAGES = 15;

export class ProductMediaService {
    constructor(private readonly productRepository: IProductRepository) {}

    // Sube las imágenes a Cloudinary y las agrega al producto (máximo 15; se descarta la más antigua).
    async uploadToProduct(productId: string, files: UploadedFile[]) {
        const imageUrls = await this.uploadAll(files, (filepath) =>
            cloudinary.uploader.upload(filepath, { public_id: uuid(), folder: 'products' })
                .then((result) => result.secure_url)
        );

        const product = await this.productRepository.addImagesToSet(productId, imageUrls);
        if (!product) throw new AppError('Producto no encontrado', 404);

        if (product.imagenes.length > MAX_IMAGES) {
            // Se conservan las 15 más recientes: pueden llegar varias de golpe, no solo una.
            product.imagenes = product.imagenes.slice(-MAX_IMAGES);
            await this.productRepository.saveProductDoc(product);
        }

        return { message: 'Imágenes subidas correctamente', images: imageUrls };
    }

    // Convierte cada imagen a WebP y la sube a Cloudinary. No toca ningún producto.
    async uploadWebp(files: UploadedFile[]) {
        const imageUrls = await this.uploadAll(files, async (filepath) => {
            const webpBuffer = await sharp(filepath).webp({ quality: 85 }).toBuffer();
            return new Promise<string>((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    { public_id: uuid(), folder: 'products', format: 'webp' },
                    (err, result) => {
                        if (err || !result) reject(err ?? new Error('Sin resultado de Cloudinary'));
                        else resolve(result.secure_url);
                    }
                );
                stream.end(webpBuffer);
            });
        });

        return { images: imageUrls };
    }

    private async uploadAll(files: UploadedFile[], upload: (filepath: string) => Promise<string>): Promise<string[]> {
        if (files.length > MAX_IMAGES) throw new AppError('No se pueden subir más de 15 imágenes', 400);
        try {
            return await Promise.all(files.map((file) => upload(file.filepath)));
        } catch (error) {
            console.error('Error al subir las imágenes:', error);
            throw new AppError('Error al subir las imágenes', 500);
        }
    }
}
