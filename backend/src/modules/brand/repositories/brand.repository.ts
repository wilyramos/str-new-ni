// File: backend/src/modules/brand/repositories/brand.repository.ts
import { v4 as uuid } from 'uuid';
import cloudinary from '../../../config/cloudinary';
import { escapeRegex } from '../../../utils/regex';
import Brand, { IBrand } from '../../../models/brand.model';
import { BrandData, IBrandRepository, IImageStorage, UploadedImage } from './brand.repository.interface';

export class BrandRepository implements IBrandRepository {
    async findAll(): Promise<IBrand[]> {
        return await Brand.find().lean<IBrand[]>();
    }

    async findActive(): Promise<IBrand[]> {
        return await Brand.find({ isActive: true }).lean<IBrand[]>();
    }

    async findById(id: string): Promise<IBrand | null> {
        return await Brand.findById(id).lean<IBrand>();
    }

    async findBySlug(slug: string): Promise<IBrand | null> {
        return await Brand.findOne({ slug }).lean<IBrand>();
    }

    async findConflicting(nombre: string, slug: string, excludeId?: string): Promise<IBrand | null> {
        return await Brand.findOne({
            $or: [{ slug }, { nombre: { $regex: `^${escapeRegex(nombre)}$`, $options: 'i' } }],
            ...(excludeId ? { _id: { $ne: excludeId } } : {}),
        }).lean<IBrand>();
    }

    async create(data: BrandData): Promise<IBrand> {
        const brand = await Brand.create(data);
        return brand.toObject<IBrand>();
    }

    async update(id: string, data: Partial<BrandData>): Promise<IBrand | null> {
        return await Brand.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean<IBrand>();
    }
}

export class CloudinaryImageStorage implements IImageStorage {
    async upload(filePath: string, folder: string): Promise<UploadedImage> {
        const result = await cloudinary.uploader.upload(filePath, {
            folder,
            public_id: uuid(),
            transformation: [{ width: 500, height: 500, crop: 'limit' }],
        });
        return { url: result.secure_url };
    }
}
