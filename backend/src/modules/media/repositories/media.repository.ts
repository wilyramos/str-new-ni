// File: backend/src/modules/media/repositories/media.repository.ts
import sharp from 'sharp';
import { v4 as uuid } from 'uuid';
import cloudinary from '../../../config/cloudinary';
import { env } from '../../../config/env';
import { IMedia, Media, MediaFolder, ResourceType } from '../../../models/media.model';
import { IMediaRepository, IMediaStorage, NewMedia, StoredFile, UploadSignature } from './media.repository.interface';

export class MediaRepository implements IMediaRepository {
    async create(data: NewMedia): Promise<IMedia> {
        const media = await Media.create(data);
        return media.toObject<IMedia>();
    }

    async findById(id: string): Promise<IMedia | null> {
        return await Media.findById(id).lean<IMedia>();
    }

    async findByFolder(folder: MediaFolder, page: number, limit: number): Promise<{ items: IMedia[]; total: number }> {
        const [items, total] = await Promise.all([
            Media.find({ folder })
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean<IMedia[]>(),
            Media.countDocuments({ folder }),
        ]);
        return { items, total };
    }

    async deleteById(id: string): Promise<void> {
        await Media.deleteOne({ _id: id });
    }
}

export class CloudinaryMediaStorage implements IMediaStorage {
    async uploadImage(filePath: string, folder: MediaFolder): Promise<StoredFile> {
        const webp = await sharp(filePath).webp({ quality: 82 }).toBuffer();

        return await new Promise<StoredFile>((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                { public_id: uuid(), folder, format: 'webp', resource_type: 'image' },
                (error, result) => {
                    if (error || !result) return reject(error ?? new Error('Cloudinary no devolvió resultado'));
                    resolve({
                        publicId: result.public_id,
                        secureUrl: result.secure_url,
                        format: result.format,
                        bytes: result.bytes,
                        width: result.width,
                        height: result.height,
                        resourceType: 'image',
                    });
                }
            );
            stream.end(webp);
        });
    }

    async uploadVideo(filePath: string, folder: MediaFolder): Promise<StoredFile> {
        const result = await cloudinary.uploader.upload(filePath, { public_id: uuid(), folder, resource_type: 'video' });
        return {
            publicId: result.public_id,
            secureUrl: result.secure_url,
            format: result.format,
            bytes: result.bytes,
            width: result.width,
            height: result.height,
            duration: result.duration,
            resourceType: 'video',
        };
    }

    async destroy(publicId: string, resourceType: ResourceType): Promise<void> {
        await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    }

    signUpload(publicId: string): UploadSignature {
        const timestamp = Math.round(Date.now() / 1000);
        const signature = cloudinary.utils.api_sign_request({ public_id: publicId, timestamp }, env.CLOUDINARY_API_SECRET ?? '');
        return {
            signature,
            timestamp,
            publicId,
            apiKey: env.CLOUDINARY_API_KEY ?? '',
            cloudName: env.CLOUDINARY_CLOUD_NAME ?? '',
        };
    }

    ownsUrl(url: string): boolean {
        return !!env.CLOUDINARY_CLOUD_NAME && url.startsWith(`https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/`);
    }
}
