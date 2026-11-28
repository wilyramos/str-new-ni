// File: backend/src/modules/store-settings/store-settings.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { IStoreSettings, STORE_SETTINGS_KEY } from '../../models/store-settings.model';
import { STORE_SETTINGS_DEFAULTS } from './store-settings.defaults';
import { UpdateStoreSettingsSchema } from './store-settings.schema';
import { StoreSettingsService, flattenPatch } from './store-settings.service';
import { IStoreSettingsRepository, StoreSettingsPatch } from './repositories/store-settings.repository.interface';

/** Simula $set con rutas punteadas sobre un documento en memoria. */
class InMemoryStoreSettingsRepository implements IStoreSettingsRepository {
    doc: Record<string, any> | null = null;

    async find() {
        return this.doc as IStoreSettings | null;
    }

    async upsert(patch: StoreSettingsPatch) {
        if (!this.doc) this.doc = { _id: new Types.ObjectId(), key: STORE_SETTINGS_KEY, createdAt: new Date() };
        for (const [path, value] of Object.entries(patch)) {
            const parts = path.split('.');
            let target = this.doc;
            for (const part of parts.slice(0, -1)) target = target[part] ??= {};
            target[parts[parts.length - 1]] = value;
        }
        this.doc.updatedAt = new Date();
        return this.doc as IStoreSettings;
    }
}

const parseBody = (body: unknown) => UpdateStoreSettingsSchema.parse({ body }).body;

describe('StoreSettingsService', () => {
    let repo: InMemoryStoreSettingsRepository;
    let service: StoreSettingsService;

    beforeEach(() => {
        repo = new InMemoryStoreSettingsRepository();
        service = new StoreSettingsService(repo);
    });

    it('sin configuración guardada devuelve los valores por defecto', async () => {
        const settings = await service.get();
        expect(settings.identity).toEqual(STORE_SETTINGS_DEFAULTS.identity);
        expect(settings.theme).toEqual(STORE_SETTINGS_DEFAULTS.theme);
        expect(settings.updatedAt).toBeNull();
    });

    it('una actualización parcial conserva el resto de campos', async () => {
        await service.update(parseBody({ contact: { email: 'hola@tienda.pe' } }));
        const settings = await service.update(parseBody({ contact: { phone: '987 654 321' } }));

        expect(settings.contact.email).toBe('hola@tienda.pe');
        expect(settings.contact.phone).toBe('987 654 321');
        expect(settings.contact.address.country).toBe(STORE_SETTINGS_DEFAULTS.contact.address.country);
        expect(settings.identity.storeName).toBe(STORE_SETTINGS_DEFAULTS.identity.storeName);
    });

    it('una cadena vacía guardada no se reemplaza por el valor por defecto', async () => {
        const settings = await service.update(parseBody({ identity: { slogan: '' } }));
        expect(settings.identity.slogan).toBe('');
    });

    it('aplana objetos anidados y guarda arrays completos', () => {
        expect(flattenPatch({ contact: { address: { city: 'Lima' } }, seo: { keywords: ['a', 'b'] } })).toEqual({
            'contact.address.city': 'Lima',
            'seo.keywords': ['a', 'b'],
        });
    });
});

describe('UpdateStoreSettingsSchema', () => {
    it('normaliza el número de WhatsApp a solo dígitos', () => {
        expect(parseBody({ contact: { whatsappNumber: '+51 987-654-321' } }).contact?.whatsappNumber).toBe('51987654321');
    });

    it('rechaza colores, correos y URLs inválidos', () => {
        expect(() => parseBody({ theme: { brandAccent: 'rojo' } })).toThrow();
        expect(() => parseBody({ contact: { email: 'no-es-correo' } })).toThrow();
        expect(() => parseBody({ social: { instagram: 'instagram.com/x' } })).toThrow();
    });

    it('rechaza secciones desconocidas', () => {
        expect(() => parseBody({ hacked: true })).toThrow();
    });
});

describe('Contenido de la tienda', () => {
    it('sin guardar usa los valores por defecto; un array guardado se reemplaza completo', async () => {
        const repo = new InMemoryStoreSettingsRepository();
        const service = new StoreSettingsService(repo);

        expect((await service.get()).content.faqs.length).toBe(STORE_SETTINGS_DEFAULTS.content.faqs.length);

        const saved = await service.update(parseBody({ content: { faqs: [{ question: '¿Hola?', answer: 'Sí.' }] } }));
        expect(saved.content.faqs).toEqual([{ question: '¿Hola?', answer: 'Sí.' }]);
        expect(saved.content.homeFeatures).toEqual(STORE_SETTINGS_DEFAULTS.content.homeFeatures);
    });

    it('rechaza iconos desconocidos', () => {
        expect(() => parseBody({ content: { homeFeatures: [{ title: 'X', icon: 'fuego' }] } })).toThrow();
    });
});
