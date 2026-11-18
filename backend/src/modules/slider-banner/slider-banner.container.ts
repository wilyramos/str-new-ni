// File: backend/src/modules/sliderbanner/sliderbanner.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { SliderBannerController } from './slider-banner.controller';
import { SliderBannerService } from './slider-banner.service';
import { SliderBannerRepository } from './repositories/slider-banner.repository';

const bannerRepository = new SliderBannerRepository();

export const sliderBannerService = new SliderBannerService(bannerRepository);
export const sliderBannerController = new SliderBannerController(sliderBannerService);
