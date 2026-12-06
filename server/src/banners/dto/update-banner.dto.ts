import { PartialType } from '@nestjs/swagger';
import { CreateBannerDto } from './create-banner.dto.js';

// PATCH: every field of CreateBannerDto, all optional
export class UpdateBannerDto extends PartialType(CreateBannerDto) {}
