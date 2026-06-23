const ROUTES = [
  { id: "today", label: "Today", icon: "compass" },
  { id: "itinerary", label: "Itinerary", icon: "map" },
  { id: "hike", label: "The Hike", icon: "mountain" },
  { id: "packing", label: "Packing", icon: "check-square" },
  { id: "shop", label: "Shop", icon: "shopping-bag" },
  { id: "food", label: "Food", icon: "apple" },
  { id: "training", label: "Training", icon: "activity" },
  { id: "magic", label: "Alps Magic", icon: "sparkles" },
  { id: "emergency", label: "Emergency", icon: "shield-alert" }
];

const CHECK_KEY = "vanessa-chamonix-checklist-v1";
const TRIP_START = new Date("2026-07-09T08:00:00+02:00");

const state = {
  active: window.location.hash?.replace("#", "") || "today",
  data: null,
  checks: JSON.parse(localStorage.getItem(CHECK_KEY) || "{}")
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function icon(name) {
  return `<i data-lucide="${name}" aria-hidden="true"></i>`;
}

function hydrateIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function saveChecks() {
  localStorage.setItem(CHECK_KEY, JSON.stringify(state.checks));
}

async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return response.json();
}

function navButton(route) {
  const current = state.active === route.id ? ` aria-current="page"` : "";
  return `
    <button class="nav-button" type="button" data-route="${route.id}"${current}>
      ${icon(route.icon)}
      <span>${escapeHtml(route.label)}</span>
    </button>
  `;
}

function renderNav() {
  $("#desktopNav").innerHTML = ROUTES.map(navButton).join("");
  $("#mobileNav").innerHTML = ROUTES.map(navButton).join("");
  $$("[data-route]").forEach((button) => {
    button.addEventListener("click", () => {
      state.active = button.dataset.route;
      window.location.hash = state.active;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
  hydrateIcons();
}

function formatDate(dateString) {
  const date = new Date(`${dateString}T12:00:00`);
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" }).format(date);
}

function countdown() {
  const now = new Date();
  const diff = TRIP_START - now;
  if (diff <= 0) return { days: 0, label: "Hike window is here" };
  return {
    days: Math.ceil(diff / (1000 * 60 * 60 * 24)),
    label: "days until hike start"
  };
}

function list(items, className = "soft-list") {
  return `<ul class="${className}">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function badge(text, tone = "") {
  return `<span class="pill ${tone}">${escapeHtml(text)}</span>`;
}

function optionLinks(options) {
  if (!options?.length) return `<p class="muted">No purchase needed.</p>`;
  return `
    <ul class="option-list">
      ${options.map((option) => `
        <li>
          <a href="${escapeHtml(option.url)}" target="_blank" rel="noreferrer">
            ${escapeHtml(option.name)} ${icon("external-link")}
          </a>
          <p>${escapeHtml(option.why)}</p>
        </li>
      `).join("")}
    </ul>
  `;
}

function renderHero() {
  const cd = countdown();
  return `
    <section class="hero">
      <div class="hero-content">
        <div class="badge-row">
          <span class="badge">${icon("badge-alert")} Likely route, awaiting firm confirmation</span>
          <span class="badge">${icon("backpack")} Target pack: about 15 lb with water</span>
        </div>
        <div>
          <p class="eyebrow">Chamonix, Geneva, Lake Como</p>
          <h2>Hi Vanessa. Here is what you need to know.</h2>
          <p>This is your calm field guide: what to buy, what to carry, what to leave at the hotel, how the hike probably unfolds, and why the Alps are worth the effort.</p>
        </div>
        <div class="action-row">
          <a class="primary-button" href="#packing" data-jump="packing">${icon("check-square")} Start packing</a>
          <a class="secondary-button" href="#shop" data-jump="shop">${icon("shopping-bag")} Shop list</a>
        </div>
      </div>
      <span class="hero-credit">Image: Lac Blanc, Tiia Monto / Wikimedia Commons</span>
    </section>
    <section class="section-band">
      <div class="grid four">
        <article class="card metric-card"><div class="card-inner">
          <p class="eyebrow">Countdown</p>
          <p class="metric-number">${cd.days}</p>
          <p>${escapeHtml(cd.label)}</p>
        </div></article>
        <article class="card metric-card"><div class="card-inner">
          <p class="eyebrow">Route Signal</p>
          <p class="metric-number">2,352m</p>
          <p>Official Lac Blanc high point from Chamonix route research.</p>
        </div></article>
        <article class="card metric-card"><div class="card-inner">
          <p class="eyebrow">Main Risk</p>
          <p class="metric-number">Fit</p>
          <p>Shoes, pack, and pacing matter more than looking outdoorsy.</p>
        </div></article>
        <article class="card metric-card"><div class="card-inner">
          <p class="eyebrow">Shopping Anchor</p>
          <p class="metric-number">REI</p>
          <p>Boca Raton is the fitting trip. Order online after fit is known.</p>
        </div></article>
      </div>
    </section>
  `;
}

function renderToday() {
  const { itinerary, questions, gear } = state.data;
  const urgent = [
    "Book the REI Boca Raton fitting trip for shoes, pack, rain shell, poles, socks, and blister kit.",
    "Start wearing the hiking shoes immediately after purchase: errands, stairs, loaded walks.",
    "Confirm vegetarian meals and the exact route/group assignment with the firm.",
    "Separate suitcase items from hike-pack items before leaving Miami.",
    "Download this guide, the memo, passport scan, insurance card, and hotel details for offline access."
  ];
  const confidence = [
    "I know which bag stays at the hotel.",
    "I know what is guide-provided and will not overbuy.",
    "My shoes and socks have been tested together.",
    "My rain jacket, puffy, headlamp, and water are easy to reach.",
    "I will tell the guide early if I need help or the pace is too fast."
  ];
  const store = gear.storePlan[0];

  return `
    ${renderHero()}
    <section class="section-band">
      <div class="section-heading">
        <div>
          <p class="eyebrow">What matters now</p>
          <h2>This weekend is the gear and fit weekend.</h2>
          <p>You do not need to become a mountaineer. You need comfortable footwear, a light pack, a clear two-bag system, and enough confidence to choose the slow group without apology.</p>
        </div>
        ${badge(itinerary.assumptionLabel, "warm")}
      </div>
      <div class="grid two">
        <article class="card"><div class="card-inner">
          <h3>Urgent to-dos</h3>
          ${list(urgent)}
        </div></article>
        <article class="card"><div class="card-inner">
          <h3>Confidence checklist</h3>
          ${list(confidence)}
        </div></article>
      </div>
    </section>
    <section class="section-band">
      <div class="grid two">
        <article class="card"><div class="card-inner">
          <p class="eyebrow">REI run</p>
          <h3>${escapeHtml(store.store)}</h3>
          <p>${escapeHtml(store.address)}</p>
          <p>${escapeHtml(store.useFor)}</p>
          <a class="secondary-button" href="${escapeHtml(store.url)}" target="_blank" rel="noreferrer">${icon("map-pin")} Open store page</a>
        </div></article>
        <article class="card"><div class="card-inner">
          <p class="eyebrow">Questions to send</p>
          ${list(questions.slice(0, 5).map((q) => `${q.question} (${q.status})`))}
        </div></article>
      </div>
    </section>
  `;
}

function renderItinerary() {
  const { itinerary } = state.data;
  return `
    <section class="section-band">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Trip choreography</p>
          <h2>The bag flow is the trip.</h2>
          <p>The most calming version of this trip is three containers with three jobs: the suitcase, the hiking pack, and the plane personal item.</p>
        </div>
      </div>
      <div class="grid three">
        ${itinerary.bagStrategy.map((bag) => `
          <article class="card"><div class="card-inner">
            <h3>${escapeHtml(bag.bag)}</h3>
            <p>${escapeHtml(bag.use)}</p>
            <p><strong>Where it goes:</strong> ${escapeHtml(bag.whereItGoes)}</p>
          </div></article>
        `).join("")}
      </div>
    </section>
    <section class="section-band">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Day by day</p>
          <h2>Play-by-play</h2>
        </div>
      </div>
      <div class="timeline">
        ${itinerary.days.map((day) => `
          <article class="card timeline-item">
            <div>
              <div class="timeline-date">${formatDate(day.date)}</div>
              <div class="timeline-location">${escapeHtml(day.location)}</div>
            </div>
            <div>
              <h3>${escapeHtml(day.plan)}</h3>
              <p><strong>Bag move:</strong> ${escapeHtml(day.bagMove)}</p>
              ${list(day.vanessaShouldDo)}
              <p class="pill warm">${escapeHtml(day.tbc)}</p>
            </div>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function renderHike() {
  const stats = [
    ["Likely terrain", "Steep rocky alpine trail, not a flat nature walk"],
    ["Official Lac Blanc from Flegere", "7 km round trip, 500 m gain/loss"],
    ["Official high point", "2,352 m / 7,717 ft"],
    ["Group structure", "About 20 hikers, 2 group leaders, 1 local guide"],
    ["Pack target", "Around 15 lb including water"],
    ["Provided", "Tent, sleeping bag, sleeping pad, glacier gear"]
  ];
  const playByPlay = [
    {
      title: "The morning",
      body: "Expect bustle: many hikers, group leaders, water filling, sunscreen, bathrooms, and everyone pretending they are less nervous than they are. Eat breakfast, start slow, and do not chase the competitive people."
    },
    {
      title: "The climb",
      body: "This is where Miami legs notice the Alps. The trick is small steps, poles, steady breathing, and not waiting until exhaustion to snack. A slow consistent pace beats heroic bursts."
    },
    {
      title: "The views",
      body: "If this is the Lac Blanc / Aiguilles Rouges side, the reward is the postcard view: Mont Blanc across the valley, glaciers hanging off granite needles, and blue alpine lakes that make the climb make sense."
    },
    {
      title: "The weather",
      body: "July can feel warm in town and cold, windy, wet, or stormy higher up. Puffy and rain shell stay near the top of the pack. If thunder threatens, guides may change the plan."
    },
    {
      title: "Camp or refuge night",
      body: "One night does not require fresh outfits. It requires dry socks, warm layers, headlamp, charged phone, and a tiny routine: change base items, eat, hydrate, organize the morning."
    },
    {
      title: "Glacier component",
      body: "The memo says boots, crampons, harness, helmet, and mountaineering equipment are provided. This should feel like following a guide in technical gear, not improvising. Attend boot sizing."
    }
  ];
  const speakUp = [
    "A hot spot on the foot, before it becomes a blister.",
    "Dizziness, headache, nausea, unusual breathlessness, chest symptoms, or confusion.",
    "Feeling too cold to warm up while moving.",
    "Needing the bathroom or water sooner than the group seems to be stopping.",
    "Any pressure to keep up with a faster group that feels wrong."
  ];

  return `
    <section class="section-band split-panel">
      <div>
        <p class="eyebrow">Likely + TBC route briefing</p>
        <h2>What it will probably feel like.</h2>
        <p>This is not a technical mountaineering trip, but it is a real alpine hike. The right mindset is calm respect: follow the guide, move steadily, and protect feet, warmth, water, and morale.</p>
        <div class="badge-row">
          ${badge("Beginner-friendly explanation", "green")}
          ${badge("Not route-final", "warm")}
        </div>
      </div>
      <div class="card"><div class="card-inner grid two">
        ${stats.map(([label, value]) => `
          <div class="route-stat">
            <span>${escapeHtml(label)}</span>
            <strong>${escapeHtml(value)}</strong>
          </div>
        `).join("")}
      </div></div>
    </section>
    <section class="section-band">
      <div class="grid three">
        ${playByPlay.map((step) => `
          <article class="card"><div class="card-inner">
            <h3>${escapeHtml(step.title)}</h3>
            <p>${escapeHtml(step.body)}</p>
          </div></article>
        `).join("")}
      </div>
    </section>
    <section class="section-band">
      <div class="grid two">
        <article class="quote-panel">
          <p class="eyebrow">The skinny</p>
          <h3>Pick the slow group with pride.</h3>
          <p>The win condition is not impressing litigators on a hill. It is finishing warm, safe, hydrated, and happy enough to enjoy the view.</p>
        </article>
        <article class="card"><div class="card-inner">
          <h3>Speak up immediately for</h3>
          ${list(speakUp)}
        </div></article>
      </div>
    </section>
  `;
}

function groupItems(items, predicate = () => true) {
  return items.filter(predicate).reduce((groups, item) => {
    const key = item.packSection || "Other";
    groups[key] = groups[key] || [];
    groups[key].push(item);
    return groups;
  }, {});
}

function renderPacking() {
  const { gear } = state.data;
  const groups = groupItems(gear.items);
  const total = gear.items.length;
  const checked = gear.items.filter((item) => state.checks[item.id]).length;
  const pct = total ? Math.round((checked / total) * 100) : 0;

  return `
    <section class="section-band">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Interactive packing list</p>
          <h2>Two bags. One calm hike pack.</h2>
          <p>Check items as they are bought, packed, or confirmed. Progress is saved on this device.</p>
        </div>
      </div>
      <div class="checklist-toolbar no-print">
        <div class="progress-wrap">
          <div class="progress-label"><span>${checked} of ${total} handled</span><span>${pct}%</span></div>
          <div class="progress-bar"><span style="width:${pct}%"></span></div>
        </div>
        <button class="secondary-button" type="button" id="printPacking">${icon("printer")} Print</button>
        <button class="secondary-button" type="button" id="resetPacking">${icon("rotate-ccw")} Reset</button>
      </div>
      <div class="note-box">
        <strong>Pack weight target:</strong> ${escapeHtml(gear.packWeightTargets.total)}. The campsite gear and glacier gear are provided, so you are packing layers, water, snacks, safety items, and tiny overnight basics.
      </div>
    </section>
    <section class="section-band">
      ${Object.entries(groups).map(([group, items]) => `
        <article class="card check-section">
          <div class="card-inner">
            <div class="check-section-title">
              <h3>${escapeHtml(group)}</h3>
              <span class="pill">${items.length} items</span>
            </div>
            ${items.map((item) => `
              <div class="check-item">
                <input id="check-${escapeHtml(item.id)}" type="checkbox" data-check="${escapeHtml(item.id)}" ${state.checks[item.id] ? "checked" : ""}>
                <label for="check-${escapeHtml(item.id)}">
                  <strong>${escapeHtml(item.item)}</strong>
                  <small>${escapeHtml(item.decision)}</small>
                  <small>${escapeHtml(item.notes)}</small>
                  <span class="meta-row">
                    ${item.required ? badge("Required", "green") : badge("Optional", "warm")}
                    ${badge(item.category, "blue")}
                    ${item.buyAtREI ? badge("Buy/try", "warm") : badge(item.options.length ? "Order/bring" : "No purchase", "green")}
                  </span>
                </label>
              </div>
            `).join("")}
          </div>
        </article>
      `).join("")}
    </section>
  `;
}

function renderShop() {
  const { gear } = state.data;
  const buyItems = gear.items.filter((item) => item.options?.length);
  const reiItems = gear.items.filter((item) => item.buyAtREI).map((item) => item.item);

  return `
    <section class="section-band">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Smart premium gear</p>
          <h2>Buy comfort, not clutter.</h2>
          <p>The right purchases are light, dependable, and useful after this trip. Fit items in person; order backups online once sizes are known.</p>
        </div>
      </div>
      <div class="grid two">
        ${gear.storePlan.map((store) => `
          <article class="card"><div class="card-inner">
            <h3>${escapeHtml(store.store)}</h3>
            <p>${escapeHtml(store.address)}</p>
            <p>${escapeHtml(store.useFor)}</p>
            <a class="secondary-button" href="${escapeHtml(store.url)}" target="_blank" rel="noreferrer">${icon("external-link")} Open</a>
          </div></article>
        `).join("")}
      </div>
    </section>
    <section class="section-band">
      <div class="calm-box">
        <strong>REI priority:</strong> ${escapeHtml(reiItems.join(", "))}.
      </div>
    </section>
    <section class="section-band">
      <div class="card"><div class="card-inner shop-table">
        ${buyItems.map((item) => `
          <div class="shop-row">
            <div>
              <div class="meta-row">
                ${badge(item.category, "blue")}
                ${item.buyAtREI ? badge("Try/buy at REI", "warm") : badge("Order online", "green")}
              </div>
              <h3>${escapeHtml(item.item)}</h3>
              <p><strong>Decision:</strong> ${escapeHtml(item.decision)}</p>
              <p><strong>Fit note:</strong> ${escapeHtml(item.whereToBuy)}</p>
            </div>
            <div>
              ${optionLinks(item.options)}
            </div>
          </div>
        `).join("")}
      </div></div>
    </section>
  `;
}

function renderFood() {
  const { food } = state.data;
  return `
    <section class="section-band">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Vegetarian fuel</p>
          <h2>Snack before the mountain asks.</h2>
          <p>${escapeHtml(food.strategy)}</p>
        </div>
      </div>
      <div class="grid three">
        <article class="card"><div class="card-inner">
          <h3>Targets</h3>
          ${list(food.dailyTargets)}
        </div></article>
        <article class="card"><div class="card-inner">
          <h3>Ask the firm</h3>
          ${list(food.askFirm)}
        </div></article>
        <article class="card"><div class="card-inner">
          <h3>Avoid</h3>
          ${list(food.avoid)}
        </div></article>
      </div>
    </section>
    <section class="section-band">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Buy in Miami</p>
          <h2>Packaged snacks that travel well.</h2>
        </div>
      </div>
      <div class="grid two">
        ${food.miamiPack.map((snack) => `
          <article class="card"><div class="card-inner">
            <h3>${escapeHtml(snack.item)}</h3>
            <p>${escapeHtml(snack.why)}</p>
            <div class="action-row">
              ${snack.links.map((link, index) => `<a class="secondary-button" href="${escapeHtml(link)}" target="_blank" rel="noreferrer">${icon("external-link")} Option ${index + 1}</a>`).join("")}
            </div>
          </div></article>
        `).join("")}
      </div>
    </section>
    <section class="section-band">
      <article class="quote-panel">
        <h3>Simple hike snack pack</h3>
        <p>Two bars, one nut butter, one salty nut mix, one electrolyte packet in the bottle, ginger chews, and one small treat. It is not glamorous. It works.</p>
      </article>
    </section>
  `;
}

function renderTraining() {
  const sessions = [
    ["Jun 23-24", "Gear decisions", "Buy/try shoes and socks. Walk 30-45 minutes in them. No big workout if feet rub."],
    ["Jun 25", "Stairs or incline", "45-60 minutes easy/moderate. Practice tiny uphill steps and relaxed breathing."],
    ["Jun 26", "Loaded walk", "60 minutes with 8-10 lb in pack. Adjust hip belt and shoulder straps."],
    ["Jun 27", "Recovery mobility", "Calves, hips, hamstrings, gentle walk. Check hot spots."],
    ["Jun 28", "Longest simulation", "90 minutes with 10-12 lb. Include stairs/bridges if possible. Test snacks."],
    ["Jun 29", "Easy day", "Walk 30 minutes. Wash/dry socks. Decide final footwear."],
    ["Jun 30", "Incline intervals", "10 minutes easy, then 6 x 3 minutes uphill/stairs with easy recovery."],
    ["Jul 1", "Loaded walk", "60 minutes with near-final pack minus full water. Practice drinking and snacking."],
    ["Jul 2", "Foot care day", "Trim nails, treat hot spots, test blister kit, no pedicure choices that create tender skin."],
    ["Jul 3", "Light movement", "30-45 minute walk, gentle stretch. Pack hike items into one cube."],
    ["Jul 4", "Taper", "No hero workout. Sleep, hydrate, charge battery pack, print/save key docs."],
    ["Jul 5", "Fly", "Compression socks, water, short airport walks, no alcohol-heavy travel day if you can avoid it."]
  ];

  return `
    <section class="section-band">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Two-week runway</p>
          <h2>Arrive less surprised.</h2>
          <p>This is not a fitness transformation plan. It is a specificity plan: shoes, pack, stairs, feet, pacing, and recovery.</p>
        </div>
      </div>
      <div class="timeline">
        ${sessions.map(([date, title, body]) => `
          <article class="card timeline-item">
            <div>
              <div class="timeline-date">${escapeHtml(date)}</div>
              <div class="timeline-location">${escapeHtml(title)}</div>
            </div>
            <div><p>${escapeHtml(body)}</p></div>
          </article>
        `).join("")}
      </div>
    </section>
    <section class="section-band grid two">
      <article class="card"><div class="card-inner">
        <h3>Foot rules</h3>
        ${list([
          "Toenails short enough not to hit the shoe on descents.",
          "Hiking socks only; no cotton.",
          "Treat hot spots immediately with tape or blister pads.",
          "If shoes feel wrong at home, they will feel worse in the Alps."
        ])}
      </div></article>
      <article class="card"><div class="card-inner">
        <h3>Pacing rules</h3>
        ${list([
          "Start slower than pride wants.",
          "Use poles before feeling unstable.",
          "Eat every 45-60 minutes.",
          "Keep enough breath to speak in short sentences."
        ])}
      </div></article>
    </section>
  `;
}

function renderMagic() {
  const visuals = [
    {
      image: "assets/lac-blanc-2000.jpg",
      title: "Lac Blanc",
      label: "Likely bucket-list view",
      text: "This is the balcony feeling: blue water, broken granite, and Mont Blanc across the valley.",
      credit: "Tiia Monto / Wikimedia Commons"
    },
    {
      image: "assets/flegere-view-1800.jpg",
      title: "La Flegere side",
      label: "Where the valley opens",
      text: "From this side, you read Chamonix like a map: town below, glaciers opposite, high trails underfoot.",
      credit: "Ximonic / Wikimedia Commons"
    },
    {
      image: "assets/mont-blanc-glacier-1800.jpg",
      title: "Ice and Mont Blanc",
      label: "The glacier story",
      text: "Glaciers are not just white scenery. They are moving ice that carved the valley and still shapes the route decisions.",
      credit: "Ximonic / Wikimedia Commons"
    },
    {
      image: "assets/mer-de-glace-1800.jpg",
      title: "Mer de Glace",
      label: "The famous ice river",
      text: "Chamonix became mythic because ice, granite, and human curiosity all meet at an unusually dramatic scale.",
      credit: "Wikimedia Commons"
    }
  ];
  const chapters = [
    {
      title: "Why the Alps had to rise",
      text: "The Alps are the physical consequence of a slow collision. Africa and Europe moved toward each other, the ancient Tethys seafloor was squeezed, and old ocean sediments plus deep crystalline rocks were folded, shoved, and lifted. Mountains are not scenery first; they are pressure made visible."
    },
    {
      title: "Why Chamonix feels so dramatic",
      text: "The Mont Blanc massif is full of hard granite and gneiss, then ice carved the valleys into steep relief. That is why the town can feel gentle while enormous needles and glaciers rise straight above it. The landscape has contrast because two forces did opposite things: collision lifted, glaciers cut."
    },
    {
      title: "Why Lac Blanc is a bucket-list view",
      text: "If your route reaches the Aiguilles Rouges side, you are standing on the balcony opposite Mont Blanc. The lake and rocky basin frame the white massif across the valley, which is why hikers all over the world put this route on their Chamonix list."
    },
    {
      title: "Why guides matter here",
      text: "Chamonix helped invent modern mountaineering. Mont Blanc was first climbed in 1786, and the local guide culture became famous because this terrain rewards knowledge. A guide is not just a leader; they are the human interface between visitors and a living mountain system."
    },
    {
      title: "What to notice",
      text: "Look for the color bands: dark needles, white glacier, green larch slopes, blue lake. Listen for cowbells lower down and wind higher up. In the Aiguilles Rouges reserve, possible wildlife includes ibex, chamois, marmots, ptarmigan, and golden eagles."
    },
    {
      title: "Why it matters",
      text: "This trip is special because it is a threshold experience: Miami flatland body, alpine weather, a huge group, a real overnight, and then the sudden realization that the body can carry you into a place you used to only see in photos."
    }
  ];

  return `
    <section class="section-band split-panel">
      <div class="image-panel" role="img" aria-label="Mer de Glace glacier near Chamonix"></div>
      <div>
        <p class="eyebrow">The Alps, from first principles</p>
        <h2>What you are really walking through.</h2>
        <p>The magic is not only that the Alps are beautiful. It is that every beautiful thing has a reason: collision, ice, altitude, adaptation, and centuries of human curiosity.</p>
      </div>
    </section>
    <section class="section-band">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Visual field notes</p>
          <h2>Four things to look for with your own eyes.</h2>
        </div>
      </div>
      <div class="visual-gallery">
        ${visuals.map((visual) => `
          <figure class="visual-card">
            <img src="${escapeHtml(visual.image)}" alt="${escapeHtml(visual.title)}">
            <figcaption>
              <span>${escapeHtml(visual.label)}</span>
              <strong>${escapeHtml(visual.title)}</strong>
              <p>${escapeHtml(visual.text)}</p>
              <small>Image: ${escapeHtml(visual.credit)}</small>
            </figcaption>
          </figure>
        `).join("")}
      </div>
    </section>
    <section class="section-band">
      <div class="alps-diagram" aria-label="Simple visual explanation of how the Alps formed">
        <div class="plate plate-left">Africa presses north</div>
        <div class="ridge-shape"></div>
        <div class="plate plate-right">Europe resists</div>
        <div class="ice-line">Ice later carves the valleys</div>
      </div>
    </section>
    <section class="section-band">
      <div class="grid two">
        ${chapters.map((chapter) => `
          <article class="card"><div class="card-inner">
            <h3>${escapeHtml(chapter.title)}</h3>
            <p>${escapeHtml(chapter.text)}</p>
          </div></article>
        `).join("")}
      </div>
    </section>
    <section class="section-band">
      <article class="quote-panel">
        <p class="eyebrow">One thing to remember</p>
        <h3>The view is not the prize after the hard part. The hard part is what makes the view legible.</h3>
      </article>
    </section>
  `;
}

function renderEmergency() {
  const { sources, questions, gear } = state.data;
  const links = [
    ["Chamoniarde mountain conditions", "https://www.chamoniarde.com/"],
    ["Meteo-France Chamonix forecast", "https://meteofrance.com/previsions-meteo-france/chamonix-mont-blanc/74400"],
    ["Chamonix live info", "https://en.chamonix.com/live-info"],
    ["Mont-Blanc Natural Resort lift status", "https://www.montblancnaturalresort.com/en/"],
    ["Chamonix transport", "https://www.chamonix.com/infos-et-services/transports/se-deplacer"],
    ["Leave No Trace", "https://lnt.org/"]
  ];
  const speak = [
    "Foot rubbing, before it becomes a blister.",
    "Dizziness, severe headache, nausea, confusion, or unusual shortness of breath.",
    "Feeling cold and unable to warm up.",
    "Running low on water.",
    "Any uncertainty around glacier instructions or equipment fit."
  ];

  return `
    <section class="section-band">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Safety and links</p>
          <h2>Know where to look before the morning starts.</h2>
          <p>Use official weather, mountain condition, and guide instructions over any generic itinerary. Mountains are allowed to change the plan.</p>
        </div>
      </div>
      <div class="grid three">
        <article class="card"><div class="card-inner">
          <h3>Emergency basics</h3>
          ${list([
            "Europe emergency number: 112.",
            "Follow the local guide's instructions first.",
            "Carry insurance card and passport/ID plan as confirmed by firm.",
            "Share hotel, route, and firm emergency contact with family once confirmed."
          ])}
        </div></article>
        <article class="card"><div class="card-inner">
          <h3>Speak up for</h3>
          ${list(speak)}
        </div></article>
        <article class="card"><div class="card-inner">
          <h3>Do not buy</h3>
          ${list(gear.providedByGuides)}
        </div></article>
      </div>
    </section>
    <section class="section-band">
      <div class="grid two">
        <article class="card"><div class="card-inner">
          <h3>Official links</h3>
          <ul class="source-list">
            ${links.map(([title, url]) => `<li><a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(title)} ${icon("external-link")}</a></li>`).join("")}
          </ul>
        </div></article>
        <article class="card"><div class="card-inner">
          <h3>Still TBC</h3>
          <ul class="source-list">
            ${questions.map((q) => `<li><strong>${escapeHtml(q.status)}:</strong> ${escapeHtml(q.question)}<br><span>${escapeHtml(q.whyItMatters)}</span></li>`).join("")}
          </ul>
        </div></article>
      </div>
    </section>
    <section class="section-band">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Research trail</p>
          <h2>Sources behind the guide</h2>
        </div>
      </div>
      <div class="card"><div class="card-inner">
        <ul class="source-list">
          ${sources.map((source) => `
            <li>
              ${source.url
                ? `<a href="${escapeHtml(source.url)}" target="_blank" rel="noreferrer">${escapeHtml(source.title)} ${icon("external-link")}</a>`
                : `<strong>${escapeHtml(source.title)}</strong>`}
              <p>${escapeHtml(source.usedFor)} Checked ${escapeHtml(source.checkedDate)}.</p>
            </li>
          `).join("")}
        </ul>
      </div></div>
    </section>
  `;
}

function bindPageEvents() {
  $$("[data-jump]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      state.active = link.dataset.jump;
      window.location.hash = state.active;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  $$("[data-check]").forEach((input) => {
    input.addEventListener("change", () => {
      state.checks[input.dataset.check] = input.checked;
      saveChecks();
      if (state.active === "packing") render();
    });
  });

  $("#printPacking")?.addEventListener("click", () => window.print());
  $("#resetPacking")?.addEventListener("click", () => {
    state.checks = {};
    saveChecks();
    render();
  });
}

function render() {
  renderNav();
  const app = $("#app");
  const pageMap = {
    today: renderToday,
    itinerary: renderItinerary,
    hike: renderHike,
    packing: renderPacking,
    shop: renderShop,
    food: renderFood,
    training: renderTraining,
    magic: renderMagic,
    emergency: renderEmergency
  };
  const renderer = pageMap[state.active] || renderToday;
  app.innerHTML = renderer();
  bindPageEvents();
  hydrateIcons();
}

async function init() {
  try {
    const [itinerary, gear, food, questions, sources] = await Promise.all([
      fetchJson("data/itinerary.json"),
      fetchJson("data/gear.json"),
      fetchJson("data/food.json"),
      fetchJson("data/questions.json"),
      fetchJson("data/sources.json")
    ]);
    state.data = { itinerary, gear, food, questions, sources };
    if (!ROUTES.some((route) => route.id === state.active)) state.active = "today";
    render();
  } catch (error) {
    $("#app").innerHTML = `
      <section class="section-band">
        <article class="card"><div class="card-inner">
          <h2>The guide could not load yet.</h2>
          <p>${escapeHtml(error.message)}</p>
          <p>If you opened the file directly, start a local web server from this folder and open the local URL.</p>
        </div></article>
      </section>
    `;
  }
}

window.addEventListener("hashchange", () => {
  const next = window.location.hash.replace("#", "");
  if (next && next !== state.active) {
    state.active = next;
    if (state.data) render();
  }
});

init();
