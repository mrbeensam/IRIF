/* =========================================================
   IRIF — shared header, footer & interactions
   Edit the header/footer once here; every page picks it up.
   ========================================================= */

const NAV = [
  { label: "Home", href: "index.html" },
  {
    label: "About",
    href: "about.html",
    children: [
      { label: "About IRIF", desc: "Who we are and what we stand for", href: "about.html" },
      { label: "Our Collaborations", desc: "CIPL, XRobots, Y Robots", href: "about.html#collaborations" },
      { label: "Objectives", desc: "What the foundation is building", href: "about.html#objectives" },
    ],
  },
  {
    label: "Championships",
    href: "championships.html",
    children: [
      { label: "Online Robotics Championship", desc: "Quarterly national & international event", href: "championships.html" },
      { label: "Upcoming Championship", desc: "Next season, dates & registration", href: "championships.html#upcoming" },
      { label: "Rules & Eligibility", desc: "Who can take part and how", href: "championships.html#rules" },
      { label: "Results & Certificates", desc: "Winners and highlights", href: "championships.html#results" },
    ],
  },
  { label: "Robotics Projects", href: "programs.html#projects" },
  { label: "Seminars & Workshops", href: "programs.html#workshops" },
  {
    label: "Programmes",
    href: "programs.html",
    children: [
      { label: "Upcoming Events", desc: "What's next on the calendar", href: "programs.html#events" },
      { label: "Schools & Colleges", desc: "Bring robotics to your institution", href: "programs.html#institutions" },
    ],
  },
  {
    label: "Sponsors",
    href: "sponsors.html",
    children: [
      { label: "Sponsors & Brand Partners", desc: "Why brands partner with IRIF", href: "sponsors.html" },
      { label: "Sponsorship Opportunities", desc: "Title, presenting, CSR & more", href: "sponsors.html#opportunities" },
      { label: "Become a Sponsor", desc: "Send a partnership enquiry", href: "sponsors.html#enquire" },
    ],
  },
  { label: "Gallery", href: "gallery.html" },
  { label: "Contact", href: "contact.html" },
];

const chevron =
  '<svg class="chev" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 3.5l3 3 3-3"/></svg>';

// Sidebar icons, one per top-level menu item (24×24, stroked)
const NAV_ICONS = {
  Home: '<path d="M3 11l9-7 9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>',
  About: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.2v.6"/>',
  Championships: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  "Robotics Projects": '<rect x="5" y="7" width="14" height="11" rx="3"/><circle cx="9.5" cy="12" r="1.2"/><circle cx="14.5" cy="12" r="1.2"/><path d="M12 7V4"/>',
  "Seminars & Workshops": '<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M12 16v4m-4 1 4-2 4 2M7 12l3-3 3 2 4-4"/>',
  Programmes: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  Sponsors: '<path d="M12 2.8l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.4l6.2-.9z"/>',
  Gallery: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
  Contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
};
const navIcon = (label) =>
  `<svg class="ni" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAV_ICONS[label] || ""}</svg>`;

function currentPage() {
  const p = location.pathname.split("/").pop();
  return p === "" ? "index.html" : p;
}

function activeNavHref() {
  const page = currentPage();
  const section = page + location.hash;
  return NAV.some(item => item.href === section) ? section : page;
}

function renderHeader() {
  const page = activeNavHref();
  const items = NAV.map((item) => {
    const active = item.href === page ? " active" : "";
    if (!item.children) return `<li class="${active}"><a href="${item.href}" data-label="${item.label}">${navIcon(item.label)}<span class="nl">${item.label}</span></a></li>`;
    const sub = item.children
      .map((c) => `<a href="${c.href}"><strong>${c.label}</strong><small>${c.desc}</small></a>`)
      .join("");
    return `<li class="${active}"><a href="${item.href}" aria-haspopup="true">${navIcon(item.label)}<span class="nl">${item.label}</span> ${chevron}</a><div class="dropdown">${sub}</div></li>`;
  }).join("");

  const mobile = NAV.map((item) => {
    if (!item.children) return `<a href="${item.href}">${item.label} <span>↗</span></a>`;
    return `<h5>${item.label}</h5>` + item.children.map((c) => `<a href="${c.href}">${c.label} <span>↗</span></a>`).join("");
  }).join("");

  return `
  <header class="site-header">
    <button class="side-toggle" type="button" aria-label="Minimise sidebar" aria-expanded="true">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"><path d="M10 3L5 8l5 5"/></svg>
    </button>
    <div class="container nav-inner">
      <a class="brand" href="index.html" aria-label="IRIF home">
        <img class="brand-logo" src="assets/img/irif-mark-ink.webp" alt="IRIF" width="96" height="58" />
        <span class="brand-sub">Indian Robotics &amp; Innovation Foundation</span>
      </a>
      <ul class="nav-links">${items}</ul>
      <div class="nav-cta">
        <a class="btn btn-ghost sm" href="championships.html#register">Register</a>
        <a class="btn btn-primary sm" href="sponsors.html#enquire">Become a Sponsor</a>
        <button class="burger" type="button" aria-label="Open menu"><span></span></button>
      </div>
    </div>
  </header>
  <div class="mobile-menu">${mobile}
    <div class="btn-row">
      <a class="btn btn-ghost" href="championships.html#register">Register</a>
      <a class="btn btn-primary" href="sponsors.html#enquire">Become a Sponsor</a>
    </div>
  </div>`;
}

function renderFooter() {
  const year = new Date().getFullYear();
  return `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-top">
        <div class="footer-brand">
          <img class="footer-logo" src="assets/img/irif-logo.webp" alt="IRIF, Indian Robotics &amp; Innovation Foundation" decoding="async" loading="lazy" />
          <p>Indian Robotics &amp; Innovation Foundation: a collaborative platform connecting education, technology, innovation, brands and student opportunity.</p>
          <a class="btn btn-accent sm" href="sponsors.html#enquire">Partner with us <span class="arrow">↗</span></a>
        </div>
        <div>
          <h5>Foundation</h5>
          <ul>
            <li><a href="about.html">About IRIF</a></li>
            <li><a href="about.html#collaborations">Our Collaborations</a></li>
            <li><a href="gallery.html">Gallery &amp; Achievements</a></li>
            <li><a href="contact.html">Contact IRIF</a></li>
          </ul>
        </div>
        <div>
          <h5>Championships</h5>
          <ul>
            <li><a href="championships.html">Online Championship</a></li>
            <li><a href="championships.html#upcoming">Upcoming Season</a></li>
            <li><a href="championships.html#rules">Rules &amp; Eligibility</a></li>
            <li><a href="championships.html#register">Register a Team</a></li>
          </ul>
        </div>
        <div>
          <h5>Programmes</h5>
          <ul>
            <li><a href="programs.html#projects">Robotics Projects</a></li>
            <li><a href="programs.html#workshops">Seminars &amp; Workshops</a></li>
            <li><a href="programs.html#events">Upcoming Events</a></li>
            <li><a href="programs.html#institutions">Schools &amp; Colleges</a></li>
          </ul>
        </div>
        <div>
          <h5>Partner</h5>
          <ul>
            <li><a href="sponsors.html">Sponsors &amp; Brands</a></li>
            <li><a href="sponsors.html#opportunities">Opportunities</a></li>
            <li><a href="sponsors.html#enquire">Become a Sponsor</a></li>
            <li><a href="contact.html#collaborate">Collaborate with IRIF</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-word" aria-hidden="true">IRIF</div>
      <div class="footer-bottom">
        <span>© ${year} Indian Robotics &amp; Innovation Foundation. All rights reserved.</span>
        <div class="socials">
          <a href="#" aria-label="LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.4c0-1.3-.02-2.95-1.8-2.95-1.8 0-2.07 1.4-2.07 2.86V21H9z"/></svg></a>
          <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg></a>
          <a href="#" aria-label="YouTube"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.75 15.5v-7l6 3.5z"/></svg></a>
          <a href="#" aria-label="X"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.2 2.25h3.4l-7.4 8.45L23 21.75h-6.8l-5.3-6.95-6.1 6.95H1.4l7.9-9.05L1 2.25h7l4.8 6.35zm-1.2 17.5h1.9L7.1 4.15H5.1z"/></svg></a>
        </div>
      </div>
    </div>
  </footer>`;
}

document.addEventListener("DOMContentLoaded", () => {
  // Inject shared chrome
  const h = document.getElementById("site-header");
  const f = document.getElementById("site-footer");
  if (h) h.outerHTML = renderHeader();
  window.addEventListener("hashchange", () => {
    const active = activeNavHref();
    document.querySelectorAll(".nav-links > li > a").forEach(link => {
      link.parentElement.classList.toggle("active", link.getAttribute("href") === active);
    });
  });
  if (f) f.outerHTML = renderFooter();

  // Desktop sidebar: minimise / expand, remembered between pages
  const sideToggle = document.querySelector(".side-toggle");
  const setSide = (min) => {
    document.body.classList.toggle("side-min", min);
    if (!sideToggle) return;
    sideToggle.setAttribute("aria-expanded", String(!min));
    sideToggle.setAttribute("aria-label", min ? "Expand sidebar" : "Minimise sidebar");
  };
  try { setSide(localStorage.getItem("irif-side-min") === "1"); } catch (e) {}
  requestAnimationFrame(() => document.body.classList.add("side-ready"));
  sideToggle?.addEventListener("click", () => {
    const min = !document.body.classList.contains("side-min");
    setSide(min);
    try { localStorage.setItem("irif-side-min", min ? "1" : "0"); } catch (e) {}
    // let layouts that measure width (pinned programmes scroller) re-measure after the transition
    setTimeout(() => window.dispatchEvent(new Event("resize")), 320);
  });

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Intro: generative dot-matrix scene (dot globe + orbit ring + wave floor).
  // The globe assembles from scattered dots, follows the mouse and breaks apart as you scroll.
  const intro = document.querySelector(".intro");
  if (intro) {
    requestAnimationFrame(() => setTimeout(() => intro.classList.add("revealed"), 120));
    const stage = intro.querySelector(".dm-stage");
    const canvas = stage && stage.querySelector(".dm-canvas");
    if (canvas && canvas.getContext) {
      const ctx = canvas.getContext("2d");
      let W = 0, H = 0, dpr = 1, R = 0, cx = 0, cy = 0, pts = [];
      const FLOOR_ROWS = 22, FLOOR_COLS = 100;
      const mouse = { x: 0, y: 0, tx: 0, ty: 0, px: -9999, py: -9999 };
      const start = performance.now();
      let visible = true;

      const build = () => {
        const n = W < 700 ? 1000 : 1700;
        const ga = Math.PI * (3 - Math.sqrt(5));
        pts = [];
        for (let i = 0; i < n; i++) {
          const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
          pts.push({
            x: Math.cos(th) * r, y, z: Math.sin(th) * r,
            ox: (Math.random() - 0.5) * W * 1.6, oy: (Math.random() - 0.5) * H * 1.6,
            d: Math.random(),
          });
        }
      };
      const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = stage.clientWidth; H = stage.clientHeight;
        canvas.width = W * dpr; canvas.height = H * dpr;
        // Scale the illustration and globe as one scene, including sidebar resizes.
        const compact = W < 640;
        const unit = Math.min(W / 580, H / 285);
        R = compact ? Math.min(W * 0.29, H * 0.24) : 98 * unit;
        cx = W * (compact ? 0.65 : 0.51);
        cy = H * (compact ? 0.37 : 0.44);
        const armWidth = compact ? W * 0.38 : 192 * unit;
        intro.style.setProperty("--scene-x", cx + "px");
        intro.style.setProperty("--scene-y", cy + "px");
        intro.style.setProperty("--radius", R + "px");
        intro.style.setProperty("--arm-width", armWidth + "px");
        intro.style.setProperty("--arm-left", (cx - R * 0.90 - armWidth) + "px");
        intro.style.setProperty("--arm-top", (cy - armWidth * 0.46) + "px");
        build();
      };

      const ease = (t) => 1 - Math.pow(1 - t, 3);
      const draw = (now) => {
        const s = (now - start) / 1000;
        const a = reduced ? 1 : ease(clamp((s - 0.15) / 2));          // assemble on load
        const sp = clamp(window.scrollY / (intro.offsetHeight * 0.8));  // scroll break-apart
        mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;
        const ry = s * 0.16 + mouse.x * 0.9, rx = -0.32 + mouse.y * 0.5;
        const cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx);

        const buckets = new Map();
        const dot = (x, y, r, color) => {
          let p = buckets.get(color);
          if (!p) { p = new Path2D(); buckets.set(color, p); }
          if (r < 1.1) p.rect(x - r, y - r, r * 2, r * 2);
          else { p.moveTo(x + r, y); p.arc(x, y, r, 0, Math.PI * 2); }
        };
        const q = (v) => Math.round(clamp(v) * 10) / 10;

        // A fine wire mesh gathers height toward the right edge of the frame.
        const wave = new Path2D();
        for (let row = 0; row < FLOOR_ROWS; row++) {
          const v = row / (FLOOR_ROWS - 1);
          for (let col = 0; col < FLOOR_COLS; col++) {
            const u = col / (FLOOR_COLS - 1);
            const x = W * (0.33 + 0.76 * u + v * 0.035);
            const ridge = Math.sin(u * 12 - v * 2.4 + s * 0.22);
            const y = H * (0.92 - u * 0.10 + v * 0.042 - ridge * u * 0.10);
            if (col === 0) wave.moveTo(x, y);
            else wave.lineTo(x, y);
          }
        }

        // Dot globe
        for (const p of pts) {
          const x1 = p.x * cY + p.z * sY, z1 = -p.x * sY + p.z * cY;
          const y1 = p.y * cX - z1 * sX, z2 = p.y * sX + z1 * cX;
          const k = 1 + sp * (0.8 + p.d * 2.8);
          const f = 1 + z2 * 0.18;
          let X = cx + x1 * R * k * f, Y = cy + y1 * R * k * f;
          X = cx + p.ox + (X - cx - p.ox) * a; Y = cy + p.oy + (Y - cy - p.oy) * a;
          const depth = (z2 + 1) / 2;
          const dx = X - mouse.px, dy = Y - mouse.py, near = clamp(1 - (dx * dx + dy * dy) / (130 * 130));
          const rad = (0.44 + depth * 0.68 + near * 0.45) * Math.max(0.85, R / 190);
          const fade = (0.20 + depth * 0.46) * (1 - sp * 0.85);
          dot(X, Y, rad, `rgba(40,40,42,${q(fade)})`);
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        ctx.strokeStyle = "rgba(40,40,42,0.19)";
        ctx.lineWidth = Math.max(0.5, W / 1900);
        ctx.stroke(wave);
        buckets.forEach((path, color) => { ctx.fillStyle = color; ctx.fill(path); });

      };

      const loop = (t) => { if (visible) draw(t); requestAnimationFrame(loop); };
      resize();
      new ResizeObserver(() => { resize(); draw(performance.now()); }).observe(stage);
      intro.addEventListener("pointermove", (e) => {
        const r = stage.getBoundingClientRect();
        mouse.px = e.clientX - r.left; mouse.py = e.clientY - r.top;
        mouse.tx = mouse.px / W - 0.5; mouse.ty = mouse.py / H - 0.5;
      });
      intro.addEventListener("pointerleave", () => { mouse.px = mouse.py = -9999; mouse.tx = mouse.ty = 0; });
      if (reduced) {
        draw(start + 4000);
      } else {
        new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(intro);
        requestAnimationFrame(loop);
      }
    }
  }

  // Back-to-top button
  const toTop = document.createElement("button");
  toTop.className = "to-top";
  toTop.type = "button";
  toTop.setAttribute("aria-label", "Back to top");
  toTop.textContent = "↑";
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.body.appendChild(toTop);

  // Sticky header border + back-to-top visibility
  const header = document.querySelector(".site-header");
  const actionBar = document.querySelector(".home-action-bar");
  const homeHero = document.querySelector("#hero .bento");
  const syncActionBar = () => {
    if (actionBar && homeHero) actionBar.hidden = homeHero.getBoundingClientRect().top >= window.innerHeight;
  };
  if (actionBar && homeHero) {
    const heroObserver = new ResizeObserver(syncActionBar);
    heroObserver.observe(homeHero);
    window.addEventListener("resize", syncActionBar);
    const introSection = document.querySelector(".intro");
    if (introSection) heroObserver.observe(introSection);
    new ResizeObserver(() => {
      toTop.style.bottom = actionBar.hidden ? "" : (actionBar.offsetHeight + 12) + "px";
    }).observe(actionBar);
  }
  const onScroll = () => {
    syncActionBar();
    header && header.classList.toggle("scrolled", window.scrollY > 8);
    toTop.classList.toggle("show", window.scrollY > 700);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu
  const burger = document.querySelector(".burger");
  burger?.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  document.querySelectorAll(".mobile-menu a").forEach((a) =>
    a.addEventListener("click", () => document.body.classList.remove("menu-open"))
  );

  // Marquee: duplicate tracks for seamless loop
  document.querySelectorAll(".marquee").forEach((m) => {
    const track = m.querySelector(".marquee-track");
    if (!track) return;
    const clone = track.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    m.appendChild(clone);
  });

  // Tabs
  document.querySelectorAll("[data-tabs]").forEach((group) => {
    const tabs = group.querySelectorAll(".tab");
    const panels = group.querySelectorAll(".tab-panel");
    tabs.forEach((tab) =>
      tab.addEventListener("click", () => {
        tabs.forEach((t) => t.classList.toggle("active", t === tab));
        panels.forEach((p) => p.classList.toggle("active", p.id === tab.dataset.target));
      })
    );
  });

  // Project levels (programmes page): ARIA state and keyboard support on top of the tabs above.
  // Arrow keys move between levels (both directions, since the list is vertical on desktop and
  // horizontal on mobile), Home / End jump to the ends; only the selected level is in the tab order.
  document.querySelectorAll("[data-tabs].levels").forEach((group) => {
    const tabs = [...group.querySelectorAll('[role="tab"]')];
    const sync = (current) =>
      tabs.forEach((t) => {
        const on = t === current;
        t.setAttribute("aria-selected", on);
        t.tabIndex = on ? 0 : -1;
      });
    // After switching level, bring the section's top back into view if the reader had scrolled past it,
    // so the new level starts at its heading instead of part-way down. Uses the page's scroll-padding-top.
    const toTop = () => {
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      if (group.getBoundingClientRect().top < pad - 1) group.scrollIntoView({ block: "start" });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => { sync(tab); toTop(); });
      tab.addEventListener("keydown", (e) => {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        let next = null;
        if (step) next = tabs[(i + step + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (!next) return;
        e.preventDefault();
        next.focus();
        next.click();
      });
    });
  });

  // Favicon: favicon.svg picks the black or white IRIF mark with prefers-color-scheme (the system
  // theme, not the site's). Browsers only evaluate that when the icon loads, so when the system theme
  // changes while the page is open, re-request it under a new URL and the tab updates without a reload.
  // The PNG fallbacks (Safari) switch through their own media="(prefers-color-scheme: …)" attributes.
  const schemeMQ = window.matchMedia("(prefers-color-scheme: dark)");
  let svgIcon = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
  if (svgIcon && schemeMQ.addEventListener) {
    const base = svgIcon.getAttribute("href");
    schemeMQ.addEventListener("change", () => {
      const fresh = svgIcon.cloneNode();
      fresh.setAttribute("href", `${base}${base.includes("?") ? "&" : "?"}scheme=${schemeMQ.matches ? "dark" : "light"}`);
      svgIcon.replaceWith(fresh);
      svgIcon = fresh;
    });
  }

  // Inner pages: "On this page" contents panel in the hero, built from the sub-navigation.
  // The sub-navigation itself becomes a numbered chapter rail on wide screens (labels on hover).
  const subnav = document.querySelector(".subnav");
  const heroBox = document.querySelector(".page-hero .container");
  if (subnav) {
    const links = [...subnav.querySelectorAll("a")];
    links.forEach((a) => (a.dataset.label = a.textContent.trim()));
    if (heroBox) {
      const toc = document.createElement("nav");
      toc.className = "hero-toc";
      toc.setAttribute("aria-label", "On this page");
      toc.innerHTML =
        `<h5><span>On this page</span><span>${String(links.length).padStart(2, "0")}</span></h5><ol>` +
        links.map((a) => `<li><a href="${a.getAttribute("href")}">${a.innerHTML}</a></li>`).join("") +
        "</ol>";
      heroBox.appendChild(toc);
    }
  }

  // Sub-navigation active state
  const subLinks = document.querySelectorAll(".subnav a, .hero-toc a");
  if (subLinks.length) {
    const sections = [...subLinks].map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            subLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  // Reveal on scroll
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // Countdown (set data-date="YYYY-MM-DDTHH:MM:SS+05:30" on the element to enable)
  document.querySelectorAll("[data-countdown]").forEach((el) => {
    const target = new Date(el.dataset.date);
    if (isNaN(target)) return;
    const parts = el.querySelectorAll("b");
    const tick = () => {
      let s = Math.max(0, Math.floor((target - new Date()) / 1000));
      const vals = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
      vals.forEach((v, i) => parts[i] && (parts[i].textContent = String(v).padStart(2, "0")));
    };
    tick();
    setInterval(tick, 1000);
  });

  // Forms: front-end only until a backend / form service is connected.
  // To go live, set the form's action to your endpoint (e.g. Formspree, Google Apps Script)
  // and remove the preventDefault below.
  document.querySelectorAll("form[data-demo]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      form.classList.add("sent");
      form.querySelector(".form-success")?.scrollIntoView({ behavior: "smooth", block: "center" });
      form.reset();
    });
  });

  // ================= Scroll-controlled animations =================
  const vh = () => window.innerHeight;
  // 0 → element top at `from` of the viewport, 1 → element top at `to`
  const progress = (el, from = 1, to = 0) => clamp((from * vh() - el.getBoundingClientRect().top) / ((from - to) * vh()));

  // Stagger reveal of siblings inside grids
  document.querySelectorAll(".grid, .qf-grid, .steps, .rows, .podium, .partner-bento, .init-bento").forEach((g) => {
    [...g.children].filter((c) => c.classList.contains("reveal")).forEach((c, i) => {
      c.style.transitionDelay = Math.min(i, 5) * 80 + "ms";
    });
  });

  // 1. Dotted reading-progress meter
  const meter = document.createElement("div");
  meter.className = "scroll-meter";
  meter.setAttribute("aria-hidden", "true");
  meter.innerHTML = "<i></i>";
  document.body.appendChild(meter);

  // 2. Number count-up + dot-type "decode" when items come into view
  const GLYPHS = "01#%*+=<>/\\";
  const scramble = (el, dur = 900) => {
    const final = el.textContent;
    if (reduced || !final.trim()) return;
    const t0 = performance.now();
    const step = (t) => {
      const p = clamp((t - t0) / dur);
      const fixed = Math.floor(p * final.length);
      el.textContent = [...final].map((ch, i) =>
        i < fixed || ch === " " ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join("");
      if (p < 1) requestAnimationFrame(step); else el.textContent = final;
    };
    requestAnimationFrame(step);
  };
  const countUp = (el) => {
    const m = el.textContent.match(/^(\D*)(\d+)(.*)$/);
    if (!m || reduced) return m ? null : scramble(el, 1100);
    const [, pre, num, post] = m, target = +num, t0 = performance.now();
    const step = (t) => {
      const p = clamp((t - t0) / 1300);
      el.textContent = pre + Math.round(target * (1 - Math.pow(1 - p, 3))) + post;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const onceIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      onceIO.unobserve(e.target);
      // a word can set its own formation time with data-scramble-ms="…" (default 900 ms)
      e.target.matches(".stat b") ? countUp(e.target) : scramble(e.target, +e.target.dataset.scrambleMs || undefined);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll(".stat b, .serif").forEach((el) => onceIO.observe(el));

  // 3. Scroll-linked targets
  const stepGroups = [...document.querySelectorAll(".steps")];
  if (!reduced) stepGroups.forEach((g) => g.classList.add("scroll-driven"));

  const marquees = [...document.querySelectorAll(".marquee")].map((m) => ({ m, x: 0 }));
  if (!reduced) marquees.forEach(({ m }) => m.classList.add("js"));

  // Programmes: vertical scroll drives a sideways track (pinned section)
  const hs = document.querySelector(".hscroll");
  const hsTrack = hs && hs.querySelector(".hs-track");
  let hsOver = 0;
  const hsSetup = () => {
    if (!hs || !hsTrack) return;
    const on = !reduced && window.innerWidth >= 900;
    hs.classList.toggle("on", on);
    hsTrack.style.transform = "";
    if (!on) { hs.style.height = ""; hsOver = 0; return; }
    const view = hs.querySelector(".hs-sticky").clientWidth;
    hsOver = Math.max(0, hsTrack.offsetWidth - view);
    hs.style.height = vh() + hsOver + "px";
  };
  hsSetup();
  window.addEventListener("resize", hsSetup);
  if (document.fonts) document.fonts.ready.then(hsSetup);

  const pageHero = document.querySelector(".page-hero");
  const heroBg = document.querySelector(".hero .hero-bg");

  const word = document.querySelector(".footer-word");
  let letters = [];
  if (word) {
    word.innerHTML = [...word.textContent].map((c) => `<span>${c}</span>`).join("");
    letters = [...word.children];
  }

  let lastY = window.scrollY, vel = 0, dir = 1;
  const frame = () => {
    const y = window.scrollY;
    const dy = y - lastY; lastY = y;
    if (dy) dir = dy > 0 ? 1 : -1;
    vel += (Math.abs(dy) - vel) * 0.1;

    const max = document.documentElement.scrollHeight - vh();
    meter.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);

    if (!reduced) {
      // Steps light up one by one, connectors fill
      stepGroups.forEach((g) => {
        const p = progress(g, 0.9, 0.35);
        const kids = g.children, n = kids.length;
        [...kids].forEach((k, i) => {
          const local = clamp(p * n - i);
          k.style.setProperty("--f", local.toFixed(3));
          k.classList.toggle("lit", p * n > i + 0.05);
        });
      });

      // Marquee: speed follows scroll velocity and direction
      marquees.forEach((o) => {
        const track = o.m.querySelector(".marquee-track");
        const w = track ? track.offsetWidth : 0;
        if (!w) return;
        o.x -= (0.6 + Math.min(vel, 60) * 0.35) * dir;
        o.x = ((o.x % w) - w) % w;
        const skew = clamp(vel * dir * 0.15, -8, 8);
        o.m.querySelectorAll(".marquee-track").forEach((t) => {
          t.style.transform = `translate3d(${o.x}px,0,0) skewX(${-skew}deg)`;
        });
      });

      if (hsOver) {
        const p = clamp(-hs.getBoundingClientRect().top / hsOver);
        hsTrack.style.transform = `translate3d(${(-p * hsOver).toFixed(1)}px,0,0)`;
      }

      // Parallax
      if (pageHero) pageHero.style.setProperty("--sy", (y * 0.35).toFixed(1));
      if (heroBg) heroBg.style.transform = `translate3d(0, ${(clamp(y / 3000) * 160).toFixed(1)}px, 0)`;

      // Footer letters rise into place
      if (letters.length) {
        const p = y >= max - 2 ? 1 : progress(word, 1, 0.75);
        letters.forEach((l, i) => l.style.setProperty("--l", clamp(p * 1.6 - i * 0.18).toFixed(3)));
      }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
});
