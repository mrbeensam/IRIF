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
  {
    label: "Programmes",
    href: "programs.html",
    children: [
      { label: "Robotics Projects", desc: "Beginner to advanced builds", href: "programs.html#projects" },
      { label: "Seminars & Workshops", desc: "Hands-on sessions on campus", href: "programs.html#workshops" },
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

function currentPage() {
  const p = location.pathname.split("/").pop();
  return p === "" ? "index.html" : p;
}

function renderHeader() {
  const page = currentPage();
  const items = NAV.map((item) => {
    const active = item.href === page ? " active" : "";
    if (!item.children) return `<li class="${active}"><a href="${item.href}">${item.label}</a></li>`;
    const sub = item.children
      .map((c) => `<a href="${c.href}"><strong>${c.label}</strong><small>${c.desc}</small></a>`)
      .join("");
    return `<li class="${active}"><a href="${item.href}" aria-haspopup="true">${item.label} ${chevron}</a><div class="dropdown">${sub}</div></li>`;
  }).join("");

  const mobile = NAV.map((item) => {
    if (!item.children) return `<a href="${item.href}">${item.label} <span>↗</span></a>`;
    return `<h5>${item.label}</h5>` + item.children.map((c) => `<a href="${c.href}">${c.label} <span>↗</span></a>`).join("");
  }).join("");

  return `
  <header class="site-header">
    <div class="container nav-inner">
      <a class="brand" href="index.html" aria-label="IRIF home">
        <img class="brand-logo" src="assets/img/irif-mark.png" alt="IRIF" width="96" height="58" />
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
          <img class="footer-logo" src="assets/img/irif-logo.png" alt="IRIF, Indian Robotics &amp; Innovation Foundation" />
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
  if (f) f.outerHTML = renderFooter();

  // Intro: background video plays slowly; IRIF logo + name appear right away
  const intro = document.querySelector(".intro");
  if (intro) {
    const iv = intro.querySelector("video");
    const SPEED = 0.6; // background playback speed (1 = normal)
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (iv) {
      const slow = () => { iv.defaultPlaybackRate = SPEED; iv.playbackRate = SPEED; };
      slow();
      iv.addEventListener("loadedmetadata", slow);
      iv.addEventListener("play", slow);
      if (reduced) {
        iv.removeAttribute("autoplay");
        iv.pause();
      } else {
        // Save battery: pause only while the intro is scrolled out of view
        new IntersectionObserver(([e]) => {
          e.isIntersecting ? iv.play().catch(() => {}) : iv.pause();
        }).observe(iv);
      }
    }
    requestAnimationFrame(() => setTimeout(() => intro.classList.add("revealed"), 120));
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
  const onScroll = () => {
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

  // Sub-navigation active state
  const subLinks = document.querySelectorAll(".subnav a");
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
});
