// File: backend/src/modules/attribute/repositories/attribute.repository.interface.ts
import { IAttribute } from '../attribute.model';

export interface IAttributeRepository {
    create(data: Partial<IAttribute>): Promise<IAttribute>;
    findById(id: string): Promise<IAttribute | null>;
    findByKey(key: string): Promise<IAttribute | null>;
    findActive(filter?: Record<string, unknown>): Promise<IAttribute[]>;
    findActiveByIds(ids: string[]): Promise<IAttribute[]>;
    update(id: string, data: Partial<IAttribute>): Promise<IAttribute | null>;
    softDelete(id: string): Promise<IAttribute | null>;
    countActiveCategoriesUsing(id: string): Promise<number>;
}
