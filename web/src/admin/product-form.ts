import type { AdminProduct, ProductInput, VariantInput } from '../lib/types.ts'

// Tailwind classes shared by every admin input
export const ADMIN_INPUT =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-600'

// What the inputs hold. HTML inputs always give strings ("18990000"),
// so the form keeps strings and converts to numbers only when sending.
export type ProductFormValue = {
  categoryId: string
  brandId: string
  name: string
  slug: string
  shortDescription: string
  description: string
  specsText: string // one "key: value" per line
  isFeatured: boolean
  isActive: boolean
}

export type VariantFormValue = {
  sku: string
  name: string
  color: string
  storage: string
  price: string
  salePrice: string
  stock: string
}

export const EMPTY_PRODUCT: ProductFormValue = {
  categoryId: '',
  brandId: '',
  name: '',
  slug: '',
  shortDescription: '',
  description: '',
  specsText: '',
  isFeatured: false,
  isActive: true,
}

export const EMPTY_VARIANT: VariantFormValue = {
  sku: '',
  name: '',
  color: '',
  storage: '',
  price: '',
  salePrice: '',
  stock: '0',
}

// { screen: "6.1 inch", chip: "A19" } <-> "screen: 6.1 inch\nchip: A19"
export function specsToText(specs: Record<string, string> | null): string {
  return Object.entries(specs ?? {})
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n')
}

export function textToSpecs(text: string): Record<string, string> {
  const specs: Record<string, string> = {}
  for (const line of text.split('\n')) {
    const colon = line.indexOf(':')
    if (colon > 0) specs[line.slice(0, colon).trim()] = line.slice(colon + 1).trim()
  }
  return specs
}

export function fromProduct(product: AdminProduct): ProductFormValue {
  return {
    categoryId: String(product.categoryId),
    brandId: String(product.brandId),
    name: product.name,
    slug: product.slug,
    shortDescription: product.shortDescription ?? '',
    description: product.description ?? '',
    specsText: specsToText(product.specs),
    isFeatured: product.isFeatured,
    isActive: product.isActive,
  }
}

export function toProductInput(value: ProductFormValue): ProductInput {
  return {
    categoryId: Number(value.categoryId),
    brandId: Number(value.brandId),
    name: value.name.trim(),
    slug: value.slug.trim(),
    // Empty optional text: send nothing rather than ""
    shortDescription: value.shortDescription.trim() || undefined,
    description: value.description.trim() || undefined,
    specs: textToSpecs(value.specsText),
    isFeatured: value.isFeatured,
    isActive: value.isActive,
  }
}

export function toVariantInput(value: VariantFormValue): VariantInput {
  return {
    sku: value.sku.trim().toUpperCase(),
    name: value.name.trim(),
    color: value.color.trim() || undefined,
    storage: value.storage.trim() || undefined,
    price: Number(value.price),
    salePrice: value.salePrice === '' ? null : Number(value.salePrice),
    stock: Number(value.stock),
  }
}
