// File: frontend/src/features/attribute/services/attribute-v3.service.ts
import "server-only";
import { cache } from "react";
import { HttpClient, apiHttpClient } from "@/lib/http-client";
import { ApiResponseSchema } from "@/schemas/common";
import {
    AttributeListSchema,
    AttributeSchema,
    type Attribute,
    type CreateAttributeDTO,
    type UpdateAttributeDTO,
} from "@/features/attribute/schemas/attribute.schema";

export const ATTRIBUTES_CACHE_TAG = "attributes";
export const getAttributeItemTag = (id: string) => `attribute-${id}`;

export class AttributeService {
    constructor(private readonly http: HttpClient) { }

    async getAll(token?: string): Promise<Attribute[]> {
        const response = await this.http.get<unknown>("/attributes/v3", {
            token,
            next: { tags: [ATTRIBUTES_CACHE_TAG] },
        });
        return ApiResponseSchema(AttributeListSchema).parse(response).data;
    }

    async getById(id: string, token?: string): Promise<Attribute> {
        const response = await this.http.get<unknown>(`/attributes/v3/${id}`, { token, cache: "no-store" });
        return ApiResponseSchema(AttributeSchema).parse(response).data;
    }

    async create(dto: CreateAttributeDTO, token?: string): Promise<Attribute> {
        const response = await this.http.post<unknown>("/attributes/v3", dto, { token });
        return ApiResponseSchema(AttributeSchema).parse(response).data;
    }

    async update(id: string, dto: UpdateAttributeDTO, token?: string): Promise<Attribute> {
        const response = await this.http.put<unknown>(`/attributes/v3/${id}`, dto, { token });
        return ApiResponseSchema(AttributeSchema).parse(response).data;
    }

    async delete(id: string, token?: string): Promise<void> {
        await this.http.delete(`/attributes/v3/${id}`, { token });
    }
}

export const attributeService = new AttributeService(apiHttpClient);

/** Lectura cacheada para páginas de servidor (formularios de categoría y producto). */
export const getAttributes = cache(async (): Promise<Attribute[]> => {
    const response = await apiHttpClient.get<unknown>("/attributes/v3", {
        next: { tags: [ATTRIBUTES_CACHE_TAG] },
    });
    return ApiResponseSchema(AttributeListSchema).parse(response).data;
});
