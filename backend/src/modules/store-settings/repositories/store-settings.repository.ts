// File: backend/src/modules/store-settings/repositories/store-settings.repository.ts
import { IStoreSettings, STORE_SETTINGS_KEY, StoreSettings } from '../../../models/store-settings.model';
import { IStoreSettingsRepository, StoreSettingsPatch } from './store-settings.repository.interface';

export class StoreSettingsRepository implements IStoreSettingsRepository {
    async find(): Promise<IStoreSettings | null> {
        return await StoreSettings.findOne({ key: STORE_SETTINGS_KEY }).lean<IStoreSettings>();
    }

    async upsert(patch: StoreSettingsPatch): Promise<IStoreSettings> {
        const updated = await StoreSettings.findOneAndUpdate(
            { key: STORE_SETTINGS_KEY },
            { $set: patch, $setOnInsert: { key: STORE_SETTINGS_KEY } },
            { new: true, upsert: true, runValidators: true }
        ).lean<IStoreSettings>();
        return updated as IStoreSettings;
    }
}
