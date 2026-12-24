import { useEffect } from 'react'

const DEFAULT_TITLE = 'UrbanCart — Design-forward essentials for everyday life'
const DEFAULT_DESCRIPTION =
  'UrbanCart is a curated storefront for design-forward audio, wearables, workspace, home and wellness essentials. Thoughtfully made, quietly beautiful.'

function setMeta(selector, attribute, value) {
  let element = document.head.querySelector(selector)
  if (!element) {
    element = document.createElement('meta')
    const [key, val] = selector.replace(/meta\[|\]/g, '').split('=')
    element.setAttribute(key, val.replace(/["']/g, ''))
    document.head.appendChild(element)
  }
  element.setAttribute(attribute, value)
}

/**
 * Page-level SEO for a client-rendered SPA: title, description, Open Graph
 * and Twitter tags. Usage: useDocumentMeta({ title, description, image }).
 */
export function useDocumentMeta({
  title,
  description = DEFAULT_DESCRIPTION,
  image,
  type = 'website',
} = {}) {
  useEffect(() => {
    document.title = title ? `${title} | UrbanCart` : DEFAULT_TITLE

    setMeta('meta[name="description"]', 'content', description)
    setMeta('meta[property="og:title"]', 'content', title ? `${title} | UrbanCart` : DEFAULT_TITLE)
    setMeta('meta[property="og:description"]', 'content', description)
    setMeta('meta[property="og:type"]', 'content', type)
    setMeta('meta[property="og:url"]', 'content', window.location.href)
    setMeta('meta[name="twitter:title"]', 'content', title ? `${title} | UrbanCart` : DEFAULT_TITLE)
    setMeta('meta[name="twitter:description"]', 'content', description)
    if (image) {
      setMeta('meta[property="og:image"]', 'content', image)
      setMeta('meta[name="twitter:image"]', 'content', image)
    }
  }, [title, description, image, type])
}

export { DEFAULT_DESCRIPTION, DEFAULT_TITLE }
