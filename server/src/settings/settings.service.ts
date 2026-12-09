import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { UpdateSettingsDto } from './dto/update-settings.dto.js';
import { Setting } from './setting.entity.js';

// Every setting the shop has. A name missing from the table means "not set" (empty string).
export const SETTING_NAMES = [
  'facebookUrl',
  'messengerUrl',
  'zaloUrl',
] as const;
export type SettingName = (typeof SETTING_NAMES)[number];
export type ShopSettings = Record<SettingName, string>;

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Setting)
    private readonly settingsRepo: Repository<Setting>,
  ) {}

  // All settings as one object: { facebookUrl: '...', messengerUrl: '', zaloUrl: '...' }
  async getAll(): Promise<ShopSettings> {
    const settings = Object.fromEntries(
      SETTING_NAMES.map((name) => [name, '']),
    ) as ShopSettings;
    for (const row of await this.settingsRepo.find()) {
      if (isSettingName(row.name)) settings[row.name] = row.value;
    }
    return settings;
  }

  // Save the settings that were sent. save() inserts missing rows and updates existing ones.
  async update(dto: UpdateSettingsDto): Promise<ShopSettings> {
    const rows = SETTING_NAMES.flatMap((name) => {
      const value = dto[name];
      return value === undefined
        ? []
        : [this.settingsRepo.create({ name, value: value.trim() })];
    });
    if (rows.length > 0) await this.settingsRepo.save(rows);
    return this.getAll();
  }
}

function isSettingName(name: string): name is SettingName {
  return (SETTING_NAMES as readonly string[]).includes(name);
}
