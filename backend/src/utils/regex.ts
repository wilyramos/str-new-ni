// File: backend/src/utils/regex.ts

/** Escapa texto del usuario para usarlo como literal dentro de una expresión regular. */
export const escapeRegex = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
