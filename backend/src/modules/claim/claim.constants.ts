// File: backend/src/modules/claim/claim.constants.ts

/** Prefijo del correlativo: REC-<año>-<secuencia de 5 dígitos>. */
export const CLAIM_PREFIX = 'REC';

export const formatClaimCorrelative = (year: number, sequence: number): string =>
    `${CLAIM_PREFIX}-${year}-${String(sequence).padStart(5, '0')}`;
