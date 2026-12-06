
'use strict';

// ===== CONFIG DU SITE (navigation, liens) : source unique =====
const SITE = {
  name: 'Chaumeret Ethan',
  ini: 'CE',
  email: 'ethan.chaumeret@gmail.com',
  linkedin: 'https://www.linkedin.com/in/ethan-chaumeret/',
  github: 'https://github.com/EthanChmt',

  nav: [
    ['Accueil', 'index.html'],
    ['À propos', 'apropos.html'],
    ['Projets', 'projets/index.html'],
    ['Labo', 'labo.html'],
    ['CV', 'cv/index.html'],
    ['Contact', 'contact.html']
  ]
};

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {

  const R = document.body.dataset.root || '';
  const $ = (s, c = document) => [...c.querySelectorAll(s)];

  // =====================================================
  // NAVIGATION + FOOTER + PROGRESSION + MODE CLAIR/SOMBRE
  // =====================================================

  // Navigation
  document.body.insertAdjacentHTML('afterbegin',
    `<div id="progress"></div>
     <header class="nav">
       <a class="logo" href="${R}index.html">${SITE.ini}<span>.</span></a>

       <nav id="menu" aria-label="Navigation principale">
         ${SITE.nav.map(([t, h]) =>
           `<a href="${R}${h}">${t}</a>`
         ).join('')}

         <button class="icon-btn" id="mode"
           type="button" aria-label="Basculer clair/sombre">◐</button>
       </nav>

       <button class="icon-btn burger" id="burger"
         type="button" aria-label="Menu"
         aria-expanded="false">☰</button>
     </header>`);

  // Footer sans copyright ni slogan
  document.body.insertAdjacentHTML('beforeend',
    `<footer>
       <a href="mailto:${SITE.email}">E-mail</a>
       <a href="${SITE.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
       <a href="${SITE.github}" target="_blank" rel="noopener">GitHub</a>
     </footer>`);

  // =====================================================
  // LIEN ACTIF DANS LA NAVIGATION
  // =====================================================

  const path = location.pathname.replace(/\/$/, '/index.html');

  $('#menu a').forEach(a => {
    const p = new URL(a.href).pathname;

    if (
      p === path ||
      (p.includes('/projets/') && path.includes('/projets/'))
    ) {
      a.classList.add('on');
    }
  });

  // =====================================================
  // MENU MOBILE
  // =====================================================

  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');

  burger.onclick = () => {
    const isOpen = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(isOpen));
  };

  // =====================================================
  // MODE CLAIR / SOMBRE
  // =====================================================

  document.getElementById('mode').onclick = () => {

    const r = document.documentElement;
    const m = r.dataset.mode === 'light' ? 'dark' : 'light';

    r.dataset.mode = m;

    try {
      localStorage.setItem('mode', m);
    } catch (e) {}

  };

  // =====================================================
  // BARRE DE PROGRESSION
  // =====================================================

  const prog = document.getElementById('progress');

  addEventListener('scroll', () => {
    const maxScroll = document.documentElement.scrollHeight - innerHeight;

    prog.style.width = maxScroll > 0
      ? (scrollY / maxScroll * 100) + '%'
      : '0%';
  }, { passive: true });

  // =====================================================
  // TRANSITIONS ENTRE PAGES
  // =====================================================

  document.addEventListener('click', e => {

    const a = e.target.closest('a');

    if (
      !a ||
      a.target ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      a.origin !== location.origin ||
      a.hasAttribute('download') ||
      (a.hash && a.pathname === location.pathname)
    ) {
      return;
    }

    e.preventDefault();
    document.body.classList.add('leaving');

    setTimeout(() => {
      location.href = a.href;
    }, RM ? 0 : 250);

  });

  addEventListener('pageshow', () => {
    document.body.classList.remove('leaving');
  });

  // =====================================================
  // REVELATIONS AU SCROLL, COMPTEURS, BARRES, PIPELINE
  // =====================================================

  const io = new IntersectionObserver(es => {

    es.forEach(e => {

      if (!e.isIntersecting) return;

      const el = e.target;
      io.unobserve(el);

      el.classList.add('in');

      if (el.dataset.count) countUp(el);

      if (el.classList.contains('bars')) drawBars(el);

      if (el.classList.contains('pipeline')) {
        [...el.children].forEach((li, i) => {
          setTimeout(
            () => li.classList.add('on'),
            RM ? 0 : i * 450
          );
        });
      }

    });

  }, { threshold: .25 });

  $('.reveal,[data-count],.bars,.pipeline').forEach(el => {
    io.observe(el);
  });

  function countUp(el) {

    const end = +el.dataset.count;
    const suf = el.dataset.suffix || '';
    const t0 = performance.now();

    (function f(t) {

      const p = RM
        ? 1
        : Math.min((t - t0) / 1500, 1);

      el.textContent =
        Math.round(end * (1 - Math.pow(1 - p, 3)))
          .toLocaleString('fr-FR') + suf;

      if (p < 1) requestAnimationFrame(f);

    })(t0);

  }

  function drawBars(el) {

    const v = el.dataset.values
      .split(',')
      .map(s => s.split(':'));

    const max = Math.max(...v.map(x => +x[1]));

    el.innerHTML = v.map(([l, n]) =>
      `<div class="bar" title="${l} : ${n}">
         <span>${n}</span>
         <i></i>
         <span>${l}</span>
       </div>`
    ).join('');

    requestAnimationFrame(() => {

      $('i', el).forEach((i, k) => {
        i.style.height = (v[k][1] / max * 80) + '%';
      });

    });

  }

  // =====================================================
  // TEXTE QUI S'ECRIT
  // =====================================================

  $('[data-typed]').forEach(el => {

    const w = el.dataset.typed.split('|');

    let i = 0;
    let j = 0;
    let del = false;

    if (RM) {
      el.textContent = w[0];
      return;
    }

    (function tick() {

      const s = w[i];
      el.textContent = s.slice(0, j);

      if (!del && j === s.length) {
        del = true;
        return setTimeout(tick, 1400);
      }

      if (del && j === 0) {
        del = false;
        i = (i + 1) % w.length;
      }

      j += del ? -1 : 1;

      setTimeout(tick, del ? 30 : 60);

    })();

  });

  // =====================================================
  // FILTRES DES PROJETS
  // =====================================================

  $('.filters button').forEach(b => {

    b.onclick = () => {

      $('.filters button').forEach(x => {
        x.classList.remove('on');
      });

      b.classList.add('on');

      $('[data-cat]').forEach(c => {

        c.hidden =
          b.dataset.f !== 'all' &&
          !c.dataset.cat.split(' ').includes(b.dataset.f);

      });

    };

  });

  // =====================================================
  // GALERIE LIGHTBOX
  // =====================================================

  $('.gallery img').forEach(i => {

    i.onclick = () => {

      const o = document.createElement('div');
      o.className = 'lightbox';

      o.innerHTML =
        `<img src="${i.dataset.full || i.src}" alt="${i.alt}">`;

      o.onclick = () => o.remove();

      document.body.append(o);

    };

  });

  // =====================================================
  // COMPARAISON AVANT / APRES
  // =====================================================

  $('.compare').forEach(c => {

    const a = c.querySelector('.after');
    const r = c.querySelector('input');

    const set = v => {
      c.style.setProperty('--p', v + '%');
      a.style.clipPath = `inset(0 0 0 ${v}%)`;
    };

    r.oninput = () => set(r.value);
    set(r.value);

  });

  // =====================================================
  // EFFET TILT
  // =====================================================

  if (!RM) {

    $('.tilt').forEach(t => {

      t.onmousemove = e => {

        const b = t.getBoundingClientRect();

        t.style.transform =
          `perspective(700px)
           rotateY(${((e.clientX - b.left) / b.width - .5) * 10}deg)
           rotateX(${-((e.clientY - b.top) / b.height - .5) * 10}deg)
           translateY(-4px)`;

      };

      t.onmouseleave = () => {
        t.style.transform = '';
      };

    });

  }

  // =====================================================
  // PARALLAXE
  // =====================================================

  const par = $('[data-parallax]');

  if (par.length && !RM) {

    addEventListener('scroll', () => {

      par.forEach(p => {
        p.style.transform =
          `translateY(${scrollY * p.dataset.parallax}px)`;
      });

    }, { passive: true });

  }

  // =====================================================
  // ORBITE
  // =====================================================

  $('.orbit').forEach(o => {

    const s = $('.sat', o);
    let t = 0;

    (function f() {

      t += .004;

      s.forEach((e, i) => {

        const a = t + i * 2 * Math.PI / s.length;

        e.style.left = 50 + 50 * Math.cos(a) + '%';
        e.style.top = 50 + 50 * Math.sin(a) + '%';

      });

      if (!RM) requestAnimationFrame(f);

    })();

  });

  // =====================================================
  // FORMULAIRE DE CONTACT
  // =====================================================

  $('form[data-mailto]').forEach(f => {

    f.addEventListener('submit', e => {

      if (!f.action.includes('VOTRE')) return;

      e.preventDefault();

      const d = new FormData(f);

      location.href =
        `mailto:${SITE.email}` +
        `?subject=${encodeURIComponent(
          'Contact portfolio — ' + d.get('name')
        )}` +
        `&body=${encodeURIComponent(
          d.get('message') + '\n\n' + d.get('email')
        )}`;

    });

  });

});
