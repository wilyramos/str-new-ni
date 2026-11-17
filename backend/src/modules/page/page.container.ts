// File: backend/src/modules/page/page.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { PageController } from './page.controller';
import { PageService } from './page.service';
import { PageRepository } from './repositories/page.repository';

const pageRepository = new PageRepository();

export const pageService = new PageService(pageRepository);
export const pageController = new PageController(pageService);
