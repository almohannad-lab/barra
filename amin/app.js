const centers = [
  { id: "01", direction: "الشمال", name: "مركز الشمال 01", note: "بوابة الوصول الشمالية", coords: [21.487, 39.833] },
  { id: "02", direction: "الشمال", name: "مركز الشمال 02", note: "امتداد طريق المدينة", coords: [21.468, 39.788] },
  { id: "03", direction: "الشرق", name: "مركز الشرق 01", note: "محور المشاعر والشرق", coords: [21.424, 39.875] },
  { id: "04", direction: "الشرق", name: "مركز الشرق 02", note: "واجهة الوصول الشرقية", coords: [21.392, 39.894] },
  { id: "05", direction: "الجنوب", name: "مركز الجنوب 01", note: "المسار الجنوبي", coords: [21.365, 39.839] },
  { id: "06", direction: "الجنوب", name: "مركز الجنوب 02", note: "امتداد طريق الليث", coords: [21.347, 39.791] },
  { id: "07", direction: "الغرب", name: "مركز الغرب 01", note: "بوابة الوصول الغربية", coords: [21.418, 39.774] },
  { id: "08", direction: "الغرب", name: "مركز الغرب 02", note: "امتداد طريق جدة", coords: [21.456, 39.759] },
];

const haramCoords = [21.4225, 39.8262];
const markerRefs = [];
let map;

function markerIcon(type = "center") {
  return L.divIcon({
    className: "marker-wrapper",
    html: `<span class="custom-marker ${type === "haram" ? "haram" : ""}"></span>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -18],
  });
}

function popupContent(center) {
  return `
    <span class="popup-kicker">موقع مقترح · ${center.direction}</span>
    <div class="popup-title">${center.name}</div>
    <p class="popup-copy">${center.note}<br />الموقع تصوري وقابل للتطوير.</p>
  `;
}

function renderCenterList() {
  const list = document.querySelector("#center-list");
  if (!list) return;

  list.innerHTML = centers.map((center, index) => `
    <button class="center-card" type="button" data-center-index="${index}" aria-label="عرض ${center.name} على الخريطة">
      <span class="center-number">${center.id}</span>
      <span class="center-content">
        <span class="center-direction">${center.direction}</span>
        <strong class="center-title">${center.name}</strong>
        <span class="center-note">${center.note}</span>
      </span>
    </button>
  `).join("");

  list.querySelectorAll("[data-center-index]").forEach((card) => {
    card.addEventListener("click", () => focusCenter(Number(card.dataset.centerIndex)));
  });
}

function selectCard(index) {
  document.querySelectorAll(".center-card").forEach((card, cardIndex) => {
    card.classList.toggle("selected", cardIndex === index);
  });
}

function focusCenter(index) {
  const center = centers[index];
  const marker = markerRefs[index];
  if (!center || !marker || !map) return;
  map.flyTo(center.coords, 13.2, { duration: 0.85 });
  marker.openPopup();
  selectCard(index);
}

function fitAllCenters() {
  if (!map) return;
  const bounds = L.latLngBounds([haramCoords, ...centers.map((center) => center.coords)]);
  map.fitBounds(bounds, { padding: [35, 35], maxZoom: 13 });
  document.querySelectorAll(".center-card").forEach((card) => card.classList.remove("selected"));
}

function setupMap() {
  const mapElement = document.querySelector("#map");
  if (!mapElement) return;

  if (typeof L === "undefined") {
    const fallbackPositions = [[25, 25], [18, 41], [72, 28], [85, 46], [70, 73], [48, 84], [17, 69], [8, 48]];
    mapElement.innerHTML = `
      <div class="map-fallback" role="img" aria-label="تصور ثابت لشبكة أمين حول الحرم">
        <div class="fallback-map-visual">
          <span class="fallback-ring ring-one"></span>
          <span class="fallback-ring ring-two"></span>
          <span class="fallback-ring ring-three"></span>
          <span class="fallback-road road-one"></span>
          <span class="fallback-road road-two"></span>
          <span class="fallback-haram"><i></i><b>الحرم</b></span>
          ${centers.map((center, index) => `<span class="fallback-center" style="--x:${fallbackPositions[index][0]}%;--y:${fallbackPositions[index][1]}%"><i>${center.id}</i></span>`).join("")}
        </div>
        <div class="fallback-copy"><strong>شبكة أمين في مكة</strong><small>تم عرض التصور البصري. لتفعيل التكبير والخرائط، شغّل الصفحة مع اتصال بالإنترنت.</small></div>
      </div>`;
    return;
  }

  map = L.map("map", {
    zoomControl: false,
    attributionControl: true,
    scrollWheelZoom: false,
  }).setView(haramCoords, 12.55);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap",
  }).addTo(map);

  L.control.zoom({ position: "bottomright" }).addTo(map);
  L.circle(haramCoords, {
    radius: 5200,
    color: "#c99a55",
    weight: 1,
    opacity: 0.48,
    fillColor: "#e3bd79",
    fillOpacity: 0.07,
    dashArray: "5 7",
  }).addTo(map);

  const haramMarker = L.marker(haramCoords, { icon: markerIcon("haram") }).addTo(map);
  haramMarker.bindPopup(`
    <span class="popup-kicker">نقطة الانطلاق</span>
    <div class="popup-title">الحرم المكي</div>
    <p class="popup-copy">نقطة مركزية مقترحة لاستلام الأمتعة وتوجيهها.</p>
  `);

  centers.forEach((center, index) => {
    L.polyline([haramCoords, center.coords], {
      color: "#112f3d",
      weight: 1,
      opacity: 0.25,
      dashArray: "3 8",
      interactive: false,
    }).addTo(map);

    const marker = L.marker(center.coords, { icon: markerIcon() }).addTo(map);
    marker.bindPopup(popupContent(center), { closeButton: true });
    marker.on("click", () => selectCard(index));
    markerRefs.push(marker);
  });

  document.querySelector("#show-all-centers")?.addEventListener("click", fitAllCenters);
  window.setTimeout(() => map.invalidateSize(), 250);
}

function setupServiceConsole() {
  const selections = { origin: "المطار", destination: "الفندق" };
  const note = document.querySelector("#launch-note");
  const originLabel = document.querySelector("#origin-label");
  const destinationLabel = document.querySelector("#destination-label");
  const routeCopy = document.querySelector("#route-preview-copy");

  const updateRoutePreview = () => {
    if (originLabel) originLabel.textContent = selections.origin;
    if (destinationLabel) destinationLabel.textContent = selections.destination;
    if (routeCopy) routeCopy.textContent = `مسار مقترح من ${selections.origin} إلى ${selections.destination}`;
  };

  document.querySelectorAll("[data-choice-group]").forEach((group) => {
    const groupName = group.dataset.choiceGroup;
    group.querySelectorAll("[data-choice]").forEach((button) => {
      button.addEventListener("click", () => {
        selections[groupName] = button.dataset.choice;
        group.querySelectorAll("[data-choice]").forEach((option) => option.classList.toggle("active", option === button));
        if (note) note.textContent = `الخدمة المقترحة: من ${selections.origin} إلى ${selections.destination}`;
        updateRoutePreview();
      });
    });
  });

  document.querySelector("#launch-journey")?.addEventListener("click", () => {
    if (note) {
      note.textContent = `تم إعداد الرحلة: ${selections.origin} ← ${selections.destination}`;
      note.classList.add("confirmed");
    }
    document.querySelector("#map-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => focusCenter(selections.destination === "مركز أمين" ? 0 : 2), 700);
  });

  updateRoutePreview();
}

function setupNetworkNodes() {
  document.querySelectorAll("[data-network-center]").forEach((node) => {
    node.addEventListener("click", () => {
      const index = Number(node.dataset.networkCenter);
      document.querySelector("#map-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => focusCenter(index), 700);
    });
  });
}

function setupHeroGate() {
  const gateButton = document.querySelector("#start-experience");
  if (!gateButton) return;
  gateButton.addEventListener("click", () => {
    document.body.classList.add("experience-started");
    gateButton.blur();
  });
}

function setupHeader() {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const mobileNav = document.querySelector(".mobile-nav");

  window.addEventListener("scroll", () => header?.classList.toggle("scrolled", window.scrollY > 14), { passive: true });
  toggle?.addEventListener("click", () => {
    const isOpen = mobileNav?.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
    mobileNav?.setAttribute("aria-hidden", String(!isOpen));
    document.body.classList.toggle("menu-open", Boolean(isOpen));
  });
  mobileNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    mobileNav.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
    mobileNav.setAttribute("aria-hidden", "true");
    document.body.classList.remove("menu-open");
  }));
}

function setupScrollProgress() {
  const progress = document.querySelector(".scroll-progress span");
  if (!progress) return;
  const update = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    progress.style.width = `${ratio * 100}%`;
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
}

function setupScrollReveal() {
  const revealItems = [...document.querySelectorAll("[data-reveal]")];
  if (!revealItems.length) return;
  revealItems.forEach((item) => item.classList.add("reveal"));
  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, instance) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      instance.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  revealItems.forEach((item) => observer.observe(item));
}

function setupJourneyPulse() {
  const cards = [...document.querySelectorAll(".journey-card")];
  if (!cards.length || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("active");
    });
  }, { rootMargin: "-36% 0px -45% 0px", threshold: 0 });
  cards.forEach((card) => observer.observe(card));
}

function setupNavState() {
  const links = [...document.querySelectorAll(".main-nav a")];
  const sections = links.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
  sections.forEach((section) => observer.observe(section));
}

renderCenterList();
setupMap();
setupServiceConsole();
setupNetworkNodes();
setupHeroGate();
setupHeader();
setupNavState();
setupScrollProgress();
setupScrollReveal();
setupJourneyPulse();
