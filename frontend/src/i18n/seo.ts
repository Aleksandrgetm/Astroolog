import { i18n } from './index'
import { basePath, languagePath, localeFromPath, locales } from './urls'
import { content } from '../stores/content'
const configured = import.meta.env.VITE_SITE_URL?.replace(/\/$/, '')
function origin() { return configured || window.location.origin }
function meta(key: string, content: string, property = false) {
  const attr = property ? 'property' : 'name'
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.append(el) }
  el.content = content
}
function link(rel: string, href: string, lang?: string) {
  const el = document.createElement('link'); el.rel = rel; el.href = href
  if (lang) el.hreflang = lang
  el.dataset.pageSeo = ''; document.head.append(el)
}
function schema(data: object, id?: string) {
  const el = document.createElement('script'); el.type = 'application/ld+json'; el.dataset.pageSeo = ''
  if (id) { document.getElementById(id)?.remove(); el.id = id }
  el.textContent = JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')
  document.head.append(el)
}
// One entity for all languages and pages; only facts already published on the site.
const personId = () => origin() + '/#person'
function person(image: string) {
  const t = i18n.global.t, { telegram_url, phone, email } = content.settings
  return {
    '@type': 'Person', '@id': personId(), name: t('siteLayout.expertName'),
    alternateName: localeFromPath(window.location.pathname) === 'ru' ? 'Jelena Zaharova' : 'Елена Захарова',
    url: origin() + languagePath('/about', localeFromPath(window.location.pathname)), image,
    jobTitle: t('siteLayout.numerologistCoach').split('·').map(part => part.trim().toLocaleLowerCase()),
    ...(phone && { telephone: phone.replace(/[^+0-9]/g, '') }), ...(email && { email }),
    ...(telegram_url && { sameAs: [telegram_url] }),
  }
}
export function setServiceSchema(service: { name: string; description: string; path: string; image: string; offers: { name: string; price: number; code: string }[] }) {
  const locale = localeFromPath(window.location.pathname)
  schema({
    '@type': 'Service', name: service.name, description: service.description,
    url: origin() + languagePath(service.path, locale), image: new URL(service.image, origin()).href,
    provider: { '@type': 'Person', '@id': personId(), name: i18n.global.t('siteLayout.expertName'), url: origin() + languagePath('/about', locale) },
    offers: service.offers.map(offer => ({ '@type': 'Offer', name: offer.name, price: (offer.price / 100).toFixed(2), priceCurrency: 'EUR', url: `${origin()}${languagePath(service.path, locale)}#${offer.code}` })),
  }, 'service-schema')
}
export function setPageMeta(title: string, description: string, appendExpert = true, noindex = false, socialImage?: {path: string; width: number; height: number; alt: string}) {
  const path = window.location.pathname, base = basePath(path), locale = localeFromPath(path)
  const url = origin() + languagePath(base, locale), image = origin() + (socialImage?.path || '/images/optimized/og-cover.jpg')
  document.documentElement.lang = locale
  document.title = appendExpert ? `${title} — ${i18n.global.t('siteLayout.expertName')}` : title
  meta('description', description)
  meta('robots', noindex || ['/privacy','/cookies','/terms'].includes(base) ? 'noindex, follow' : 'index, follow')
  document.head.querySelectorAll('[data-page-seo], link[rel="canonical"], link[rel="alternate"][hreflang]').forEach(el => el.remove())
  link('canonical', url)
  for (const lang of locales) link('alternate', origin() + languagePath(base, lang), lang)
  link('alternate', origin() + languagePath(base, 'ru'), 'x-default')
  const ogLocales = { ru: 'ru_RU', lv: 'lv_LV', en: 'en_GB' }
  for (const [key, value] of Object.entries({title:document.title, description, type:'website', url, image, 'image:width':String(socialImage?.width || 1200), 'image:height':String(socialImage?.height || 630), 'image:alt':socialImage?.alt || i18n.global.t('siteLayout.expertName'), locale:ogLocales[locale]})) meta(`og:${key}`, value, true)
  document.head.querySelectorAll('meta[property="og:locale:alternate"]').forEach(el=>el.remove())
  for (const lang of locales.filter(l=>l!==locale)) { const el=document.createElement('meta');el.setAttribute('property','og:locale:alternate');el.content=ogLocales[lang];document.head.append(el) }
  for (const [key,value] of Object.entries({card:'summary_large_image',title:document.title,description,image})) meta(`twitter:${key}`,value)
  if(import.meta.env.VITE_GOOGLE_SITE_VERIFICATION) meta('google-site-verification',import.meta.env.VITE_GOOGLE_SITE_VERIFICATION)
  if (base === '/') schema({ '@graph': [
    { '@type': 'WebSite', '@id': origin() + '/#website', url: origin() + '/', name: i18n.global.t('siteLayout.expertName'), inLanguage: [...locales], publisher: { '@id': personId() } },
    person(image),
  ] })
  if (base === '/about') schema({ '@type': 'ProfilePage', url, inLanguage: locale, mainEntity: person(image) })
}
export function setBreadcrumbs(items: {name:string;path:string}[]) {
  const locale = localeFromPath(window.location.pathname)
  schema({ '@type': 'BreadcrumbList', itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: origin() + languagePath(item.path, locale) })) }, 'breadcrumbs-schema')
}
