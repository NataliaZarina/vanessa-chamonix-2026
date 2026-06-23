const ROUTES = [
  { id: "today", label: "Homepage", icon: "compass" },
  { id: "intro", label: "Hiking 101", icon: "footprints" },
  { id: "packing", label: "Packing", icon: "check-square" },
  { id: "shop", label: "Shop", icon: "shopping-bag" },
  { id: "food", label: "Food", icon: "apple" },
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

function sourceBadge(label, tone = "blue") {
  return `<span class="source-chip ${tone}">${escapeHtml(label)}</span>`;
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
          <h2>Hi Vanessa. Start here.</h2>
          <p>You are going to Chamonix, one of the world's great mountaineering capitals. The town sits under Mont Blanc, the hiking is famous for a reason, and the views are wildly out of proportion to how close everything feels. This is going to be a great trip.</p>
        </div>
        <div class="action-row">
          <a class="primary-button" href="#packing" data-jump="packing">${icon("check-square")} Start packing</a>
          <button class="secondary-button" type="button" data-jump="intro">${icon("footprints")} Hiking 101</button>
          <button class="secondary-button" type="button" data-home-target="home-plan">${icon("list-checks")} Read the plan</button>
        </div>
      </div>
      <span class="hero-credit">Image: Lac Blanc, Tiia Monto / Wikimedia Commons</span>
    </section>
    <section class="home-progress-shell no-print" aria-label="Homepage sections">
      <div class="home-progress"><span class="home-progress-fill"></span></div>
      <div class="home-jumps">
        <button type="button" data-home-target="home-summary">Summary</button>
        <button type="button" data-home-target="home-routes">Hikes</button>
        <button type="button" data-home-target="home-plan">Plan</button>
        <button type="button" data-home-target="home-packing">Packing</button>
        <button type="button" data-jump="intro">Hiking 101</button>
        <button type="button" data-home-target="home-safety">Safety</button>
      </div>
    </section>
    <section class="section-band" id="home-summary">
      <div class="brief-card">
        <div>
          <p class="eyebrow">Executive summary</p>
          <h2>${cd.days} ${escapeHtml(cd.label)}. The trip is close, and the prep is manageable.</h2>
        </div>
        <div class="brief-grid">
          <div>
            <strong>The setup</strong>
            <p>A guided overnight alpine hike with a large firm group. The firm memo says groups are about 20 hikers with local guide support.</p>
            ${sourceBadge("Firm memo", "memo")}
          </div>
          <div>
            <strong>Weather and terrain</strong>
            <p>Town can be warm while the trail or camp is windy, wet, or cold. Rocky footing makes shoe fit, poles, and pack comfort matter more than speed.</p>
            ${sourceBadge("Firm memo + planner read", "mixed")}
          </div>
          <div>
            <strong>The practical edge</strong>
            <p>Test shoes and socks before flying. Carry electrolytes or salty snacks because long climbing can bring cramps when sweat, fatigue, and low salt stack up. Choose the group pace that lets you breathe normally.</p>
            ${sourceBadge("Planner recommendation", "planner")}
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderToday() {
  const { itinerary, questions, gear } = state.data;
  const store = gear.storePlan[0];
  const routeOptions = [
    {
      name: "Likely hike 1: Lac Blanc from La Flegere",
      source: "Official Chamonix route page",
      stats: "7 km round trip. 500 m gain/loss. High point 2,352 m. Listed difficult/high-gradient.",
      meaning: "This is the classic version: more climbing, more leg burn, more payoff. Think rocky steps, poles useful, slow steady pace.",
      tip: "Start easy, snack before hunger, and put an electrolyte packet in one bottle. Long climbs in warm weather can cramp legs when fluid, salt, and fatigue all hit at once."
    },
    {
      name: "Likely hike 2: Lac Blanc from Index",
      source: "Official Chamonix route page",
      stats: "2.9 km. About 30 m gain/loss. High point 2,396 m. Listed medium; lift/weather dependent.",
      meaning: "Shorter on paper, still high alpine. The lift does a lot of the climbing; weather and trail surface still matter.",
      tip: "Keep warm and rain layers easy to reach, even if the distance looks short. Higher altitude can mean colder wind and sharper sun."
    }
  ];
  const prepBlocks = [
    {
      label: "Week 1: Get informed + buy the hard-to-fake stuff",
      dates: "Now through Jun 29",
      items: [
        "Read Alps Magic so the place makes sense before you get there.",
        "Understand the two likely hikes and the July 9-10 flow.",
        "Go to REI Boca: shoes, pack fit, poles, rain shell, rain pants, socks, headlamp, blister kit.",
        "Order battery pack, adapters, electrolytes, vegetarian snacks.",
        "Do 3 walks: one easy, one stairs/incline, one loaded pack walk."
      ]
    },
    {
      label: "Week 2: Break in + test the system",
      dates: "Jun 30 through Jul 5",
      items: [
        "Wear hike shoes daily. If they rub at home, they are wrong.",
        "Do one 60-minute loaded walk with water and snacks.",
        "Test socks, poles, pack straps, hydration, and rain shell access.",
        "Ask the firm: route, group assignment, vegetarian meals, luggage storage, camp bathroom, boot sizing.",
        "Pack the hiking kit into one cube before flying."
      ]
    },
    {
      label: "Travel week: protect sleep, feet, and margin",
      dates: "Jul 5 through hike morning",
      items: [
        "Fly with medications, one hiking outfit layer, and critical docs in the personal item.",
        "In Geneva: walk lightly, buy pharmacy backup, and skip last-minute fitness heroics.",
        "In Chamonix: suitcase stays at the hotel; hike pack carries only the overnight kit.",
        "Attend Thursday 6 p.m. boot sizing if your subgroup is doing glacier gear.",
        "On hike morning: breakfast, full water, sunscreen, hat, sunglasses, slow start."
      ]
    }
  ];
  const hikeDays = itinerary.days.filter((day) => ["2026-07-08", "2026-07-09", "2026-07-10"].includes(day.date));
  const speakUp = [
    "Foot rubbing at the first hot spot.",
    "Dizziness, severe headache, nausea, confusion, or unusual shortness of breath.",
    "Feeling cold and unable to warm up.",
    "Running low on water.",
    "Any uncertainty about glacier gear instructions or boot fit."
  ];

  return `
    ${renderHero()}
    <section class="section-band" id="home-routes">
      <div class="section-heading">
        <div>
          <p class="eyebrow">What you are likely doing</p>
          <h2>Probably one of two Lac Blanc-style hikes.</h2>
          <p>Exact route is still TBC. The useful move: prepare for the harder version, then enjoy any easier version as upside.</p>
        </div>
        ${badge(itinerary.assumptionLabel, "warm")}
      </div>
      <div class="grid two">
        ${routeOptions.map((route) => `
          <article class="card route-card"><div class="card-inner">
            <div class="meta-row">${sourceBadge(route.source, "official")}</div>
            <h3>${escapeHtml(route.name)}</h3>
            <p><strong>Stats:</strong> ${escapeHtml(route.stats)}</p>
            <p><strong>Translation:</strong> ${escapeHtml(route.meaning)}</p>
            <p><strong>Good move:</strong> ${escapeHtml(route.tip)}</p>
          </div></article>
        `).join("")}
      </div>
    </section>
    <section class="section-band" id="home-plan">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Preparation plan</p>
          <h2>Prep map, week by week.</h2>
          <p>The point is simple: fit the gear, test it once or twice, then pack early enough to fix anything annoying.</p>
        </div>
      </div>
      <div class="timeline">
        ${prepBlocks.map((block) => `
          <article class="card timeline-item">
            <div>
              <div class="timeline-date">${escapeHtml(block.dates)}</div>
              <div class="timeline-location">${escapeHtml(block.label)}</div>
            </div>
            <div>${list(block.items)}</div>
          </article>
        `).join("")}
      </div>
    </section>
    <section class="section-band">
      <div class="grid two">
        <article class="quote-panel">
          <p class="eyebrow">The skinny</p>
          <h3>Serious terrain. Totally manageable.</h3>
          <p>Chamonix is famous because the mountains are huge, close, and alive with weather. Follow the guide, keep warm layers and fuel easy to reach, and speak up early if you are not feeling well: dizziness, nausea, unusual breathlessness, chills, foot pain, or running low on water.</p>
        </article>
        <article class="card"><div class="card-inner">
          <p class="eyebrow">REI run</p>
          <h3>${escapeHtml(store.store)}</h3>
          <p>${escapeHtml(store.address)}</p>
          <p>${escapeHtml(store.useFor)}</p>
          <a class="secondary-button" href="${escapeHtml(store.url)}" target="_blank" rel="noreferrer">${icon("map-pin")} Open store page</a>
        </div></article>
      </div>
    </section>
    <section class="section-band" id="home-packing">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Packing skinny</p>
          <h2>Here is what matters in the bag.</h2>
          <p>It can be warm in town and cold at camp. You are near glaciers and high alpine terrain. The firm memo requires rain protection, warm layers, headlamp, water capacity, sun protection, documents/insurance, and overnight basics. I am adding blister care, electrolytes, zip bags, and a cleaner two-bag system because those are the things beginners wish they had handled earlier.</p>
        </div>
      </div>
      <div class="grid three">
        <article class="card"><div class="card-inner">
          <div class="meta-row">${sourceBadge("Firm memo: required", "memo")}</div>
          <h3>Firm-required items</h3>
          ${list(["Hiking footwear tested before the flight", "20-30 L pack", "2-3 L water capacity", "Rain jacket and rain pants", "Puffy jacket", "Headlamp", "Sunscreen, sunglasses, hat"])}
        </div></article>
        <article class="card"><div class="card-inner">
          <div class="meta-row">${sourceBadge("Firm memo: provided", "memo")}</div>
          <h3>Guide-provided gear</h3>
          ${list(gear.providedByGuides)}
        </div></article>
        <article class="card"><div class="card-inner">
          <div class="meta-row">${sourceBadge("Planner recommendation", "planner")}</div>
          <h3>Small things beginners are glad to have</h3>
          ${list(["Blister kit in an outside pocket", "Electrolytes plus salty snacks", "Zip bags for trash/wet items", "Battery pack", "Dry spare socks"])}
        </div></article>
      </div>
      <div class="grid four pro-tip-grid">
        <article class="card"><div class="card-inner">
          <div class="meta-row">${sourceBadge("Planner recommendation", "planner")}</div>
          <h3>Cold shows up when you stop</h3>
          <p>Put the puffy and rain shell near the top of the pack. After a climb, sweat cools quickly during breaks or at camp.</p>
        </div></article>
        <article class="card"><div class="card-inner">
          <div class="meta-row">${sourceBadge("Planner recommendation", "planner")}</div>
          <h3>Water has real weight</h3>
          <p>Two liters weighs about 4.4 lb. Three liters weighs about 6.6 lb. Start full, then follow the guide's refill plan so the pack stays reasonable.</p>
        </div></article>
        <article class="card"><div class="card-inner">
          <div class="meta-row">${sourceBadge("Planner recommendation", "planner")}</div>
          <h3>Hot spots are early warnings</h3>
          <p>A warm rub on the heel or toe is the moment for tape, blister pad, or a sock change. Waiting turns a tiny fix into a long descent.</p>
        </div></article>
        <article class="card"><div class="card-inner">
          <div class="meta-row">${sourceBadge("Firm memo + planner read", "mixed")}</div>
          <h3>Camp is basic</h3>
          <p>The firm provides tents, sleeping bags, and pads. Keep headlamp, dry socks, toothbrush, layers, meds, and bathroom kit where they are easy to find in the dark.</p>
        </div></article>
      </div>
      <div class="action-row section-actions">
        <a class="primary-button" href="#packing" data-jump="packing">${icon("check-square")} Open packing checklist</a>
        <a class="secondary-button" href="#shop" data-jump="shop">${icon("shopping-bag")} Open shopping matrix</a>
      </div>
    </section>
    <section class="section-band">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Hike-day flow</p>
          <h2>Know what happens July 8-10.</h2>
        </div>
      </div>
      <div class="timeline">
        ${hikeDays.map((day) => `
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
    <section class="section-band" id="home-safety">
      <div class="grid two">
        <article class="card"><div class="card-inner">
          <h3>Speak up immediately</h3>
          ${list(speakUp)}
        </div></article>
        <article class="card"><div class="card-inner">
          <h3>Questions to send now</h3>
          ${list(questions.slice(0, 6).map((q) => `${q.question} (${q.status})`))}
        </div></article>
      </div>
    </section>
    <section class="section-band">
      <div class="calm-box">
        <strong>Source key:</strong> Firm memo means the PDF explicitly says it. Official Chamonix means route/weather/trail information from Chamonix tourism pages. Planner recommendation means I am adding a beginner-friendly risk reducer.
      </div>
    </section>
  `;
}

function renderIntro() {
  const basics = [
    {
      title: "Alpine hiking has a rhythm",
      source: sourceBadge("Planner recommendation", "planner"),
      body: "Think steady walking over uneven ground: rock steps, dirt, gravel, wet patches, and occasional narrow sections. Short steps help on climbs. Poles help on descents."
    },
    {
      title: "A good pace feels almost too easy at first",
      source: sourceBadge("Planner recommendation", "planner"),
      body: "The right pace leaves enough breath for short sentences. Fast groups may surge early. Guided trips normally have a slower group, and that group is often the most pleasant place to be."
    },
    {
      title: "Weather changes by elevation",
      source: sourceBadge("Official Chamonix + planner read", "mixed"),
      body: "Chamonix town can feel summery while the trail gets windy or damp. Keep the rain shell and puffy near the top of the pack so a break or cloud layer does not become a chill."
    },
    {
      title: "Food is part of pacing",
      source: sourceBadge("Planner recommendation", "planner"),
      body: "Start snacking before hunger. Long climbs burn more than expected, and sweat removes salt. A bar, salty nuts, and an electrolyte packet can prevent the shaky, crampy feeling that ruins good views."
    },
    {
      title: "Feet send early signals",
      source: sourceBadge("Planner recommendation", "planner"),
      body: "A hot or rubbing spot is useful information. Stop, tape it, change socks, or adjust laces while it is still small. Guides are used to this; nobody wins by hiding foot pain."
    },
    {
      title: "The guide sets the mountain plan",
      source: sourceBadge("Firm memo + official Chamonix", "mixed"),
      body: "The firm memo says each group has local guide support. Weather, trail conditions, lift timing, and group pace can change the plan. That is normal in alpine terrain."
    }
  ];
  const overnight = [
    {
      title: "What camp night is like",
      source: sourceBadge("Firm memo + planner read", "mixed"),
      body: "The firm says tents, sleeping bags, and sleeping pads are provided. Expect a simple evening: arrive, add warm layers, eat, hydrate, find the headlamp, organize tomorrow's clothes, and sleep as well as the mountain allows."
    },
    {
      title: "Warmth after walking",
      source: sourceBadge("Planner recommendation", "planner"),
      body: "The coldest feeling often arrives after the effort stops. Change damp socks or base layers if needed, put on the puffy before getting chilled, and keep the rain shell handy if wind picks up."
    },
    {
      title: "Bathroom reality",
      source: sourceBadge("Firm memo: carry toilet paper", "memo"),
      body: "Bathroom setup is still a firm question. Until confirmed, carry a small toilet paper kit in a zip bag. If there is no proper toilet or trash, pack out paper and follow the guide's instructions."
    },
    {
      title: "Morning reset",
      source: sourceBadge("Planner recommendation", "planner"),
      body: "Before leaving camp: drink, eat, check feet, put sunscreen on early, and make sure headlamp, meds, rain shell, puffy, snacks, and water are easy to reach."
    }
  ];
  const glacier = [
    "Firm memo says Saturday glacier boots, crampons, harness, helmet, and mountaineering equipment are provided.",
    "Attend the Thursday 6 p.m. boot sizing if assigned. A small fit issue in town is much easier than a boot problem on ice.",
    "On glacier terrain, listen first and move when the guide says to move. The gear can feel awkward for a minute; that is expected."
  ];
  const tired = [
    "Shorten the stride instead of forcing bigger steps.",
    "Take a small bite and a few sips before the tank feels empty.",
    "Use poles on both sides for rocky descents.",
    "Ask for a quick stop if you feel dizzy, nauseous, unusually breathless, cold, or foot pain."
  ];

  return `
    <section class="section-band split-panel">
      <div class="image-panel" role="img" aria-label="Chamonix glacier and alpine terrain"></div>
      <div>
        <p class="eyebrow">Intro to hiking in the Alps</p>
        <h2>What to know before the trail starts.</h2>
        <p>Alpine hiking runs on small systems: stable shoes, light pack, warm layers, water, salt, food, and honest communication with the guide. Once those are handled, the day gets much calmer.</p>
        <div class="badge-row">
          ${badge("Beginner-friendly", "green")}
          ${badge("Guide-supported", "blue")}
          ${badge("Route still TBC", "warm")}
        </div>
      </div>
    </section>
    <section class="section-band">
      <div class="section-heading">
        <div>
          <p class="eyebrow">The trail</p>
          <h2>How the hiking will feel.</h2>
          <p>The challenge is steady effort plus uneven footing. Fitness helps, but comfort comes from pacing, layers, fuel, and speaking up while problems are still small.</p>
        </div>
      </div>
      <div class="grid three">
        ${basics.map((item) => `
          <article class="card"><div class="card-inner">
            <div class="meta-row">${item.source}</div>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.body)}</p>
          </div></article>
        `).join("")}
      </div>
    </section>
    <section class="section-band">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Overnight basics</p>
          <h2>What happens when the group sleeps out.</h2>
          <p>The overnight is more camping than hotel. The trick is to make the evening boring in the best way: dry layer, warm layer, food, water, headlamp, bathroom kit, sleep.</p>
        </div>
      </div>
      <div class="grid four">
        ${overnight.map((item) => `
          <article class="card"><div class="card-inner">
            <div class="meta-row">${item.source}</div>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.body)}</p>
          </div></article>
        `).join("")}
      </div>
    </section>
    <section class="section-band grid two">
      <article class="card"><div class="card-inner">
        <div class="meta-row">${sourceBadge("Firm memo: provided gear", "memo")}</div>
        <h3>Glacier component</h3>
        ${list(glacier)}
      </div></article>
      <article class="quote-panel">
        <p class="eyebrow">When tired</p>
        <h3>Make the problem smaller.</h3>
        ${list(tired)}
      </article>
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
    ["Likely terrain", "Steep, rocky alpine trail"],
    ["Official Lac Blanc from Flegere", "7 km round trip, 500 m gain/loss"],
    ["Official high point", "2,352 m / 7,717 ft"],
    ["Group structure", "About 20 hikers, 2 group leaders, 1 local guide"],
    ["Pack target", "Around 15 lb including water"],
    ["Provided", "Tent, sleeping bag, sleeping pad, glacier gear"]
  ];
  const playByPlay = [
    {
      title: "The morning",
      body: "Expect bustle: hikers, group leaders, water filling, sunscreen, bathrooms, and a lot of people masking nerves. Eat breakfast, start slow, and let the competitive people go."
    },
    {
      title: "The climb",
      body: "This is where Miami legs notice the Alps. Use small steps, poles, steady breathing, and snacks before you feel empty. A slow consistent pace beats heroic bursts."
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
      body: "One night requires dry socks, warm layers, a headlamp, a charged phone, and a tiny routine: change base items, eat, hydrate, organize the morning."
    },
    {
      title: "Glacier component",
      body: "The memo says boots, crampons, harness, helmet, and mountaineering equipment are provided. Follow the guide in the technical gear they give you. Attend boot sizing."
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
        <p>This is a real alpine hike with guide support. The practical focus is simple: follow instructions, move steadily, and protect feet, warmth, water, and morale.</p>
        <div class="badge-row">
          ${badge("Beginner-friendly explanation", "green")}
          ${badge("Route TBC", "warm")}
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
          <p>The win condition: finish warm, safe, hydrated, and happy enough to enjoy the view.</p>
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

function gearSourceLabel(item) {
  if (item.category === "Provided") return sourceBadge("Firm memo: provided", "memo");
  if (item.source?.includes("highly recommended")) return sourceBadge("Firm memo: highly recommended", "memo");
  if (item.source?.includes("optional")) return sourceBadge("Firm memo: optional", "memo");
  if (item.source?.includes("Firm memo")) return sourceBadge(item.required ? "Firm memo: required" : "Firm memo", "memo");
  if (item.source?.includes("Planner")) return sourceBadge("Planner recommendation", "planner");
  return sourceBadge(item.source || "Source noted", "mixed");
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
      <div class="skinny-card">
        <p class="eyebrow">What to know</p>
        <h3>Exposure beats the calendar.</h3>
        <p>July can feel warm in town and cold near glacier terrain or camp. The firm is providing the camping and glacier hardware. The personal packing focus is layers, water, snacks, headlamp, meds, foot care, and a tiny overnight routine that keeps everything easy to find.</p>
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
                    ${gearSourceLabel(item)}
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
          <h2>Buy the stuff that prevents problems.</h2>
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
        <p>Two bars, one nut butter, one salty nut mix, one electrolyte packet in the bottle, ginger chews, and one small treat. Boring food. Reliable legs.</p>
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
          <p>This plan trains the variables that matter: shoes, pack, stairs, feet, pacing, and recovery.</p>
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
          "Toenails short enough to avoid toe-box impact on descents.",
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
      text: "A high lake with Mont Blanc across the valley. On a calm day, the reflection is the reason hikers remember this route for years.",
      credit: "Tiia Monto / Wikimedia Commons"
    },
    {
      image: "assets/flegere-view-1800.jpg",
      title: "La Flegere side",
      label: "Where the valley opens",
      text: "This side gives the grandstand view: Chamonix below, glaciers opposite, and the trail threading through the Aiguilles Rouges.",
      credit: "Ximonic / Wikimedia Commons"
    },
    {
      image: "assets/mont-blanc-glacier-1800.jpg",
      title: "Ice and Mont Blanc",
      label: "The glacier story",
      text: "Those white folds are moving ice. Glaciers carved the valley and still influence routes, weather calls, and the feel of the place.",
      credit: "Ximonic / Wikimedia Commons"
    },
    {
      image: "assets/mer-de-glace-1800.jpg",
      title: "Mer de Glace",
      label: "The famous ice river",
      text: "The Sea of Ice helped make Chamonix famous: a glacier so large it became part of the valley's identity.",
      credit: "Wikimedia Commons"
    }
  ];
  const chapters = [
    {
      title: "A valley with altitude drama",
      text: "Chamonix feels theatrical because the valley is narrow and the vertical relief is huge. One moment you are near cafes and flower boxes; a few glances upward, and Mont Blanc, icefields, and granite spires fill the sky."
    },
    {
      title: "The mountains were built by collision",
      text: "The Alps rose as the African and European plates pushed together over millions of years. Ocean sediments, deep crystalline rocks, and enormous pressure produced the ridges and peaks you see around Mont Blanc."
    },
    {
      title: "Ice gave the valley its shape",
      text: "Glaciers carved the valley into a broad U shape, polished rock, moved boulders, and left the pale lakes and moraines that make the landscape feel sculpted. The ice is part of the scenery and part of the operating system."
    },
    {
      title: "Chamonix helped define modern adventure",
      text: "Mont Blanc was first climbed in 1786, and the valley became a magnet for guides, climbers, scientists, artists, and travelers. The culture still feels practical: watch the weather, know the route, listen to the guide, celebrate the view."
    },
    {
      title: "The Aiguilles Rouges are the balcony",
      text: "If the route goes toward Lac Blanc, the trail is likely on the Aiguilles Rouges side of the valley. That matters because distance creates the postcard: lake and red-gray rock in front, the Mont Blanc massif across the way."
    },
    {
      title: "Small life in a severe place",
      text: "Look for ibex on rocky slopes, chamois moving fast across steep ground, marmots near meadows, and golden eagles riding thermals. Alpine flowers can be tiny and vivid because the growing season is short."
    },
    {
      title: "How to look",
      text: "Scan in layers: valley floor, tree line, rock, snow, then cloud. Notice where trails cross old boulder fields, where meltwater turns lakes milky, and where weather gathers around summits before it reaches the path."
    },
    {
      title: "Why this trip matters",
      text: "This is one of those travel moments that changes the scale of ordinary life. Miami is flat, humid, bright, and sea-level; Chamonix is vertical, glacial, crisp, and old. Carrying yourself into that contrast is the memory."
    }
  ];

  return `
    <section class="section-band split-panel">
      <div class="image-panel" role="img" aria-label="Mer de Glace glacier near Chamonix"></div>
      <div>
        <p class="eyebrow">Alps Magic</p>
        <h2>Why Chamonix feels unreal.</h2>
        <p>Chamonix sits in a narrow valley where everyday life happens under huge vertical drama: cafe terraces, church bells, trail signs, cable cars, then Mont Blanc and its glaciers filling the sky. The mountains feel close because the valley floor and the high peaks are stacked tightly together.</p>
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
        <h3>Let the place be bigger than the checklist.</h3>
        <p>Look up often. The view is pressure, ice, weather, and human curiosity written at mountain scale.</p>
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
          <h3>Guide-provided gear</h3>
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

  $$("[data-home-target]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = document.getElementById(button.dataset.homeTarget);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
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

function updateHomeProgress() {
  const fill = $(".home-progress-fill");
  if (!fill) return;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
  fill.style.width = `${pct}%`;
}

function render() {
  renderNav();
  const app = $("#app");
  const pageMap = {
    today: renderToday,
    intro: renderIntro,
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
  updateHomeProgress();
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

window.addEventListener("scroll", updateHomeProgress, { passive: true });

init();
