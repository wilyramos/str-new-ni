// File: backend/src/modules/category/category-family.test.ts
import { describe, expect, it } from 'vitest';
import { collectFamilyIds } from './category-family';

describe('collectFamilyIds', () => {
    it('incluye hijos, nietos y la raíz', () => {
        const parents = new Map<string, string | null>([
            ['root', null],
            ['hijo', 'root'],
            ['nieto', 'hijo'],
            ['otro', 'root'],
            ['ajena', null],
        ]);
        expect(collectFamilyIds('root', parents).sort()).toEqual(['hijo', 'nieto', 'otro', 'root'].sort());
    });

    it('no incluye ramas ajenas', () => {
        const parents = new Map<string, string | null>([
            ['root', null],
            ['x', null],
            ['x-hijo', 'x'],
        ]);
        expect(collectFamilyIds('root', parents)).toEqual(['root']);
    });

    it('termina aunque existan datos con ciclo', () => {
        const parents = new Map<string, string | null>([
            ['a', 'b'],
            ['b', 'a'],
        ]);
        expect(collectFamilyIds('a', parents).sort()).toEqual(['a', 'b']);
    });
});
