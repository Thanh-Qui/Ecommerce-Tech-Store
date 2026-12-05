import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { formatPrice } from '../lib/format.ts'
import type { Category, ProductListItem } from '../lib/types.ts'
import CategoryIcon from './CategoryIcon.tsx'
import { ChevronLeftIcon, ChevronRightIcon } from './Icons.tsx'

type Props = {
  categories: Category[]
  slides: ProductListItem[] // featured products shown in the slider
}

// Background of each slide, used in turn
const SLIDE_COLORS = [
  'from-brand-600 via-brand-500 to-rose-400',
  'from-slate-900 via-slate-800 to-brand-800',
  'from-rose-600 via-brand-600 to-orange-500',
  'from-brand-800 via-brand-700 to-fuchsia-700',
]

// Small cards on the right: shortcuts into the catalog
const SHORTCUTS = [
  { title: 'Laptop cao cấp', text: 'Gaming, đồ hoạ, doanh nhân', to: '/san-pham?category=laptop&sort=price_desc' },
  { title: 'Phụ kiện chính hãng', text: 'Tai nghe, sạc, cáp', to: '/san-pham?category=phu-kien' },
  { title: 'Giá tốt nhất', text: 'Sắp xếp giá thấp đến cao', to: '/san-pham?sort=price_asc' },
]

const SLIDE_MS = 5000

// Top of the home page: category menu | product slider | shortcut cards
export default function HomeBanner({ categories, slides }: Props) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = slides.length

  // Move to the next slide every 5s, unless the mouse is over the slider
  useEffect(() => {
    if (paused || count < 2) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), SLIDE_MS)
    return () => clearInterval(timer) // stop the old timer when paused/count change or on unmount
  }, [paused, count])

  const go = (step: number) => setIndex((i) => (i + step + count) % count)
  const current = slides[index % Math.max(count, 1)]

  return (
    <section className="grid gap-4 lg:grid-cols-[220px_1fr] xl:grid-cols-[220px_1fr_240px]">
      {/* Category menu (desktop only: on phones the header strip does this job) */}
      <nav className="hidden rounded-2xl bg-white p-2 shadow-sm lg:block">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/san-pham?category=${category.slug}`}
            className="group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand-600"
          >
            <CategoryIcon slug={category.slug} className="size-5 text-slate-400 group-hover:text-brand-600" />
            <span className="flex-1">{category.name}</span>
            <ChevronRightIcon className="size-4 text-slate-300 group-hover:text-brand-600" />
          </Link>
        ))}
        <Link
          to="/san-pham"
          className="mt-1 flex items-center justify-center rounded-xl px-3 py-2.5 text-sm font-semibold text-brand-600 hover:bg-brand-50"
        >
          Xem tất cả sản phẩm
        </Link>
      </nav>

      {/* Slider */}
      <div
        className="relative min-h-64 overflow-hidden rounded-2xl shadow-sm sm:min-h-72"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {current ? (
          <Link
            key={current.id} // new key = React remounts the slide, replaying the fade-in
            to={`/san-pham/${current.slug}`}
            className={`flex h-full animate-fade items-center gap-4 bg-gradient-to-br px-14 py-8 text-white sm:px-16 sm:py-10 ${
              SLIDE_COLORS[index % SLIDE_COLORS.length]
            }`}
          >
            <div className="relative z-10 flex-1">
              <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
                {current.brand.name} · Nổi bật
              </span>
              <h2 className="mt-3 text-2xl font-extrabold leading-tight sm:text-4xl">{current.name}</h2>
              {current.shortDescription && (
                <p className="mt-2 line-clamp-2 max-w-md text-sm text-white/85 sm:text-base">
                  {current.shortDescription}
                </p>
              )}
              <p className="mt-4 text-sm text-white/80">
                Chỉ từ <span className="text-2xl font-bold text-white">{formatPrice(current.fromPrice)}</span>
              </p>
              <span className="mt-5 inline-block rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-brand-600 shadow transition hover:bg-brand-50">
                Mua ngay
              </span>
            </div>
            {current.thumbnailUrl && (
              <img
                src={current.thumbnailUrl}
                alt=""
                className="hidden w-48 shrink-0 drop-shadow-2xl sm:block md:w-60"
              />
            )}
          </Link>
        ) : (
          <div className="h-full min-h-64 animate-pulse bg-slate-200" />
        )}

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Ảnh trước"
              className="absolute left-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-slate-700 shadow hover:bg-white"
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Ảnh sau"
              className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-slate-700 shadow hover:bg-white"
            >
              <ChevronRightIcon />
            </button>
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Xem ${slide.name}`}
                  className={`h-1.5 rounded-full transition-all ${i === index ? 'w-6 bg-white' : 'w-1.5 bg-white/50'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Shortcut cards (wide screens only) */}
      <div className="hidden flex-col gap-4 xl:flex">
        {SHORTCUTS.map((card) => (
          <Link
            key={card.title}
            to={card.to}
            className="group flex flex-1 flex-col justify-center rounded-2xl bg-white p-4 shadow-sm transition hover:shadow-md"
          >
            <p className="font-semibold text-slate-900 group-hover:text-brand-600">{card.title}</p>
            <p className="mt-0.5 text-xs text-slate-500">{card.text}</p>
            <span className="mt-2 inline-flex items-center gap-0.5 text-xs font-semibold text-brand-600">
              Xem ngay <ChevronRightIcon className="size-3.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
