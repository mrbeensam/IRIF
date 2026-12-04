# IRIF: Indian Robotics & Innovation Foundation

Website for the Indian Robotics & Innovation Foundation (IRIF): robotics championships, programmes, sponsors and collaborations.

## Pages

| Page | Contents |
|---|---|
| `index.html` | Dot-matrix intro, hero, quick links, programmes, championship model, sponsors, FAQ |
| `about.html` | About IRIF, collaborations (CIPL, XRobots, Y Robots), activities, objectives |
| `championships.html` | Online Robotics Championship: upcoming season, rules, submission, evaluation, dates, results, registration |
| `programs.html` | Robotics project catalogue, seminars & workshops, labs, events, schools & colleges |
| `sponsors.html` | Sponsorship opportunities, tiers, partners, enquiry form |
| `gallery.html` | Project showcase and achievements |
| `contact.html` | Contact & collaboration form |

## Structure

```
assets/
  css/styles.css   all styling
  js/main.js       shared header/footer, navigation, dot-matrix intro, scroll animations
  img/             IRIF and CIPL logos
  video/           intro video + poster frame
```

The site is static HTML/CSS/JS with no build step. Open `index.html` or serve the folder with any static server.

## Notes

- Forms are front-end only. Connect them to a form service (e.g. Formspree, Google Apps Script) before going live.
- Contact details on `contact.html` are placeholders.
- The home intro is a generative dot-matrix globe drawn on a canvas in `assets/js/main.js` (no video file needed). Scroll-controlled animations (progress meter, robot arm, steps, marquee, parallax, footer) live in the same file and switch off for visitors who prefer reduced motion.
- `assets/video/` is no longer used by the site.
