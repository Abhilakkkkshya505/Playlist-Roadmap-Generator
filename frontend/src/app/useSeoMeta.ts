import { useEffect } from 'react'

interface SeoMeta {
  title: string
  description: string
  canonicalPath?: string
  noIndex?: boolean
}

const BASE_URL = 'https://playlist-roadmap-generator.vercel.app'

export function useSeoMeta({ title, description, canonicalPath, noIndex }: SeoMeta) {
  useEffect(() => {
    document.title = title

    const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, key)
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    setMeta('name', 'description', description)
    setMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow')
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)

    if (canonicalPath) {
      let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
      if (!link) {
        link = document.createElement('link')
        link.setAttribute('rel', 'canonical')
        document.head.appendChild(link)
      }
      link.setAttribute('href', `${BASE_URL}${canonicalPath}`)
    }
  }, [title, description, canonicalPath, noIndex])
}
