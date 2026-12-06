/* ===== EDIT THESE THREE LINES ===== */
const CONFIG = {
  EMAIL: "therodshackteam@gmail.com",   // where requests land if no form service is set
  FORM_ENDPOINT: "https://formspree.io/f/xnpvqdag",                // optional: a Formspree URL, e.g. https://formspree.io/f/abcdxyz
  SHEET_CSV: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ-dYjBb1cArWvWA2FlPKNeZsDjI5ad_WcQqkDpRw-tZBSe_ufdoi2WFsqRnwkD1qqVt4lTjNrpPJOf/pub?gid=0&single=true&output=csv"                     // Google Sheet "Publish to web" CSV link (see README notes)
};

/* send a form: uses the form service if set, otherwise opens an email */
async function send(subject, fields) {
  if (CONFIG.FORM_ENDPOINT) {
    try {
      const r = await fetch(CONFIG.FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ _subject: subject, ...fields })
      });
      if (r.ok) return true;
    } catch (e) {}
  }
  const body = Object.entries(fields).map(([k, v]) => k + ": " + v).join("\n");
  location.href = `mailto:${CONFIG.EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return false;
}

/* footer year + underwater layer (bubbles and fish on every page with water) */
(function () {
  const y = document.getElementById("y"); if (y) y.textContent = new Date().getFullYear();
  const water = document.querySelector(".water");
  if (!water) return;

  const fish = '<svg viewBox="0 0 60 24"><path d="M58 12C46 0 28 0 14 12 28 24 46 24 58 12zM16 12l-14-9v18z"/></svg>';
  let fx = "";
  for (let i = 0; i < 16; i++)
    fx += `<span class="bub" style="--x:${(i * 6.4 + (i % 3) * 3) % 98}%;--s:${6 + (i * 7) % 14}px;--t:${9 + (i * 5) % 9}s;--d:-${(i * 3) % 14}s"></span>`;

  /* single fish: [height on screen %, width px, seconds to cross, head start s, opacity]
     closer fish are bigger, faster and a little clearer */
  [[18, 84, 34, 2, .17], [34, 52, 56, 41, .10], [52, 62, 49, 20, .12],
   [66, 90, 31, 25, .18], [78, 70, 44, 11, .14]].forEach(([top, w, t, d, o]) =>
    fx += fish.replace("<svg", `<svg style="top:${top}%;width:${w}px;opacity:${o};--t:${t}s;--d:-${d}s"`));

  /* schools of tiny fish: [height %, seconds per cycle, delay s]
     each one crosses during the first 40% of its cycle, then stays away for the rest */
  const spots = [[0, 14], [22, 4], [26, 28], [48, 16], [54, 36], [74, 0], [80, 24], [100, 12], [106, 33]];
  [[28, 70, 5], [68, 95, 48]].forEach(([top, t, d]) => {
    fx += `<span class="school" style="top:${top}%;animation:school ${t}s linear ${d}s infinite">` +
      spots.map(([x, yy], i) => fish.replace("<svg",
        `<svg style="left:${x}px;top:${yy}px;width:${16 + (i % 3) * 3}px;animation:wiggle ${1.6 + (i % 4) * .3}s ease-in-out infinite alternate"`)).join("") +
      "</span>";
  });

  const css = "<style>#fx .school{position:absolute;left:-160px;width:130px;height:50px}" +
    "#fx .school svg{opacity:.16}" +
    "@keyframes school{40%,100%{transform:translateX(calc(100vw + 180px))}}" +
    "@keyframes wiggle{from{translate:-3px -2px}to{translate:3px 2px}}</style>";
  document.head.insertAdjacentHTML("beforeend", css);
  document.body.insertAdjacentHTML("beforeend", `<div id="fx" aria-hidden="true">${fx}</div>`);

  /* fade the bubbles and fish in as you go under */
  const fxEl = document.getElementById("fx");
  function tick() {
    const surface = water.offsetTop;
    fxEl.style.opacity = Math.min(1, Math.max(0, (scrollY + innerHeight * 0.6 - surface) / 400));
    /* only show bubbles and fish inside the water: cut them off at the waterline (and at the footer) */
    const r = water.getBoundingClientRect();
    fxEl.style.clipPath = `inset(${Math.max(0, r.top)}px 0 ${Math.max(0, innerHeight - r.bottom)}px 0)`;
  }
  addEventListener("scroll", tick, { passive: true });
  addEventListener("resize", tick);
  addEventListener("load", tick);
  tick();
})();

/* Contact link at the bottom of every page */
(function () {
  const footer = document.querySelector("footer .wrap");
  if (!footer) return;
  const a = document.createElement("a");
  a.style.textDecoration = "none";  /* plain text, same color and size as the copyright line */
  a.textContent = "Contact us";
  a.href = "mailto:" + CONFIG.EMAIL + "?subject=" + encodeURIComponent("Question for The Rod Shack");
  a.addEventListener("click", () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(CONFIG.EMAIL).then(() => {
      a.textContent = "Email copied: " + CONFIG.EMAIL;
      setTimeout(() => a.textContent = "Contact us", 5000);
    }).catch(() => {});
  });
  footer.insertBefore(a, footer.querySelector("span"));   /* middle spot, copyright stays on the right */
})();
