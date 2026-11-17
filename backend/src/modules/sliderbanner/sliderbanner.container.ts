// File: backend/src/modules/sliderbanner/sliderbanner.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { SliderBannerController } from './sliderbanner.controller';
import { SliderBannerService } from './sliderbanner.service';
import { SliderBannerRepository } from './repositories/sliderbanner.repository';

const bannerRepository = new SliderBannerRepository();

export const sliderBannerService = new SliderBannerService(bannerRepository);
export const sliderBannerController = new SliderBannerController(sliderBannerService);
