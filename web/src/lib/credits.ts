import { useQuery } from '@tanstack/react-query'

// One real photo from Wikimedia Commons (public/images/photos/credits.json,
// written by scripts/fetch-commons-photos.mjs)
export type PhotoCredit = {
  slug: string
  file: string // e.g. /images/photos/iphone-17.jpg
  title: string // Commons file name, "File:..."
  author: string
  license: string // e.g. "CC BY-SA 4.0", "CC0"
  licenseUrl: string
  sourceUrl: string
}

// A static file served by the web app itself, not by the API
export function usePhotoCredits() {
  return useQuery({
    queryKey: ['photo-credits'],
    queryFn: async () => {
      const res = await fetch('/images/photos/credits.json')
      if (!res.ok) throw new Error(`credits.json: ${res.status}`)
      return (await res.json()) as PhotoCredit[]
    },
    staleTime: Infinity, // only changes with a new deployment
  })
}
