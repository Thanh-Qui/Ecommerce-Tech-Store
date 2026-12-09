import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import ErrorBox from '../components/ErrorBox.tsx'
import FormErrors from '../components/FormErrors.tsx'
import { ApiError } from '../lib/api.ts'
import { bannerText } from '../lib/banners.ts'
import type { Banner, BannerInput } from '../lib/types.ts'
import { useAdminBanner, useCreateBanner, useUpdateBanner, useUploadBannerImage } from './admin-banners.ts'
import { ADMIN_INPUT } from './product-form.ts'

// What the inputs hold: strings for text and <input type="datetime-local">, booleans for checkboxes
type FormValue = {
  title: string
  titleEn: string
  subtitle: string
  subtitleEn: string
  buttonText: string
  buttonTextEn: string
  imageUrl: string
  linkUrl: string
  showText: boolean
  sortOrder: string
  isActive: boolean
  startsAt: string // "2026-12-20T08:00" in the admin's own time zone, "" = no limit
  endsAt: string
}

const EMPTY: FormValue = {
  title: '',
  titleEn: '',
  subtitle: '',
  subtitleEn: '',
  buttonText: 'Mua ngay', // i18n-ignore: Vietnamese default text of a new banner (data, not UI)
  buttonTextEn: 'Shop now',
  imageUrl: '',
  linkUrl: '',
  showText: true,
  sortOrder: '0',
  isActive: true,
  startsAt: '',
  endsAt: '',
}

// Same rules as the server (uploads/image-file.pipe.ts)
const MAX_IMAGE_SIZE = 2 * 1024 * 1024
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// ISO date from the API -> value of a datetime-local input (local time, no seconds)
function toLocalInput(iso: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 16)
}

function fromBanner(banner: Banner): FormValue {
  return {
    title: banner.title,
    titleEn: banner.titleEn ?? '',
    subtitle: banner.subtitle ?? '',
    subtitleEn: banner.subtitleEn ?? '',
    buttonText: banner.buttonText ?? '',
    buttonTextEn: banner.buttonTextEn ?? '',
    imageUrl: banner.imageUrl,
    linkUrl: banner.linkUrl ?? '',
    showText: banner.showText,
    sortOrder: String(banner.sortOrder),
    isActive: banner.isActive,
    startsAt: toLocalInput(banner.startsAt),
    endsAt: toLocalInput(banner.endsAt),
  }
}

// Empty optional fields are sent as null, so clearing an input really clears it
function toInput(value: FormValue): BannerInput {
  const text = (s: string) => s.trim() || null
  return {
    title: value.title.trim(),
    titleEn: text(value.titleEn),
    subtitle: text(value.subtitle),
    subtitleEn: text(value.subtitleEn),
    buttonText: text(value.buttonText),
    buttonTextEn: text(value.buttonTextEn),
    imageUrl: value.imageUrl.trim(),
    linkUrl: text(value.linkUrl),
    showText: value.showText,
    sortOrder: Number(value.sortOrder) || 0,
    isActive: value.isActive,
    // new Date("2026-12-20T08:00") reads it as local time; toISOString sends UTC
    startsAt: value.startsAt ? new Date(value.startsAt).toISOString() : null,
    endsAt: value.endsAt ? new Date(value.endsAt).toISOString() : null,
  }
}

// /admin/banner/moi (create) and /admin/banner/:id (edit) share this page
export default function AdminBannerFormPage() {
  const { id } = useParams()
  return id ? <EditBanner id={Number(id)} /> : <BannerForm initial={EMPTY} />
}

function EditBanner({ id }: { id: number }) {
  const { data: banner, isPending, isError, error, refetch } = useAdminBanner(id)
  if (isPending) return <div className="h-96 animate-pulse rounded-xl bg-slate-200" />
  if (isError) return <ErrorBox error={error} onRetry={() => refetch()} />
  // key: a fresh form when the banner changes
  return <BannerForm key={banner.id} id={banner.id} initial={fromBanner(banner)} />
}

function BannerForm({ id, initial }: { id?: number; initial: FormValue }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [value, setValue] = useState(initial)
  const [previewLang, setPreviewLang] = useState<'vi' | 'en'>('vi')
  const [imageError, setImageError] = useState('')
  const create = useCreateBanner()
  const update = useUpdateBanner()
  const upload = useUploadBannerImage()
  const saving = create.isPending || update.isPending
  const saveError = create.error ?? update.error

  const set = <K extends keyof FormValue>(key: K, next: FormValue[K]) =>
    setValue((current) => ({ ...current, [key]: next }))

  function handleImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setImageError('')
    if (!IMAGE_TYPES.includes(file.type)) return setImageError(t('Chỉ nhận ảnh JPG, PNG hoặc WebP'))
    if (file.size > MAX_IMAGE_SIZE) return setImageError(t('Ảnh tối đa 2MB'))
    upload.mutate(file, { onSuccess: ({ url }) => set('imageUrl', url) })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = toInput(value)
    const done = {
      onSuccess: () => {
        navigate('/admin/banner')
        toast.success(t('Đã lưu banner'))
      },
    }
    if (id === undefined) create.mutate(input, done)
    else update.mutate({ id, input }, done)
  }

  // The preview uses the same text rules as the home page
  const preview = bannerText({ ...toInput(value), id: 0, createdAt: '', updatedAt: '' }, previewLang)

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/admin/banner" className="text-sm text-slate-500 hover:underline">
            ← {t('Banner trang chủ')}
          </Link>
          <h1 className="mt-1 text-xl font-bold">{id === undefined ? t('Thêm banner') : t('Sửa banner')}</h1>
        </div>
        <button
          type="submit"
          disabled={saving || upload.isPending}
          className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {saving ? t('Đang lưu...') : t('Lưu banner')}
        </button>
      </div>

      {saveError && <FormErrors messages={saveError instanceof ApiError ? saveError.messages : [saveError.message]} />}

      {/* Live preview, the same size ratio as the home page slider */}
      <div className="rounded-xl bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">{t('Xem trước')}</h2>
          <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-bold">
            {(['vi', 'en'] as const).map((language) => (
              <button
                key={language}
                type="button"
                onClick={() => setPreviewLang(language)}
                className={`rounded-md px-2 py-1 ${previewLang === language ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-500'}`}
              >
                {language.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <div className="relative aspect-[1200/460] max-h-80 w-full overflow-hidden rounded-xl bg-slate-200">
          {value.imageUrl ? (
            <img src={value.imageUrl} alt="" className="absolute inset-0 size-full object-cover object-right" />
          ) : (
            <p className="absolute inset-0 grid place-items-center text-sm text-slate-500">{t('Chưa có ảnh')}</p>
          )}
          {value.showText && (
            <>
              <div className="absolute inset-0 bg-gradient-to-r from-black/35 via-black/10 to-transparent" />
              <div className="relative flex h-full max-w-md flex-col justify-center px-8 text-white">
                <p className="text-2xl font-extrabold leading-tight drop-shadow sm:text-3xl">
                  {preview.title || t('Tiêu đề banner')}
                </p>
                {preview.subtitle && <p className="mt-2 text-sm text-white/90 drop-shadow">{preview.subtitle}</p>}
                {preview.buttonText && value.linkUrl && (
                  <span className="mt-4 w-fit rounded-xl bg-white px-4 py-2 text-sm font-bold text-brand-600">
                    {preview.buttonText}
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={t('Ảnh và liên kết')}>
          <div>
            <span className="text-sm font-medium">{t('Ảnh banner')}</span>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <label className="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:border-brand-600 hover:text-brand-600">
                {upload.isPending ? t('Đang tải lên...') : t('Tải ảnh lên')}
                <input type="file" accept={IMAGE_TYPES.join(',')} onChange={handleImage} className="hidden" />
              </label>
              <span className="text-xs text-slate-400">{t('JPG, PNG hoặc WebP, tối đa 2MB. Nên dùng ảnh ngang 1200×460.')}</span>
            </div>
            {(imageError || upload.error) && (
              <p className="mt-1 text-sm text-red-600">{imageError || upload.error?.message}</p>
            )}
          </div>
          <Field label={t('Hoặc đường dẫn ảnh')}>
            <input
              required
              value={value.imageUrl}
              onChange={(event) => set('imageUrl', event.target.value)}
              placeholder={t('/images/banners/... hoặc https://...')}
              className={ADMIN_INPUT}
            />
          </Field>
          <Field label={t('Liên kết khi bấm vào banner')}>
            <input
              value={value.linkUrl}
              onChange={(event) => set('linkUrl', event.target.value)}
              placeholder="/san-pham?category=laptop"
              className={ADMIN_INPUT}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={value.showText} onChange={(event) => set('showText', event.target.checked)} />
            {t('Hiện chữ trên ảnh (bỏ chọn nếu ảnh đã có sẵn chữ)')}
          </label>
        </Panel>

        <Panel title={t('Lịch hiển thị')}>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={value.isActive} onChange={(event) => set('isActive', event.target.checked)} />
            {t('Đang bật')}
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t('Bắt đầu (để trống = ngay)')}>
              <input
                type="datetime-local"
                value={value.startsAt}
                onChange={(event) => set('startsAt', event.target.value)}
                className={ADMIN_INPUT}
              />
            </Field>
            <Field label={t('Kết thúc (để trống = không hạn)')}>
              <input
                type="datetime-local"
                value={value.endsAt}
                min={value.startsAt || undefined}
                onChange={(event) => set('endsAt', event.target.value)}
                className={ADMIN_INPUT}
              />
            </Field>
          </div>
          <Field label={t('Thứ tự (số nhỏ hiện trước)')}>
            <input
              type="number"
              min={0}
              value={value.sortOrder}
              onChange={(event) => set('sortOrder', event.target.value)}
              className={`${ADMIN_INPUT} block sm:w-32`}
            />
          </Field>
        </Panel>

        <Panel title={t('Nội dung tiếng Việt')}>
          <Field label={t('Tiêu đề')}>
            <input required maxLength={150} value={value.title} onChange={(event) => set('title', event.target.value)} className={ADMIN_INPUT} />
          </Field>
          <Field label={t('Mô tả')}>
            <textarea rows={2} maxLength={300} value={value.subtitle} onChange={(event) => set('subtitle', event.target.value)} className={ADMIN_INPUT} />
          </Field>
          <Field label={t('Chữ trên nút')}>
            <input maxLength={50} value={value.buttonText} onChange={(event) => set('buttonText', event.target.value)} className={ADMIN_INPUT} />
          </Field>
        </Panel>

        <Panel title={t('Nội dung tiếng Anh (để trống = dùng tiếng Việt)')}>
          <Field label={t('Tiêu đề')}>
            <input maxLength={150} value={value.titleEn} onChange={(event) => set('titleEn', event.target.value)} className={ADMIN_INPUT} />
          </Field>
          <Field label={t('Mô tả')}>
            <textarea rows={2} maxLength={300} value={value.subtitleEn} onChange={(event) => set('subtitleEn', event.target.value)} className={ADMIN_INPUT} />
          </Field>
          <Field label={t('Chữ trên nút')}>
            <input maxLength={50} value={value.buttonTextEn} onChange={(event) => set('buttonTextEn', event.target.value)} className={ADMIN_INPUT} />
          </Field>
        </Panel>
      </div>
    </form>
  )
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      {children}
    </label>
  )
}
