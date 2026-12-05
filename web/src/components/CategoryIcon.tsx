import type { SVGProps } from 'react'
import { BoxIcon, HeadphonesIcon, LaptopIcon, SmartphoneIcon, TabletIcon } from './Icons.tsx'

// Icon shown next to each category name, picked by the category slug from seed.sql.
// A new category without an entry here gets a plain box.
const ICONS: Record<string, (p: SVGProps<SVGSVGElement>) => React.JSX.Element> = {
  'dien-thoai': SmartphoneIcon,
  laptop: LaptopIcon,
  tablet: TabletIcon,
  'phu-kien': HeadphonesIcon,
}

export default function CategoryIcon({ slug, ...props }: { slug: string } & SVGProps<SVGSVGElement>) {
  const Icon = ICONS[slug] ?? BoxIcon
  return <Icon {...props} />
}
