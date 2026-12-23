import { test } from 'node:test'
import assert from 'node:assert/strict'
import ru from '../src/i18n/locales/ru.ts'
import lv from '../src/i18n/locales/lv.ts'
import en from '../src/i18n/locales/en.ts'
import { pickLocalizedField } from '../src/i18n/fields.ts'

function flatten(value: Record<string, unknown>, prefix = ''): Record<string, string> {
  return Object.fromEntries(Object.entries(value).flatMap(([key, child]) => {
    const name = prefix ? `${prefix}.${key}` : key
    return typeof child === 'string' ? [[name, child]] : Object.entries(flatten(child as Record<string, unknown>, name))
  }))
}
test('Every interface message is present and nonempty in all three languages', () => {
  const source = flatten(ru)
  for (const messages of [lv, en]) {
    const flat = flatten(messages)
    assert.deepEqual(Object.keys(flat).sort(), Object.keys(source).sort())
    for (const [key, value] of Object.entries(flat)) assert.ok(value.trim(), key)
  }
})
test('LV and EN use the Latin spelling of the expert name', () => {
  for (const messages of [lv, en]) {
    assert.equal(messages.siteLayout.expertName, 'Jelena Zaharova')
    assert.equal(messages.siteLayout.expertNameUppercase, 'JELENA ZAHAROVA')
    assert.equal(messages.siteLayout.monogramFirst + messages.siteLayout.monogramSecond, 'JZ')
    for (const [key, value] of Object.entries(flatten(messages))) if (!key.startsWith('language.')) assert.ok(!/[А-Яа-яЁё]/.test(value), key)
  }
})
test('API content uses the chosen language and supports old API responses', () => {
  const item = { title: 'Original', title_ru: 'Русский', title_lv: 'Latviski', title_en: 'English' }
  assert.equal(pickLocalizedField(item, 'title', 'ru'), 'Русский')
  assert.equal(pickLocalizedField(item, 'title', 'lv'), 'Latviski')
  assert.equal(pickLocalizedField(item, 'title', 'en'), 'English')
  for (const missing of [undefined, null, '', '  ']) {
    assert.equal(pickLocalizedField({ ...item, title_lv: missing }, 'title', 'lv'), 'Русский')
  }
  assert.equal(pickLocalizedField({ title: 'Legacy' }, 'title', 'en'), 'Legacy')
  assert.equal(pickLocalizedField({ title: 'Legacy', title_ru: '', title_en: '' }, 'title', 'en'), 'Legacy')
})
