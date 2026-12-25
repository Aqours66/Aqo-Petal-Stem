/* Petal & Stem: bouquet builder, delivery and ready-made bouquets */
const SIZES = [["Small", 45, 5], ["Medium", 70, 8], ["Large", 110, 12]];
const STYLES = {
  Wild: { c: ["#d9553f", "#e8a33d", "#8a6fb5", "#e07aa0"], paper: "#c9a56b", ribbon: "#d9553f" },
  Classic: { c: ["#b3202f", "#f4efe6", "#e58a97", "#c0392b"], paper: "#e9e2d0", ribbon: "#2f4a3a" },
  Pastel: { c: ["#f2b8c6", "#b9c6ee", "#f7e3b0", "#c5b3e6"], paper: "#f3d9d0", ribbon: "#8aa7c8" },
};
const STYLE_NAMES = Object.keys(STYLES);
const EXTRAS = [["Vase", 25], ["Card", 5], ["Chocolates", 18]];
const AREAS = [["Pickup at the shop", 0], ["Johor Bahru city", 8], ["Skudai and Mount Austin", 8], ["Iskandar Puteri", 10]];
const FREE_OVER = 100;
const NUM = "60123456789"; // demo number, replace with the shop's WhatsApp number

/* Ready-made bouquets: size = index in SIZES, extras = indexes in EXTRAS */
const PRESETS = [
  { name: "Morning Market", img: "images/p1.webp", note: "Bright mixed stems, the shop's everyday favourite.", size: 1, style: "Wild", extras: [] },
  { name: "Thank You", img: "images/p2.webp", note: "Soft colours with a handwritten card.", size: 0, style: "Pastel", extras: [1] },
  { name: "Anniversary", img: "images/p3.webp", note: "Pink roses in a glass vase.", size: 2, style: "Classic", extras: [0, 1] },
  { name: "Get Well Soon", img: "images/p4.webp", note: "Light, cheerful and easy to keep on a desk.", size: 0, style: "Wild", extras: [0] },
];

const $ = (id) => document.getElementById(id);
let size = 1, style = "Wild";
const extras = new Set();

const priceOf = (s, ex) => SIZES[s][1] + [...ex].reduce((sum, i) => sum + EXTRAS[i][1], 0);

/* ---------- Bouquet drawing ---------- */
const mix = (hex, t) => {   // darken a #rrggbb colour
  const n = parseInt(hex.slice(1), 16);
  return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (1 - t)).toString(16).padStart(2, "0")).join("");
};

/* One flower: 0 daisy, 1 rose, 2 tulip */
function bloom(x, y, r, c, kind) {
  const d = mix(c, 0.28);
  let s = "";
  if (kind === 0) {
    for (let a = 0; a < 9; a++) s += `<ellipse cy="${-r * 0.6}" rx="${r * 0.26}" ry="${r * 0.52}" transform="rotate(${a * 40})" fill="${c}"/>`;
    s += `<circle r="${r * 0.3}" fill="#f1b92f"/>`;
  } else if (kind === 1) {
    s = `<circle r="${r}" fill="${d}"/><circle r="${r * 0.8}" fill="${c}"/>` +
        `<path d="M${-r * 0.45} ${r * 0.05}A${r * 0.45} ${r * 0.45} 0 1 1 ${r * 0.1} ${r * 0.45}M${-r * 0.2} ${-r * 0.1}A${r * 0.22} ${r * 0.22} 0 1 1 ${r * 0.05} ${r * 0.15}" fill="none" stroke="${d}" stroke-width="${Math.max(1.5, r * 0.1)}" stroke-linecap="round"/>`;
  } else {
    s = `<path d="M${-r * 0.8} ${-r * 0.2}Q${-r * 0.9} ${r * 0.9} 0 ${r * 0.9}Q${r * 0.9} ${r * 0.9} ${r * 0.8} ${-r * 0.2}L${r * 0.4} ${-r * 0.9}L0 ${-r * 0.3}L${-r * 0.4} ${-r * 0.9}Z" fill="${c}"/>` +
        `<path d="M0 ${-r * 0.3}V${r * 0.9}" stroke="${d}" stroke-width="2" opacity=".5"/>`;
  }
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${s}</g>`;
}

/* Flower positions as [angle from vertical, distance from the bouquet base, radius] */
const SPOTS = [
  [[0, 118, 22], [-30, 100, 19], [30, 100, 19], [-14, 142, 17], [16, 138, 17]],
  [[0, 122, 22], [-26, 106, 20], [26, 106, 20], [-48, 84, 17], [48, 84, 17], [-12, 148, 18], [14, 146, 18], [0, 92, 17]],
  [[0, 122, 22], [-26, 106, 20], [26, 106, 20], [-48, 84, 17], [48, 84, 17], [-12, 148, 18], [14, 146, 18], [0, 92, 17],
   [-40, 126, 18], [40, 126, 18], [-26, 150, 15], [26, 150, 15]],
];

function bouquet(si, st) {
  const S = STYLES[st], bx = 150, by = 198, rad = Math.PI / 180;
  const at = (a, d) => [bx + Math.sin(a * rad) * d, by - Math.cos(a * rad) * d];
  let back = "", stems = "", front = "";
  // leaves behind the flowers
  [-58, -34, 34, 58, -8, 10].forEach((a, i) => {
    const [x, y] = at(a, 96 + (i % 3) * 14);
    back += `<ellipse transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a * 1.1})" rx="9" ry="27" fill="${i % 2 ? "#4f7a5c" : "#3f6a4d"}"/>`;
  });
  // small filler dots
  for (let i = 0; i < SPOTS[si].length * 2; i++) {
    const [x, y] = at((i * 47) % 90 - 45, 96 + ((i * 13) % 56));
    back += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#fffdf5"/>`;
  }
  // stems and flowers, outer ones first so the middle sits on top
  const spots = SPOTS[si].map((s, i) => ({ s, i })).sort((p, q) => q.s[1] - p.s[1]);
  spots.forEach(({ s: [a, d, r], i }) => {
    const [x, y] = at(a, d);
    stems += `<path d="M${bx} 200L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#3f6a4d" stroke-width="3" stroke-linecap="round"/>`;
    front += `<g class="f" style="--i:${i}">${bloom(x, y, r, S.c[i % 4], i % 3)}</g>`;
  });
  // paper wrap and ribbon
  const wrap =
    `<path d="M150 208L86 130Q150 152 214 130Z" fill="${S.paper}"/>` +
    `<path d="M150 208L112 138Q150 156 188 138Z" fill="${mix(S.paper, 0.12)}"/>` +
    `<path d="M118 150Q150 163 182 150L180 159Q150 172 120 159Z" fill="${S.ribbon}"/>` +
    `<ellipse cx="135" cy="164" rx="13" ry="6" transform="rotate(24 135 164)" fill="${S.ribbon}"/>` +
    `<ellipse cx="165" cy="164" rx="13" ry="6" transform="rotate(-24 165 164)" fill="${S.ribbon}"/>` +
    `<circle cx="150" cy="163" r="5" fill="${mix(S.ribbon, 0.25)}"/>`;
  return back + stems + front + wrap;
}

/* ---------- Builder ---------- */
function radios(el, name, labels, selected) {
  el.innerHTML = labels.map((text, i) =>
    `<label><input type="radio" name="${name}" value="${i}" ${i === selected ? "checked" : ""}><span>${text}</span></label>`).join("");
}
radios($("size"), "size", SIZES.map((s) => `${s[0]} · RM${s[1]}`), size);
radios($("style"), "style", STYLE_NAMES, STYLE_NAMES.indexOf(style));
$("extra").innerHTML = EXTRAS.map((e, i) =>
  `<label><input type="checkbox" value="${i}"><span>${e[0]} +RM${e[1]}</span></label>`).join("");
$("area").innerHTML = AREAS.map((a, i) => `<option value="${i}">${a[0]}${a[1] ? " (RM" + a[1] + ")" : ""}</option>`).join("");

/* Default date: today, or Monday when today is Sunday */
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const first = new Date();
if (first.getDay() === 0) first.setDate(first.getDate() + 1);
$("date").min = iso(new Date());
$("date").value = iso(first);

function update() {
  const picked = [...extras].map((i) => EXTRAS[i]);
  const sub = priceOf(size, extras);
  const [areaName, areaFee] = AREAS[+$("area").value];
  const delivery = +$("area").value === 0 ? 0 : sub >= FREE_OVER ? 0 : areaFee;
  const total = sub + delivery;
  const pickup = +$("area").value === 0;
  $("addrwrap").hidden = pickup;
  $("price").textContent = "RM" + total;
  $("breakdown").textContent = pickup ? "Pickup, no delivery fee" : delivery ? `Includes RM${delivery} delivery` : "Free delivery";
  $("art").src = { Wild: "images/p1.webp", Classic: "images/p3.webp", Pastel: "images/p2.webp" }[style];
  $("art").alt = style + " style bouquet";

  // Closed on Sundays
  const date = $("date").value;
  const bad = !date || new Date(date + "T00:00").getDay() === 0 || date < $("date").min;
  $("warn").textContent = bad ? "We are closed on Sundays. Pick another date." : "";
  const when = date ? new Date(date + "T00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "";
  const addr = $("addr").value.trim();
  const msg = `Hi Petal & Stem, I'd like to order a ${SIZES[size][0]} ${style} bouquet` +
    (picked.length ? ` with ${picked.map((e) => e[0]).join(", ")}` : "") +
    (pickup ? `, for pickup on ${when}.` : `, delivered to ${areaName} on ${when}${addr ? ": " + addr : ""}.`) +
    ` Total: RM${total}.`;
  $("order").href = bad ? "#" : "https://wa.me/" + NUM + "?text=" + encodeURIComponent(msg);
  $("order").setAttribute("aria-disabled", bad);
}

$("size").addEventListener("change", (e) => { size = +e.target.value; update(); });
$("style").addEventListener("change", (e) => { style = STYLE_NAMES[+e.target.value]; update(); });
$("extra").addEventListener("change", (e) => {
  e.target.checked ? extras.add(+e.target.value) : extras.delete(+e.target.value);
  update();
});
["area", "date", "addr"].forEach((id) => $(id).addEventListener("input", update));
$("order").addEventListener("click", (e) => { if ($("order").getAttribute("aria-disabled") === "true") e.preventDefault(); });

/* ---------- Ready-made cards ---------- */
$("presets").innerHTML = PRESETS.map((p, i) => `
  <article class="preset">
    <img src="${p.img}" alt="${p.name} flowers" loading="lazy">
    <div>
      <h3>${p.name}</h3>
      <p>${p.note}</p>
      <b>RM${priceOf(p.size, p.extras)}</b>
      <button class="btn alt" type="button" data-i="${i}">Customise</button>
    </div>
  </article>`).join("");

$("presets").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-i]");
  if (!btn) return;
  const p = PRESETS[btn.dataset.i];
  size = p.size;
  style = p.style;
  extras.clear();
  p.extras.forEach((i) => extras.add(i));
  document.querySelector(`input[name="size"][value="${size}"]`).checked = true;
  document.querySelector(`input[name="style"][value="${STYLE_NAMES.indexOf(style)}"]`).checked = true;
  document.querySelectorAll("#extra input").forEach((box) => { box.checked = extras.has(+box.value); });
  update();
  $("build").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});

update();


/* Looping carousels: the first card moves to the back after each step */
document.querySelectorAll("#presets, #reviews .cards").forEach((track) => {
  const car = document.createElement("div");
  car.className = "car";
  track.before(car);
  car.append(track);
  const items = [...track.children];
  const nav = document.createElement("div");
  nav.className = "arrows";
  nav.innerHTML = '<button type="button" aria-label="Previous">‹</button><span class="dots">' + items.map(() => "<i></i>").join("") + '</span><button type="button" aria-label="Next">›</button><button type="button" class="pause"></button>';
  car.after(nav);
  const [prev, dots, next, pause] = nav.children;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let busy = false, paused = calm, held = false, seen = false, startX = null;
  const sync = () => {
    const per = Math.round(car.clientWidth / track.firstElementChild.offsetWidth);
    [...track.children].forEach((el, i) => { el.inert = i >= Math.max(per, 1); });
    [...dots.children].forEach((d, i) => d.classList.toggle("on", items[i] === track.firstElementChild));
    pause.textContent = paused ? "▶" : "❚❚";
    pause.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
  };
  const move = (dir) => {
    if (busy) return;
    busy = true;
    const step = track.firstElementChild.offsetWidth + parseFloat(getComputedStyle(track).columnGap);
    if (dir < 0) track.prepend(track.lastElementChild);
    [...track.children].forEach((el) => { el.inert = false; });
    const frames = [{ transform: "translateX(0)" }, { transform: `translateX(${-step}px)` }];
    track.animate(dir > 0 ? frames : frames.reverse(), { duration: calm ? 0 : 600, easing: "ease-in-out" }).onfinish = () => {
      if (dir > 0) track.append(track.firstElementChild);
      busy = false;
      sync();
    };
  };
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  pause.onclick = () => { paused = !paused; sync(); };
  car.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") held = true; });
  car.addEventListener("pointerleave", () => { held = false; });
  car.addEventListener("pointerdown", (e) => { startX = e.clientX; held = true; });
  car.addEventListener("pointercancel", () => { startX = null; held = false; });
  car.addEventListener("pointerup", (e) => {
    if (startX !== null && Math.abs(e.clientX - startX) > 40) move(e.clientX < startX ? 1 : -1);
    startX = null;
    if (e.pointerType !== "mouse") held = false;
  });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(car);
  setInterval(() => { if (seen && !paused && !held && !car.contains(document.activeElement) && !document.hidden) move(1); }, 3500);
  new ResizeObserver(sync).observe(car);
});

/* Sections rise into view once */
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const seen = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
  }), { threshold: 0.1 });
  document.querySelectorAll(".strip, #ready .wrap, .builder, .steps, .about, #reviews .wrap, #visit .wrap, #faq .wrap")
    .forEach((el) => { el.classList.add("rv"); seen.observe(el); });
}

/* Builder photo fades when the style changes */
let shown = $("art").src;
$("art").addEventListener("load", () => {
  if ($("art").src === shown) return;
  shown = $("art").src;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) $("art").animate([{ opacity: 0 }, { opacity: 1 }], 400);
});
