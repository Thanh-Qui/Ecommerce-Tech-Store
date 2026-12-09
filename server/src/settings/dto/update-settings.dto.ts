import {
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  ValidateIf,
} from 'class-validator';

// Only http(s) links: the web app puts them in <a href>, and "javascript:..." must never get there
const LINK = { protocols: ['http', 'https'], require_protocol: true };

// Body of PATCH /api/v1/admin/settings. Send only the settings to change;
// an empty string clears a link (the button is then hidden).
export class UpdateSettingsDto {
  @IsOptional()
  @IsString({ message: 'facebookUrl phải là chuỗi' })
  @ValidateIf((_, value) => value !== '')
  @IsUrl(LINK, { message: 'Link Facebook phải bắt đầu bằng https://' })
  @MaxLength(500, { message: 'Link tối đa 500 ký tự' })
  facebookUrl?: string;

  @IsOptional()
  @IsString({ message: 'messengerUrl phải là chuỗi' })
  @ValidateIf((_, value) => value !== '')
  @IsUrl(LINK, { message: 'Link Messenger phải bắt đầu bằng https://' })
  @MaxLength(500, { message: 'Link tối đa 500 ký tự' })
  messengerUrl?: string;

  @IsOptional()
  @IsString({ message: 'zaloUrl phải là chuỗi' })
  @ValidateIf((_, value) => value !== '')
  @IsUrl(LINK, { message: 'Link Zalo phải bắt đầu bằng https://' })
  @MaxLength(500, { message: 'Link tối đa 500 ký tự' })
  zaloUrl?: string;
}
