// File: backend/src/utils/csv.ts
// CSV sin dependencias: soporta comillas, saltos de línea dentro de celdas y separador "," o ";"
// (Excel en español usa ";"). La salida incluye BOM UTF-8 para que Excel muestre bien los acentos.

export type CsvDelimiter = ',' | ';';

/** Elige el separador mirando la primera línea (fuera de comillas). */
export function detectDelimiter(text: string): CsvDelimiter {
    const firstLine = text.replace(/^﻿/, '').split(/\r?\n/, 1)[0] ?? '';
    let inQuotes = false;
    let commas = 0;
    let semicolons = 0;
    for (const ch of firstLine) {
        if (ch === '"') inQuotes = !inQuotes;
        else if (!inQuotes && ch === ',') commas++;
        else if (!inQuotes && ch === ';') semicolons++;
    }
    return semicolons > commas ? ';' : ',';
}

export function parseCsv(text: string, delimiter: CsvDelimiter = detectDelimiter(text)): string[][] {
    const src = text.replace(/^﻿/, '');
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = '';
    let inQuotes = false;

    for (let i = 0; i < src.length; i++) {
        const ch = src[i];
        if (inQuotes) {
            if (ch === '"') {
                if (src[i + 1] === '"') { cell += '"'; i++; }
                else inQuotes = false;
            } else {
                cell += ch;
            }
        } else if (ch === '"') {
            inQuotes = true;
        } else if (ch === delimiter) {
            row.push(cell);
            cell = '';
        } else if (ch === '\n' || ch === '\r') {
            if (ch === '\r' && src[i + 1] === '\n') i++;
            row.push(cell);
            rows.push(row);
            row = [];
            cell = '';
        } else {
            cell += ch;
        }
    }
    if (cell !== '' || row.length > 0) {
        row.push(cell);
        rows.push(row);
    }
    // Descarta filas totalmente vacías (líneas en blanco al final del archivo)
    return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

const needsQuotes = (value: string, delimiter: CsvDelimiter) =>
    value.includes(delimiter) || value.includes('"') || value.includes('\n') || value.includes('\r');

export function stringifyCsv(rows: string[][], delimiter: CsvDelimiter = ','): string {
    const line = (cells: string[]) =>
        cells
            .map((c) => {
                const v = c ?? '';
                return needsQuotes(v, delimiter) ? `"${v.replace(/"/g, '""')}"` : v;
            })
            .join(delimiter);
    return '﻿' + rows.map(line).join('\r\n') + '\r\n';
}
