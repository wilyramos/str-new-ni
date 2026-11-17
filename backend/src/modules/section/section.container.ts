// File: backend/src/modules/section/section.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { SectionController } from './section.controller';
import { SectionService } from './section.service';
import { SectionRepository } from './repositories/section.repository';

const sectionRepository = new SectionRepository();

export const sectionService = new SectionService(sectionRepository);
export const sectionController = new SectionController(sectionService);
