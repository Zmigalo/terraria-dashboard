const CAT_RU = {
  weapon: "Оружие", armor: "Броня", accessory: "Аксессуар", ammo: "Боеприпасы",
  buff: "Бафф", minion: "Миньон", sentry: "Турель", support: "Поддержка",
};
const ACT_RU = { "Pre-Hardmode": "Дохардмод", Hardmode: "Хардмод", "Post-Moon Lord": "После Лунного лорда" };

let data = null;
let activeClass = "all";

const $ = (id) => document.getElementById(id);

function wikiUrl(name) {
  return "https://calamitymod.wiki.gg/wiki/" + encodeURIComponent(name.replace(/ /g, "_"));
}

function openModal(item, stageRu) {
  $("modalName").textContent = item.name;
  $("modalMeta").textContent = (CAT_RU[item.cat] || item.cat) + " · этап: " + stageRu;
  $("modalHow").textContent = item.how;
  $("modalWiki").href = wikiUrl(item.name);
  $("modal").hidden = false;
}

function itemChip(item, stageRu) {
  const el = document.createElement("button");
  el.className = "chip cat-" + item.cat;
  el.textContent = item.name;
  el.addEventListener("click", () => openModal(item, stageRu));
  return el;
}

function adviceList(rows) {
  return rows.filter(Boolean).map((r) => "<li>" + r + "</li>").join("");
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

  const grid = document.createElement("div");
  grid.className = "grid";
  const classes = activeClass === "all" ? data.classes : data.classes.filter((c) => c.id === activeClass);
  for (const c of classes) {
    const items = stage.items[c.id] || [];
    const col = document.createElement("div");
    col.className = "col";
    const h = document.createElement("h4");
    h.textContent = c.ru + " (" + items.length + ")";
    col.appendChild(h);
    for (const it of items) col.appendChild(itemChip(it, stage.ru));
    grid.appendChild(col);
  }
  card.appendChild(grid);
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