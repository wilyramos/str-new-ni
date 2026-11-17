// File: backend/src/modules/icon/icon.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { IconController } from './icon.controller';
import { IconService } from './icon.service';
import { IconRepository } from './repositories/icon.repository';

const iconRepository = new IconRepository();

export const iconService = new IconService(iconRepository);
export const iconController = new IconController(iconService);
