// File: backend/src/modules/media/media.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { MediaController } from './media.controller';
import { MediaService } from './media.service';
import { CloudinaryMediaStorage, MediaRepository } from './repositories/media.repository';

export const mediaService = new MediaService(new MediaRepository(), new CloudinaryMediaStorage());
export const mediaController = new MediaController(mediaService);
