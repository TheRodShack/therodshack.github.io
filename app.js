/* ===== EDIT THESE THREE LINES ===== */
const CONFIG = {
  EMAIL: "therodshackteam@gmail.com",   // where requests land if no form service is set
  FORM_ENDPOINT: "",                // optional: a Formspree URL, e.g. https://formspree.io/f/abcdxyz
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

/* underwater layer + the line and hook (you are the hook) */
(function () {
  const y = document.getElementById("y"); if (y) y.textContent = new Date().getFullYear();
  if (document.body.dataset.page !== "home") return;

  const fish = '<svg viewBox="0 0 60 24"><path d="M58 12C46 0 28 0 14 12 28 24 46 24 58 12zM16 12l-14-9v18z"/></svg>';
  let fx = "";
  for (let i = 0; i < 16; i++)
    fx += `<span class="bub" style="--x:${(i * 6.4 + (i % 3) * 3) % 98}%;--s:${6 + (i * 7) % 14}px;--t:${9 + (i * 5) % 9}s;--d:-${(i * 3) % 14}s"></span>`;
  [[18, 38, 2], [52, 55, 20], [78, 44, 11]].forEach(([top, t, d]) =>
    fx += fish.replace("<svg", `<svg style="top:${top}%;--t:${t}s;--d:-${d}s"`));
  document.body.insertAdjacentHTML("beforeend",
    `<div id="fx" aria-hidden="true">${fx}</div>
     <div id="cast" aria-hidden="true">
       <svg class="tip" viewBox="0 0 100 90"><path d="M-20 -10C20 6 58 30 77 68" fill="none" stroke="#a8793a" stroke-width="6" stroke-linecap="round"/><circle cx="77" cy="70" r="5" fill="none" stroke="#c9a24a" stroke-width="2.5"/></svg>
       <div class="ruler"></div><div class="ln"></div>
       <div class="hook"><svg viewBox="0 0 36 56" width="36" height="56">
         <g fill="none" stroke="#2b1f18" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><circle cx="2" cy="6" r="4"/><path d="M2 10V32C2 50 25 52 25 34l-1-6M25 34l-6-5"/></g>
         <g fill="none" stroke="#c9a24a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="2" cy="6" r="4"/><path d="M2 10V32C2 50 25 52 25 34l-1-6M25 34l-6-5"/></g></svg>
         <span class="depth" id="depth" style="left:44px"></span></div></div>`);

  const water = document.querySelector(".water"), fxEl = document.getElementById("fx"),
        ln = document.querySelector("#cast .ln"), hook = document.querySelector("#cast .hook"),
        depth = document.getElementById("depth");
  function tick() {
    const max = document.documentElement.scrollHeight - innerHeight,
          p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0,
          y = p * (innerHeight - 150),
          surface = water ? water.offsetTop : 0,
          ft = Math.round((scrollY + 70 + y + 50 - surface) / 26);
    ln.style.height = y + 8 + "px";
    hook.style.transform = `translateY(${y}px)`;
    depth.textContent = p > 0.985 ? "You're hooked" : ft <= 0 ? "Above water" : ft + " ft down";
    fxEl.style.opacity = Math.min(1, Math.max(0, (scrollY + innerHeight * 0.6 - surface) / 400));
  }
  addEventListener("scroll", tick, { passive: true });
  addEventListener("resize", tick);
  addEventListener("load", tick);
  tick();
})();
