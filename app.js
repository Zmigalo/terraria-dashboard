const COLS = [
  { id: "weapon", ru: "Оружие", cats: ["weapon"] },
  { id: "armor", ru: "Броня / Основные средства передвижения", cats: ["armor"] },
  { id: "accessory", ru: "Аксессуары", cats: ["accessory"] },
  { id: "misc", ru: "Баффы / Зелья / Боеприпасы", cats: ["potion", "buff", "ammo", "minion", "sentry", "support"] },
];
const CAT_RU = {
  weapon: "Оружие", armor: "Броня", accessory: "Аксессуар", potion: "Зелье",
  buff: "Бафф", ammo: "Боеприпас", minion: "Миньон", sentry: "Турель", support: "Поддержка",
};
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
  const ic = $("modalIcon");
  if (item.icon) { ic.src = item.icon; ic.hidden = false; } else { ic.hidden = true; }
  $("modalMeta").textContent =
    (CAT_RU[item.cat] || item.cat) + " · этап: " + stageRu + (clsRu ? " · класс: " + clsRu : "");
  $("modalHow").textContent = item.how;
  $("modalWiki").href = wikiUrl(item.name);
  $("modal").hidden = false;
}

// Potions live in the buff category in the data; split them out for display.
function groupItems(items) {
  const byCat = {};
  for (const it of items) {
    const cat = /Potion$/.test(it.name) ? "potion" : it.cat;
    (byCat[cat] = byCat[cat] || []).push(it);
  }
  const groups = [];
  for (const col of COLS) {
    const list = [];
    for (const c of col.cats) if (byCat[c]) list.push(...byCat[c]);
    if (list.length) groups.push({ ...col, items: list });
  }
  return groups;
}

function itemRow(item, stageRu, cls) {
  const row = document.createElement("div");
  row.className = "irow";
  if (item.icon) {
    const img = document.createElement("img");
    img.src = item.icon;
    img.alt = "";
    img.loading = "lazy";
    img.addEventListener("error", () => img.remove());
    row.appendChild(img);
  }
  if (activeClass === "all" && cls) {
    const badge = document.createElement("span");
    badge.className = "cls";
    badge.style.background = CLS_COLOR[cls.id] || "#888";
    badge.textContent = cls.ru[0];
    row.appendChild(badge);
  }
  const a = document.createElement("a");
  a.className = "nm";
  a.href = "#";
  a.textContent = item.name;
  a.addEventListener("click", (e) => { e.preventDefault(); openModal(item, stageRu, cls ? cls.ru : ""); });
  row.appendChild(a);
  return row;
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
  const table = document.createElement("table");
  table.className = "guide";
  const thead = document.createElement("thead");
  const hr = document.createElement("tr");
  for (const col of COLS) {
    const th = document.createElement("th");
    th.textContent = col.ru;
    hr.appendChild(th);
  }
  thead.appendChild(hr);
  table.appendChild(thead);
  const tbody = document.createElement("tbody");
  const tr = document.createElement("tr");
  for (const col of COLS) {
    const td = document.createElement("td");
    for (const c of classes) {
      const items = stage.items[c.id] || [];
      const groups = groupItems(items).filter((g) => g.id === col.id);
      for (const g of groups) for (const it of g.items) td.appendChild(itemRow(it, stage.ru, c));
    }
    tr.appendChild(td);
  }
  tbody.appendChild(tr);
  table.appendChild(tbody);
  card.appendChild(table);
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