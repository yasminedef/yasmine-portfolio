/* =========================================================
   INTRO CINÉMATIQUE — SPLIT-FLAP
   ========================================================= */

(function initIntro() {
  const introScreen = document.getElementById('intro-screen');
  if (!introScreen) return;

  const skipBtn    = document.getElementById('skip-btn');
  const monogram   = document.getElementById('monogram');
  const rowYasmine = document.getElementById('row-yasmine');
  const rowAmalou  = document.getElementById('row-amalou');

  // 🔧 Personnalise ici
  const LINE_1 = 'YASMINE';
  const LINE_2 = 'DEFFOUS';   // ou 'AMALOU'

  function wait(ms) {
    return new Promise(res => setTimeout(res, ms));
  }

  function buildRow(container, text) {
    container.innerHTML = '';
    [...text].forEach(char => {
      const tile = document.createElement('div');
      tile.className = 'flap-tile';

      const inner = document.createElement('div');
      inner.className = 'flap-inner';

      const face = document.createElement('div');
      face.className = 'flap-face';
      face.textContent = char === ' ' ? '' : char;

      inner.appendChild(face);
      tile.appendChild(inner);
      container.appendChild(tile);
    });
    return container.querySelectorAll('.flap-tile');
  }

  function revealTiles(tiles, startDelay = 0, step = 90) {
    return new Promise(resolve => {
      tiles.forEach((tile, i) => {
        setTimeout(() => {
          tile.classList.add('revealed');
          setTimeout(() => tile.classList.add('flip'), 10);
          if (i === tiles.length - 1) {
            setTimeout(() => {
              tiles.forEach(t => t.classList.remove('flip'));
              resolve();
            }, 600);
          }
        }, startDelay + i * step);
      });
    });
  }

  async function runIntro() {
    document.body.classList.add('loading');

    // 1) Monogramme
    monogram.classList.add('active');
    await wait(1100);
    monogram.classList.remove('active');
    monogram.classList.add('fade-out');
    await wait(600);
    monogram.classList.remove('fade-out');

    // 2) Ligne 1
    const tiles1 = buildRow(rowYasmine, LINE_1);
    await revealTiles(tiles1, 150, 95);
    await wait(500);

    // 3) Ligne 2
    const tiles2 = buildRow(rowAmalou, LINE_2);
    await revealTiles(tiles2, 150, 95);
    await wait(900);

    // 4) Sortie cinématique
    rowYasmine.classList.add('depart-top');
    rowAmalou.classList.add('depart-bottom');

    await wait(1000);
    introScreen.classList.add('hidden');

    // 5) Nettoyage
    await wait(800);
    introScreen.remove();
    document.body.classList.remove('loading');

    if (typeof window.onIntroFinished === 'function') {
      window.onIntroFinished();
    }
  }

  // Skip
  let skipped = false;
  function skipIntro() {
    if (skipped) return;
    skipped = true;
    introScreen.classList.add('hidden');
    setTimeout(() => {
      introScreen.remove();
      document.body.classList.remove('loading');
      if (typeof window.onIntroFinished === 'function') {
        window.onIntroFinished();
      }
    }, 500);
  }
  skipBtn.addEventListener('click', skipIntro);

  if (document.readyState === 'complete') runIntro();
  else window.addEventListener('load', runIntro);
})();/* =========================================================
   YASMINE — PORTFOLIO INTERACTIONS
   All the JS in one clean file, organized by feature.
   ========================================================= */


/* =========================================================
   1. MOBILE NAVIGATION
   Toggles the hamburger menu and closes it on link click
   ========================================================= */

const navToggle = document.querySelector('.nav-toggle');
const navLinks  = document.querySelector('.nav-links');

// Open / close menu when hamburger is clicked
navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('active');
  navToggle.classList.toggle('open');
});

// Close menu when any nav link is clicked (better mobile UX)
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('active');
    navToggle.classList.remove('open');
  });
});


/* =========================================================
   2. SCROLL REVEAL ANIMATIONS
   Every section fades in + slides up as it enters the viewport.
   We use IntersectionObserver — a modern, performant browser API.
   ========================================================= */

// First, mark every major section as "reveal-ready"
const revealElements = document.querySelectorAll(
  '.section-header, .about-intro, .about-card, .skill-card, .project-card, .timeline-item, .creative-item, .contact-content'
);

// Add the starting state class (hidden + slightly down)
revealElements.forEach(el => el.classList.add('reveal'));

// Observer: fires when an element enters the viewport
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('reveal-visible');
      // Stop watching once it's revealed (no need to re-animate)
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.15,       // fire when 15% of element is visible
  rootMargin: '0px 0px -50px 0px'  // wait until slightly before it fully enters
});

// Start observing each element
revealElements.forEach(el => revealObserver.observe(el));


/* =========================================================
   3. STAGGERED REVEALS
   Cards inside a grid appear one after another (nicer than all at once)
   ========================================================= */

document.querySelectorAll('.about-cards, .skills-grid, .projects-grid, .creative-grid')
  .forEach(grid => {
    const children = grid.children;
    Array.from(children).forEach((child, index) => {
      // Delay each child a bit more than the previous one
      child.style.transitionDelay = `${index * 0.08}s`;
    });
  });


/* =========================================================
   4. ACTIVE NAV LINK ON SCROLL
   Highlights the navbar link of the section currently in view.
   ========================================================= */

const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

const activeSectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');

      // Remove active from all links, then add to the matching one
      navAnchors.forEach(a => a.classList.remove('active-link'));
      const currentLink = document.querySelector(`.nav-links a[href="#${id}"]`);
      if (currentLink) currentLink.classList.add('active-link');
    }
  });
}, {
  threshold: 0.4,          // section must be 40% visible to count as "active"
  rootMargin: '-80px 0px -50% 0px'  // account for the fixed navbar
});

sections.forEach(section => activeSectionObserver.observe(section));
