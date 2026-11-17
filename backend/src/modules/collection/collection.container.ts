// File: backend/src/modules/collection/collection.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { CollectionController } from './collection.controller';
import { CollectionService } from './collection.service';
import { CollectionRepository } from './repositories/collection.repository';

const collectionRepository = new CollectionRepository();

export const collectionService = new CollectionService(collectionRepository);
export const collectionController = new CollectionController(collectionService);
