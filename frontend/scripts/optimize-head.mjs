import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]

// The page is complete without JavaScript, so the app starts once it has been shown,
// or at the first interaction. Pages that open with a form start the app at once.
function deferApp(html) {
  const script = html.match(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/)
  if (!script) throw Error('Entry script not found')
  const modules = [...html.matchAll(/<link rel="modulepreload"[^>]*>/g)].map(m => m[0])
  if (/<main[\s\S]*<form/.test(html) && !html.includes('service-detail')) return html
  for (const tag of modules) html = html.replace(tag, '')
  const boot = `(()=>{let started;const events=['pointerdown','touchstart','keydown','focusin'];const start=()=>{if(started)return;started=1;events.forEach(e=>removeEventListener(e,start,true));${JSON.stringify(modules.map(tag => attribute(tag, 'href')))}.forEach(href=>{const l=document.createElement('link');l.rel='modulepreload';l.crossOrigin='';l.href=href;document.head.append(l)});import(${JSON.stringify(script[1])})};events.forEach(e=>addEventListener(e,start,{capture:true,passive:true}));addEventListener('load',()=>{try{new PerformanceObserver(()=>requestAnimationFrame(()=>setTimeout(start,100))).observe({type:'paint',buffered:true})}catch{start()}});setTimeout(start,4000)})()`
  return html.replace(script[0], () => `<script>${boot}</script>`)
}

/** a prerendered page readable before any other request finishes:
 * CSS is inlined, the main image and text fonts are preloaded, the app waits for them.
 */
export async function optimizeHead(html, { root, template, fonts }) {
  const css = [], entry = new Set([...template.matchAll(/<link rel="stylesheet"[^>]*href="([^"]+)"/g)].map(m => m[1]))
  const links = [...html.matchAll(/<link rel="stylesheet"[^>]*>/g)].map(m => m[0])
  for (const tag of links) {
    const href = attribute(tag, 'href')
    if (!href?.startsWith('/assets/')) throw Error('Unexpected stylesheet: ' + tag)
    css.push((await readFile(resolve(root, '.' + href), 'utf8')).trim())
    // Vite re-requests the CSS of lazy chunks unless its link exists, so keep it without blocking render.
    html = html.replace(tag, entry.has(href) ? '' : `<link rel="stylesheet" crossorigin href="${href}" media="print" onload="this.media='all'">`)
  }
  if (css.some(text => /<\/style/i.test(text))) throw Error('CSS cannot be inlined')
  html = deferApp(html)
  const hero = html.match(/<img[^>]*fetchpriority="high"[^>]*>/)?.[0]
  const srcset = hero && attribute(hero, 'srcset')
  const preload = [
    hero && `<link rel="preload" as="image" fetchpriority="high" href="${attribute(hero, 'src')}"${srcset ? ` imagesrcset="${srcset}" imagesizes="${attribute(hero, 'sizes')}"` : ''}>`,
    ...fonts.map(href => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${href}">`),
  ].filter(Boolean).join('')
  // A replacer function keeps "$" in CSS literal.
  return html.replace('</title>', () => `</title>${preload}<style data-inline-css>${css.join('\n')}</style>`)
}
