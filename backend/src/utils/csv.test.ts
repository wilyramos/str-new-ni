import { describe, expect, it } from 'vitest';
import { detectDelimiter, parseCsv, stringifyCsv } from './csv';

describe('csv', () => {
    it('detecta ";" y "," según la cabecera', () => {
        expect(detectDelimiter('nombre;precio;sku')).toBe(';');
        expect(detectDelimiter('nombre,precio,sku')).toBe(',');
        expect(detectDelimiter('"a;b",c')).toBe(',');
    });

    it('lee comillas, comillas escapadas y saltos de línea dentro de celdas', () => {
        const rows = parseCsv('a,b\r\n"x, y","dice ""hola"""\r\n"linea1\nlinea2",z\r\n');
        expect(rows).toEqual([
            ['a', 'b'],
            ['x, y', 'dice "hola"'],
            ['linea1\nlinea2', 'z'],
        ]);
    });

    it('ignora líneas vacías y BOM', () => {
        expect(parseCsv('\uFEFFa;b\n\n1;2\n')).toEqual([['a', 'b'], ['1', '2']]);
    });

    it('ida y vuelta: stringify → parse conserva los valores', () => {
        const table = [['nombre', 'descripcion'], ['Polo; azul', 'con "comillas"\nen dos líneas']];
        const out = stringifyCsv(table, ';');
        expect(out.startsWith('\uFEFF')).toBe(true);
        expect(parseCsv(out, ';')).toEqual(table);
    });
});
