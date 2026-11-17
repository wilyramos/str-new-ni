// File: backend/src/modules/brand/brand.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { BrandController } from './brand.controller';
import { BrandService } from './brand.service';
import { BrandRepository, CloudinaryImageStorage } from './repositories/brand.repository';

const brandRepository = new BrandRepository();
const imageStorage = new CloudinaryImageStorage();

export const brandService = new BrandService(brandRepository, imageStorage);
export const brandController = new BrandController(brandService);
