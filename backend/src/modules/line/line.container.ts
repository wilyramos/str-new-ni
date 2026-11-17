// File: backend/src/modules/line/line.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { LineController } from './line.controller';
import { LineService } from './line.service';
import { LineRepository } from './repositories/line.repository';

const lineRepository = new LineRepository();

export const lineService = new LineService(lineRepository);
export const lineController = new LineController(lineService);
