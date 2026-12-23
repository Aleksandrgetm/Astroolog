import type { SiteLocale } from './urls'
// Search titles/descriptions for the stable service codes. Visible names stay in the catalog;
// services without an entry use their catalog title and short description.
export const serviceSeo: Record<SiteLocale, Record<string, { title: string; description: string } | undefined>> = {
  ru: {
    'first-step': { title: 'Бесплатная встреча с нумерологом', description: 'Познакомься с собой: бесплатная онлайн-встреча с нумерологом и женским коучем. Обсудим запрос и выберем подходящий формат — разбор или коучинг.' },
    'personal-matrix': { title: 'Нумерологический разбор по дате рождения', description: 'Моя матрица возможностей: отдельный нумерологический разбор личности, финансов, отношений или детской матрицы. По желанию — онлайн-встреча.' },
    'full-matrix': { title: 'Полный нумерологический разбор', description: 'Полный нумерологический разбор шести сфер: личность, предназначение, деньги, отношения, здоровье и дети. Можно выбрать формат с онлайн-встречами.' },
    'path-to-self': { title: 'Коучинг для женщин онлайн', description: 'Путь к себе: женский коучинг онлайн — отдельная встреча или сопровождение, чтобы перевести понимание себя в реальные изменения.' },
  },
  lv: {
    'first-step': { title: 'Bezmaksas tikšanās ar numeroloģi', description: 'Iepazīsti sevi: bezmaksas tiešsaistes tikšanās ar numeroloģi un sieviešu kouču. Pārrunāsim tavu jautājumu un izvēlēsimies piemērotu formātu.' },
    'personal-matrix': { title: 'Numeroloģiskā analīze pēc dzimšanas datuma', description: 'Mana iespēju matrica: atsevišķa personības, finanšu, attiecību vai bērna matricas numeroloģiskā analīze. Pēc izvēles — tiešsaistes tikšanās.' },
    'full-matrix': { title: 'Pilna numeroloģiskā analīze', description: 'Pilna numeroloģiskā analīze sešās jomās: personība, aicinājums, nauda, attiecības, veselība un bērni. Pieejams formāts ar tiešsaistes tikšanām.' },
    'path-to-self': { title: 'Koučings sievietēm tiešsaistē', description: 'Ceļš pie sevis: koučings sievietēm tiešsaistē — atsevišķa tikšanās vai ilgāks atbalsts, lai sevis izpratni pārvērstu reālās pārmaiņās.' },
  },
  en: {
    'first-step': { title: 'Free introduction with a numerologist', description: 'Get to know yourself: a free online introduction with a numerologist and women’s coach. We discuss your question and choose a suitable format.' },
    'personal-matrix': { title: 'Date-of-birth numerology reading', description: 'My matrix of possibilities: an individual numerology reading on personality, finances, relationships or a child’s matrix. Optional online meeting.' },
    'full-matrix': { title: 'Full numerology reading', description: 'A full numerology reading of six areas: personality, purpose, money, relationships, health and children. A format with online sessions is available.' },
    'path-to-self': { title: 'Online coaching for women', description: 'The path to yourself: online coaching for women — a single session or ongoing support to turn self-understanding into real changes.' },
  },
}
