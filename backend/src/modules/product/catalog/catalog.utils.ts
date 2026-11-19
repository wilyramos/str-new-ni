// File: backend/src/modules/product/catalog/catalog.utils.ts
// Helpers compartidos por los módulos del catálogo.

export type QueryParams = Record<string, string | string[] | undefined>;

export const toPositiveInt = (raw: string | undefined, fallback: number): number => {
    const n = parseInt(String(raw ?? ''), 10);
    return Number.isNaN(n) || n <= 0 ? fallback : n;
};

export const first = (value: string | string[] | undefined): string | undefined =>
    Array.isArray(value) ? value[0] : value;

export const hasText = (value: string | undefined): value is string => !!value && value.trim() !== '';
