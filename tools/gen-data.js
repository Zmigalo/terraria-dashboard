// Generates data.json for the dashboard from wiki cargo data + Fargo wiki pages.
// Sources: C:\Temp\opencode\classsetups.json, fargo-bosses.wiki, fargo-eternity-advisor.wiki
const fs = require('fs')

const ROWS = JSON.parse(fs.readFileSync('C:\\Temp\\opencode\\classsetups.json', 'utf8'))
const ADVISOR = fs.readFileSync('C:\\Temp\\opencode\\fargo-eternity-advisor.wiki', 'utf8')
const ICONS = {
  ...JSON.parse(fs.readFileSync('C:\\OpenCode\\Terraria\\dashboard\\tools\\iconmap.json', 'utf8')),
  ...JSON.parse(fs.readFileSync('C:\\OpenCode\\Terraria\\dashboard\\tools\\iconmap-extra.json', 'utf8')),
}

const CLASSES = [
  { id: 'melee', ru: 'Мечник' },
  { id: 'ranged', ru: 'Стрелок' },
  { id: 'magic', ru: 'Маг' },
  { id: 'summon', ru: 'Призыватель' },
  { id: 'rogue', ru: 'Разбойник' },
]

const STAGES = [
  { id: 'pre-boss', act: 'Pre-Hardmode', ru: 'До первого босса', gate: 'Старт. Первый босс на выбор: King Slime, Deerclops, Eye of Cthulhu или Brain of Cthulhu' },
  { id: 'pre-evil1', act: 'Pre-Hardmode', ru: 'После первого босса, до Злого биома', gate: 'Первый босс повержен, Злой биом ещё не зачищен' },
  { id: 'pre-evil2', act: 'Pre-Hardmode', ru: 'После первого Злого биома', gate: 'Первый Злой биом зачищен' },
  { id: 'pre-skeletron', act: 'Pre-Hardmode', ru: 'До Skeletron', gate: 'Подготовься к Skeletron' },
  { id: 'pre-wof', act: 'Pre-Hardmode', ru: 'До Wall of Flesh', gate: 'Финал Pre-Hardmode: Wall of Flesh' },
  { id: 'pre-mech', act: 'Hardmode', ru: 'Hardmode до механик', gate: 'Мир в Hardmode, механические боссы ещё живы' },
  { id: 'post-mech1', act: 'Hardmode', ru: 'После первой механики', gate: 'Один механический босс повержен' },
  { id: 'post-mech2', act: 'Hardmode', ru: 'После двух механик', gate: 'Два механических босса повержены' },
  { id: 'pre-plantera', act: 'Hardmode', ru: 'До Plantera', gate: 'Три механики повержены, ищи Plantera' },
  { id: 'pre-golem', act: 'Hardmode', ru: 'До Golem', gate: 'Plantera повержена, Jungle Temple открыт' },
  { id: 'post-golem', act: 'Hardmode', ru: 'После Golem', gate: 'Golem повержен' },
  { id: 'pre-lunar', act: 'Hardmode', ru: 'До лунных событий', gate: 'Готовься к лунным событиям' },
  { id: 'pre-moonlord', act: 'Hardmode', ru: 'До Moon Lord', gate: 'Лунные события пройдены' },
  { id: 'pre-provi', act: 'Post-Moon Lord', ru: 'До Providence', gate: 'Moon Lord повержен' },
  { id: 'pre-polter', act: 'Post-Moon Lord', ru: 'До Polterghast', gate: 'Providence повержена' },
  { id: 'pre-dog', act: 'Post-Moon Lord', ru: 'До Devourer of Gods', gate: 'Polterghast повержен' },
  { id: 'pre-yharon', act: 'Post-Moon Lord', ru: 'До Yharon', gate: 'Devourer of Gods повержен' },
  { id: 'pre-scal-exo', act: 'Post-Moon Lord', ru: 'До Calamitas и Exo Mechs', gate: 'Yharon повержена' },
  { id: 'pre-exo', act: 'Post-Moon Lord', ru: 'До Exo Mechs', gate: 'Calamitas (клон) повержена' },
  { id: 'pre-scal', act: 'Post-Moon Lord', ru: 'До Supreme Calamitas', gate: 'Exo Mechs повержены' },
  { id: 'endgame', act: 'Post-Moon Lord', ru: 'Финал: Терминус', gate: 'Supreme Calamitas повержена, финальный контент' },
]

const CLASS_MAP = {
  melee: ['melee'], ranged: ['ranged'], magic: ['magic'], summon: ['summon'], rogue: ['rogue'],
  all: ['melee', 'ranged', 'magic', 'summon', 'rogue'],
  'all-but-summoner': ['melee', 'ranged', 'magic', 'rogue'],
  'all-but-stealth': ['melee', 'ranged', 'magic', 'summon'],
  'all-but-summoner-stealth': ['melee', 'ranged', 'magic'],
}

const CAT_MAP = {
  weapon: 'weapon', weaponSpam: 'weapon', weaponStealth: 'weapon', weaponSummon: 'weapon',
  armor: 'armor',
  accessoryDefense: 'accessory', accessoryGeneral: 'accessory', accessoryMobility: 'accessory',
  accessoryMobilityPrimary: 'accessory', accessoryOffense: 'accessory', accessorGeneral: 'accessory',
  accessorySpam: 'accessory', accessoryStealth: 'accessory',
  buff: 'buff', buffDefense: 'buff', buffGeneral: 'buff', buffMobility: 'buff', buffOffense: 'buff',
  support: 'support', ammo: 'ammo', minions: 'minion', sentries: 'sentry',
}

const HOW = {
  weapon: s => `Оружие этапа «${s.ru}». Выпадает с боссов этапа или крафтится из его материалов.`,
  armor: s => `Броня этапа «${s.ru}». Крафтится из слитков и материалов этапа.`,
  accessory: s => `Аксессуар этапа «${s.ru}». Дроп с боссов, находка или крафт этапа.`,
  buff: s => `Зелье или бафф этапа «${s.ru}». Крафтится или покупается у торговцев.`,
  support: s => `Вспомогательный предмет этапа «${s.ru}».`,
  ammo: s => `Боеприпасы этапа «${s.ru}». Крафтятся или покупаются.`,
  minion: s => `Оружие призывателя этапа «${s.ru}». Дроп с боссов или крафт.`,
  sentry: s => `Турель этапа «${s.ru}». Крафт или дроп.`,
}

// Exact acquisition notes for famous items, overriding the template.
const OVERRIDES = {
  'Auric Tesla armor': 'Финальная броня: крафт из слитков и материалов Supreme Calamitas и Экзо-мехов.',
  'Sigil of Calamitas': 'Крайний аксессуар: крафт из материалов Supreme Calamitas.',
  'Exoblade': 'Оружие этапа Экзо-мехов: дроп с Экзо-мехов.',
  'Genesis': 'Оружие endgame: крафт из материалов финальных боссов.',
  'Tarragon armor': 'Броня из Таррагон-материалов: дроп с боссов Pre-Hardmode этапа.',
  'The Absorber': 'Крайний аксессуар endgame этапа.',
  'Cosmic Immaterializer': 'Крайний аксессуар endgame этапа.',
  'Draedon\'s Heart': 'Крайний аксессуар endgame этапа.',
}

const FARGO = [
  { stage: 'pre-boss', boss: 'Trojan Squirrel', how: 'Призывается Squirrel Coat of Arms в любом месте и время.', drops: 'Trojan Horsie, Trojan Squirrel Mask' },
  { stage: 'pre-boss', boss: 'Cursed Coffin', how: 'Urn of Souls в пирамиде, генерируемой при создании мира.', drops: 'Cursed Flames, Coffin Accessory' },
  { stage: 'pre-evil1', boss: 'Tyrantlion', how: 'Спавнится в песчаную бурю или призывается Portable Ant Colony.', drops: 'Antlion accessories' },
  { stage: 'pre-evil1', boss: 'Escarghost', how: 'Спавнится в метель или призывается Slimy Branch.', drops: 'Snail accessories' },
  { stage: 'pre-evil2', boss: 'Dragon Snatcher', how: 'Живёт в Snatcher Den в подземных джунглях или призывается Dragon Seed.', drops: 'Dragon Snatcher accessories' },
  { stage: 'pre-wof', boss: 'Deviantt', how: 'Призывается Deviantt\'s Curse в любом месте и время.', drops: 'Deviating Energy — материал фьюжн-аксессуаров Eternity Mode' },
  { stage: 'post-mech1', boss: 'Banished Baron', how: 'Mechanical Lure, брошенный в океане под водой.', drops: 'Banished accessories' },
  { stage: 'pre-plantera', boss: 'Lifelight', how: 'Crystalline Effigy в Holy биоме днём.', drops: 'Lifelight accessories' },
  { stage: 'endgame', boss: 'Eridanus, Champion of Cosmos', how: 'Sigil of Champions в космосе.', drops: 'Eridanium, Force of Cosmos, Eridanus armor' },
  { stage: 'endgame', boss: 'Abominationn', how: 'Abominationn\'s Curse в любом месте.', drops: 'Abominable Energy — материал сильных фьюжн-аксессуаров' },
  { stage: 'endgame', boss: 'Mutant', how: 'Abominationn Voodoo Doll в лаву или Mutant\'s Curse.', drops: 'Eternal Energy — для Soul of Eternity, True Mutant armor' },
  { stage: 'endgame', boss: 'Champion of Timber', how: 'Sigil of Champions в Forest днём.', drops: 'Force of Timber' },
  { stage: 'endgame', boss: 'Champion of Terra', how: 'Sigil of Champions в Underground.', drops: 'Force of Terra' },
  { stage: 'endgame', boss: 'Champion of Earth', how: 'Sigil of Champions в Underworld.', drops: 'Force of Earth' },
  { stage: 'endgame', boss: 'Champion of Nature', how: 'Sigil of Champions в Ice биоме в Underground.', drops: 'Force of Nature' },
  { stage: 'endgame', boss: 'Champion of Life', how: 'Sigil of Champions в Hallow днём.', drops: 'Force of Life' },
  { stage: 'endgame', boss: 'Champion of Death', how: 'Sigil of Champions в Evil биоме ночью.', drops: 'Force of Death' },
  { stage: 'endgame', boss: 'Champion of Spirit', how: 'Sigil of Champions в Desert в Underground.', drops: 'Force of Spirit' },
  { stage: 'endgame', boss: 'Champion of Will', how: 'Sigil of Champions в Ocean.', drops: 'Force of Will' },
  { stage: 'endgame', boss: 'Matthew', how: 'Шляпа Deviantt, только Eternity Mode: спавнится на поверхности после Deviantt.', drops: 'Deviantt\'s Gift' },
]

// Eternity Advisor gear suggestions: parse table rows.
function parseAdvisor() {
  const text = ADVISOR.replace(/\r\n/g, '\n')
  const out = []
  for (const row of text.split('\n|-')) {
    const m = row.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/)
    if (!m) continue
    const boss = (m[2] || m[1]).trim()
    let idx = row.indexOf("'''Movement:'''")
    if (idx === -1) idx = row.indexOf("'''Combat:'''")
    if (idx === -1) continue
    const cell = row.slice(idx)
    const pick = label => {
      const mm = cell.match(new RegExp("'''" + label + ":'''([\\s\\S]*?)(?:<br/>|\\n|$)"))
      if (!mm) return []
      return [...mm[1].matchAll(/\{\{item\|([^}|]+)\}\}/g)].map(x => x[1].trim())
    }
    out.push({
      boss,
      movement: pick('Movement'),
      combat: pick('Combat'),
      melee: pick('Melee'), ranged: pick('Ranged'), magic: pick('Magic'),
      summon: pick('Summon'), rogue: pick('Rogue'),
    })
  }
  return out
}

const ADVISOR_STAGE = {
  'King Slime': 'pre-boss', 'Deerclops': 'pre-boss',
  'Eye of Cthulhu': 'pre-evil1',
  'Brain of Cthulhu': 'pre-evil2', 'Eater of Worlds': 'pre-evil2', 'Queen Bee': 'pre-evil2',
  'Skeletron': 'pre-skeletron', 'Wall of Flesh': 'pre-wof',
  'Queen Slime': 'pre-mech',
  'The Destroyer': 'post-mech1', 'Skeletron Prime': 'post-mech1', 'The Twins': 'post-mech1',
  'Plantera': 'pre-plantera', 'Golem': 'pre-golem', 'Betsy': 'pre-golem',
  'Duke Fishron': 'post-golem', 'Empress of Light': 'pre-lunar',
  'Lunatic Cultist': 'pre-moonlord', 'Moon Lord': 'pre-moonlord',
}

// Cargo item cells sometimes carry raw wiki markup; pull the display name out.
function cleanName(s) {
  const t = String(s).trim()
  const link = t.match(/link=([^|\]]+)/)
  if (link) return link[1].trim()
  const last = t.lastIndexOf('[[')
  if (last >= 0) {
    const close = t.indexOf(']]', last)
    const inner = t.slice(last + 2, close >= 0 ? close : undefined)
    const parts = inner.split('|')
    return parts[parts.length - 1].trim()
  }
  return t
}

// Build stage -> items.
const byStage = {}
for (const s of STAGES) byStage[s.id] = {}
let dropped = 0
for (const row of ROWS) {
  if (row.p === 'test') { dropped++; continue }
  const cls = CLASS_MAP[row.c]
  const cat = CAT_MAP[row.ty]
  const stage = byStage[row.p]
  if (!cls || !cat || !stage) { dropped++; continue }
  const name = cleanName(row.i)
  for (const c of cls) {
    const list = stage[c] || (stage[c] = [])
    if (list.some(it => it.name === name)) continue
    list.push({
      name,
      cat,
      ty: row.ty,
      icon: ICONS[name] ? (ICONS[name].startsWith('/') ? 'https://calamitymod.wiki.gg' + ICONS[name] : ICONS[name]) : null,
      how: OVERRIDES[name] || HOW[cat](STAGES.find(s => s.id === row.p)),
    })
  }
}

const advisor = parseAdvisor()
const adviceByBoss = {}
for (const a of advisor) adviceByBoss[a.boss] = a

const fargo = FARGO.map(f => {
  const key = f.boss.split(',')[0].trim()
  return { ...f, advice: adviceByBoss[f.boss] || adviceByBoss[key] || null }
})
const advisorExtra = advisor
  .filter(a => !FARGO.some(f => f.boss === a.boss || f.boss.startsWith(a.boss + ',')))
  .map(a => ({ stage: ADVISOR_STAGE[a.boss] || 'endgame', boss: a.boss + ' (Eternity Mode)', advice: a }))

const data = {
  classes: CLASSES,
  stages: STAGES.map(s => ({ ...s, items: byStage[s.id] })),
  fargo,
  advisorExtra,
}

const usedOverrides = new Set()
for (const row of ROWS) if (OVERRIDES[cleanName(row.i)]) usedOverrides.add(cleanName(row.i))
const unused = Object.keys(OVERRIDES).filter(k => !usedOverrides.has(k))
console.log('overrides used=' + usedOverrides.size + '/' + Object.keys(OVERRIDES).length + ' unused=' + JSON.stringify(unused))
const out = 'C:\\OpenCode\\Terraria\\dashboard\\data.json'
fs.writeFileSync(out, JSON.stringify(data))
// data.js lets the page run from file:// without a server (fetch is blocked there).
fs.writeFileSync('C:\\OpenCode\\Terraria\\dashboard\\data.js', 'window.DATA = ' + JSON.stringify(data) + ';')
const total = data.stages.reduce((n, s) => n + Object.values(s.items).reduce((m, l) => m + l.length, 0), 0)
console.log('rows=' + ROWS.length + ' dropped=' + dropped + ' items=' + total + ' advisor=' + advisor.length + ' bytes=' + fs.statSync(out).size)
const missingIcons = new Set()
for (const s of data.stages) for (const l of Object.values(s.items)) for (const it of l) if (!it.icon) missingIcons.add(it.name)
console.log('icons missing=' + missingIcons.size + (missingIcons.size ? ' ' + JSON.stringify([...missingIcons]) : ''))
for (const s of data.stages) {
  const counts = Object.entries(s.items).map(([c, l]) => c + ':' + l.length).join(' ')
  console.log(s.id.padEnd(14) + counts)
}