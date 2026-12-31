const CAT_ORDER = [
  { id: "weapon", ru: "Оружие", icon: "⚔️" },
  { id: "armor", ru: "Броня", icon: "🛡️" },
  { id: "accessory", ru: "Аксессуары", icon: "💍" },
  { id: "potion", ru: "Зелья", icon: "🧪" },
  { id: "buff", ru: "Баффы", icon: "✨" },
  { id: "ammo", ru: "Боеприпасы", icon: "🏹" },
  { id: "minion", ru: "Миньоны и турели", icon: "🐉" },
  { id: "support", ru: "Поддержка", icon: "🎒" },
];
const CLS_COLOR = { melee: "#f7768e", ranged: "#e0af68", magic: "#bb9af7", summon: "#9ece6a", rogue: "#7dcfff" };
const ACT_RU = { "Pre-Hardmode": "Дохардмод", Hardmode: "Хардмод", "Post-Moon Lord": "После Лунного лорда" };

let data = null;
let activeClass = "all";

const $ = (id) => document.getElementById(id);

function wikiUrl(name) {
  return "https://calamitymod.wiki.gg/wiki/" + encodeURIComponent(name.replace(/ /g, "_"));
}

function openModal(item, stageRu, clsRu) {
  $("modalName").textContent = item.name;
  $("modalMeta").textContent =
    (CAT_RU(item) || item.cat) + " · этап: " + stageRu + (clsRu ? " · класс: " + clsRu : "");
  $("modalHow").textContent = item.how;
  $("modalWiki").href = wikiUrl(item.name);
  $("modal").hidden = false;
}

function CAT_RU(item) {
  const g = CAT_ORDER.find((c) => c.id === item.cat);
  return g ? g.ru : item.cat;
}

// Potions live in the buff category in the data; split them out for display.
function groupItems(items) {
  const byCat = {};
  for (const it of items) {
    const cat = /Potion$/.test(it.name) ? "potion" : it.cat;
    (byCat[cat] = byCat[cat] || []).push(it);
  }
  const groups = [];
  for (const c of CAT_ORDER) {
    const list = byCat[c.id];
    if (list && list.length) groups.push({ ...c, items: list });
  }
  return groups;
}

function itemChip(item, stageRu, cls) {
  const el = document.createElement("button");
  el.className = "chip cat-" + item.cat;
  if (activeClass === "all" && cls) {
    const badge = document.createElement("span");
    badge.className = "cls";
    badge.style.background = CLS_COLOR[cls.id] || "#888";
    badge.textContent = cls.ru[0];
    el.appendChild(badge);
  }
  el.appendChild(document.createTextNode(item.name));
  el.addEventListener("click", () => openModal(item, stageRu, cls ? cls.ru : ""));
  return el;
}

function renderAdvisor(stage, cls) {
  const rows = data.advisorExtra.filter((a) => a.stage === stage.id);
  if (!rows.length) return "";
  let html = '<div class="advisor"><h4>Советы Этерна-советника</h4>';
  for (const r of rows) {
    const adv = r.advice;
    const lists = [];
    if (cls === "all" || cls === "melee") lists.push(["Мечник", adv.melee]);
    if (cls === "all" || cls === "ranged") lists.push(["Стрелок", adv.ranged]);
    if (cls === "all" || cls === "magic") lists.push(["Маг", adv.magic]);
    if (cls === "all" || cls === "summon") lists.push(["Призыватель", adv.summon]);
    if (cls === "all" || cls === "rogue") lists.push(["Разбойник", adv.rogue]);
    lists.push(["Движение", adv.movement]);
    lists.push(["Бой", adv.combat]);
    html += '<div class="advRow"><b>' + r.boss + "</b><ul>" +
      lists.filter(([, v]) => v && v.length).map(([k, v]) => "<li><i>" + k + ":</i> " + v.join(", ") + "</li>").join("") +
      "</ul></div>";
  }
  return html + "</div>";
}

function renderFargo(stage) {
  const rows = data.fargo.filter((f) => f.stage === stage.id);
  if (!rows.length) return "";
  let html = '<div class="fargo"><h4>Fargo\'s Souls</h4>';
  for (const r of rows) {
    html += "<div class=\"fargoRow\"><b>" + r.boss + "</b> — " + r.how +
      (r.drops ? " <span class=\"drops\">Дроп: " + r.drops + "</span>" : "") + "</div>";
  }
  return html + "</div>";
}

function renderStage(stage) {
  const card = document.createElement("section");
  card.className = "stage";
  const head = document.createElement("div");
  head.className = "stageHead";
  head.innerHTML = "<h3>" + stage.ru + "</h3><p class=\"gate\">" + stage.gate + "</p>";
  card.appendChild(head);

  const classes = activeClass === "all" ? data.classes : data.classes.filter((c) => c.id === activeClass);
  for (const c of classes) {
    const items = stage.items[c.id] || [];
    if (!items.length) continue;
    const groups = groupItems(items);
    for (const g of groups) {
      const box = document.createElement("div");
      box.className = "group";
      const h = document.createElement("h4");
      h.innerHTML = "<span class=\"gicon\">" + g.icon + "</span> " + g.ru + " <span class=\"count\">" + g.items.length + "</span>";
      box.appendChild(h);
      const chips = document.createElement("div");
      chips.className = "chips";
      for (const it of g.items) chips.appendChild(itemChip(it, stage.ru, c));
      box.appendChild(chips);
      card.appendChild(box);
    }
  }
  card.insertAdjacentHTML("beforeend", renderFargo(stage) + renderAdvisor(stage, activeClass));
  return card;
}

function render() {
  const main = $("stages");
  main.innerHTML = "";
  let act = null;
  for (const stage of data.stages) {
    if (stage.act !== act) {
      act = stage.act;
      const h = document.createElement("h2");
      h.className = "act";
      h.textContent = ACT_RU[act] || act;
      main.appendChild(h);
    }
    main.appendChild(renderStage(stage));
  }
}

function renderTabs() {
  const nav = $("classTabs");
  nav.innerHTML = "";
  const tabs = [{ id: "all", ru: "Все" }].concat(data.classes);
  for (const t of tabs) {
    const b = document.createElement("button");
    b.textContent = t.ru;
    b.className = t.id === activeClass ? "tab on" : "tab";
    b.addEventListener("click", () => { activeClass = t.id; renderTabs(); render(); });
    nav.appendChild(b);
  }
}

fetch("/data.json").then((r) => r.json()).then((j) => {
  data = j;
  renderTabs();
  render();
});

$("modalClose").addEventListener("click", () => { $("modal").hidden = true; });
$("modal").addEventListener("click", (e) => { if (e.target === $("modal")) $("modal").hidden = true; });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("modal").hidden = true; });