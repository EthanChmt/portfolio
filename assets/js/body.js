// Corps humain instrumenté. TOUT le contenu (DOM, SIT, S) est éditable : adapte-le à ce que tu maîtrises vraiment.
document.addEventListener('DOMContentLoaded', () => {
  const R = document.getElementById('body'); if (!R) return;
  const $ = id => document.getElementById(id), css = v => getComputedStyle(document.body).getPropertyValue(v).trim();
  const COLH = { bio: 'var(--a)', phy: 'var(--b)', psy: '#fb923c' };
  let CA, CB, CM; const rc = () => { CA = css('--a') || '#5eead4'; CB = css('--b') || '#a78bfa'; CM = css('--mut') || '#888'; }; rc(); setInterval(rc, 2000);

  // ---------- Compétences par domaine (à adapter) ----------
  const DOM = {
    bio: { n: 'Biomécanique', items: ['Capture du mouvement 3D (Qualisys) : cinématique, angles articulaires, vitesses', 'Dynamique : forces de réaction du sol, centre de pression, charge mécanique', 'Analyse de la marche, du geste et de la posture', 'Ergonomie : contraintes physiques, prévention des troubles musculo-squelettiques'] },
    phy: { n: 'Physiologie', items: ["EMG de surface : intensité d'activation, timing, fatigue musculaire", 'Fréquence cardiaque et variabilité : charge physiologique, récupération', "Traitement du signal : filtrage, détection d'événements, normalisation", 'Relier effort, fatigue et performance'] },
    psy: { n: 'Psychologie', items: ['EEG : vigilance, attention, charge mentale (rythmes alpha / thêta)', "Pupillométrie : effort cognitif et niveau d'éveil", 'Mesures subjectives : NASA-TLX, stress, confiance', "Plans d'expérience, statistiques, interprétation des effets"] }
  };
  // ---------- Situations : tout le corps réagit ----------
  const SIT = {
    rest:   { hr: 62,  rm: 45, emg: .25, f: .9, grf: 1.1, pup: 4,   alpha: 1,  theta: .4, etat: 'Conditions nominales', sys: 'Aucune adaptation : le système reste en mode standard.', self: 'Maintenir le rythme ; bon moment pour travailler la technique.' },
    phys:   { hr: 135, rm: 8,  emg: .9,  f: 1.6, grf: 1.8, pup: 4.6, alpha: .7, theta: .5, etat: 'Charge physique en hausse', sys: 'Proposer une pause, ajuster la cadence ou le poste de travail.', self: "Ajuster l'intensité et planifier la récupération." },
    mental: { hr: 84,  rm: 25, emg: .3,  f: .9, grf: 1.1, pup: 5.6, alpha: .45, theta: 1.1, etat: 'Charge mentale élevée', sys: "Simplifier l'interface, hiérarchiser et différer les alertes non critiques.", self: 'Découper la tâche, faire une micro-pause, réduire les interruptions.' }
  };
  // ---------- Capteurs (à adapter) ----------
  const emgT = { mesure: "Activité électrique du muscle (µV) : intensité de contraction, moment d'activation, signes de fatigue (baisse de la fréquence médiane).", sys: 'Dimensionner efforts, cadences et postes pour rester sous les seuils de fatigue.', self: 'Cibler le renforcement, détecter les compensations, planifier la récupération.' };
  const S = [
    { id: 'mocap', kind: 'mocap', dom: 'bio', x: 212, y: 168, nom: 'Qualisys · marqueurs de capture du mouvement', mesure: 'Positions 3D de marqueurs réfléchissants à haute fréquence : angles articulaires, vitesses, trajectoires, symétrie du geste.', sys: "Adapter le poste, la géométrie d'une interface et les zones d'atteinte aux gestes réels.", self: 'Corriger la technique, réduire les contraintes articulaires, prévenir les blessures.' },
    { id: 'force', kind: 'force', dom: 'bio', x: 150, y: 464, nom: 'Plateforme de force', mesure: "Forces de réaction du sol et centre de pression : équilibre, répartition des appuis, charge mécanique à chaque pas.", sys: 'Concevoir sols, sièges et supports qui limitent instabilité et fatigue posturale.', self: 'Optimiser la posture, la symétrie et la répartition des appuis.' },
    { id: 'emg-trap', kind: 'emg', dom: 'phy', x: 124, y: 90, nom: 'EMG · trapèzes', gain: .6, mg: 2.5, ph: .1, ...emgT, mesure: emgT.mesure + ' Ici : tension posturale et stress.' },
    { id: 'emg-bic', kind: 'emg', dom: 'phy', x: 97, y: 138, nom: 'EMG · biceps', gain: .5, mg: 1, ph: .4, ...emgT, mesure: emgT.mesure + ' Ici : préhension et port de charge.' },
    { id: 'emg-quad', kind: 'emg', dom: 'phy', x: 134, y: 255, nom: 'EMG · quadriceps', gain: 1, mg: 1, ph: 0, ...emgT, mesure: emgT.mesure + " Ici : locomotion et appui." },
    { id: 'emg-gast', kind: 'emg', dom: 'phy', x: 127, y: 375, nom: 'EMG · gastrocnémiens', gain: .9, mg: 1, ph: .3, ...emgT, mesure: emgT.mesure + ' Ici : propulsion à la marche et à la course.' },
    { id: 'hr', kind: 'hr', dom: 'phy', x: 138, y: 122, nom: 'Fréquence cardiaque (ECG / ceinture)', mesure: 'Fréquence cardiaque et variabilité (intervalles RR, RMSSD) : charge physiologique, stress, récupération.', sys: "Détecter la surcharge de l'opérateur et déclencher une adaptation (pauses, rythme, alertes).", self: "Piloter l'intensité et la récupération." },
    { id: 'pupil', kind: 'pupil', dom: 'psy', x: 150, y: 52, nom: 'Pupillométrie (eye-tracker)', mesure: "Diamètre pupillaire (mm) : indicateur sensible de l'effort cognitif et de l'éveil, après correction de la luminosité.", sys: "Mesurer l'effort cognitif qu'impose une interface et comparer des conceptions.", self: 'Repérer ses pics de charge et ajuster sa stratégie de travail.' },
    { id: 'eeg', kind: 'eeg', dom: 'psy', x: 150, y: 28, nom: 'EEG · activité cérébrale', mesure: 'Rythmes cérébraux : l\'alpha baisse et le thêta frontal monte quand la charge mentale augmente ; marqueurs de vigilance et d\'attention.', sys: "Détecter une baisse de vigilance et adapter dynamiquement la présentation de l'information.", self: "Repérer ses moments de fatigue mentale et entraîner l'attention." }
  ];
  const MK = [[106,100],[194,100],[88,168],[212,168],[80,232],[220,232],[130,210],[170,210],[128,310],[172,310],[126,430],[174,430],[116,446],[184,446],[150,86],[150,208],[140,40],[160,40]];
  const BONES = [[106,100,194,100],[130,210,170,210],[150,86,150,208],[106,100,88,168],[88,168,80,232],[194,100,212,168],[212,168,220,232],[130,210,128,310],[128,310,126,430],[126,430,116,446],[170,210,172,310],[172,310,174,430],[174,430,184,446]];

  // ---------- Dessin du corps ----------
  const svg = $('body-svg');
  svg.innerHTML = `<g fill="var(--mut)" fill-opacity=".08" stroke="var(--mut)" stroke-opacity=".3"><circle cx="150" cy="50" r="24"/><path d="M106 96 Q150 84 194 96 L188 206 Q150 218 112 206 Z"/></g>
  <g fill="none" stroke="var(--mut)" stroke-opacity=".14" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="15" d="M106 102 L88 168 L80 232"/><path stroke-width="15" d="M194 102 L212 168 L220 232"/><path stroke-width="22" d="M130 210 L128 310 L126 430"/><path stroke-width="22" d="M170 210 L172 310 L174 430"/></g>
  <ellipse cx="118" cy="447" rx="20" ry="7" fill="var(--mut)" fill-opacity=".15"/><ellipse cx="182" cy="447" rx="20" ry="7" fill="var(--mut)" fill-opacity=".15"/>
  <rect x="60" y="456" width="180" height="16" rx="4" fill="var(--a)" fill-opacity=".15" stroke="var(--a)" stroke-opacity=".6"/>
  <g stroke="var(--a)" stroke-opacity=".7" stroke-width="1.5">${BONES.map(b => `<line x1="${b[0]}" y1="${b[1]}" x2="${b[2]}" y2="${b[3]}"/>`).join('')}</g>
  <g stroke="var(--b)" stroke-width="4" stroke-linecap="round"><line id="grf-l" x1="96" y1="456" x2="96" y2="440"/><line id="grf-r" x1="204" y1="456" x2="204" y2="440"/></g>
  <path d="M128 40 Q150 12 172 40" fill="none" stroke="#fb923c" stroke-opacity=".6" stroke-dasharray="3 3"/>
  ${[[130,38],[140,26],[150,22],[160,26],[170,38]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.5" fill="#fb923c"/>`).join('')}
  <circle cx="142" cy="52" r="2.5" fill="none" stroke="var(--mut)"/><circle cx="158" cy="52" r="2.5" fill="none" stroke="var(--mut)"/>
  ${MK.map(p => `<circle class="mk" data-id="mocap" cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--a)" stroke="#fff" stroke-width="1"/>`).join('')}
  ${S.map(s => `<g class="hot" data-id="${s.id}" data-d="${s.dom}" tabindex="0" role="button" aria-label="${s.nom}" transform="translate(${s.x} ${s.y})"><circle class="ring" r="9" fill="none" stroke="${COLH[s.dom]}" stroke-width="2"/><circle r="6" fill="${COLH[s.dom]}" stroke="#fff" stroke-width="1.5"><title>${s.nom}</title></circle></g>`).join('')}`;

  // ---------- Visualisations en direct (une par type de capteur) ----------
  let sel = 'mocap', dom = 'bio', sit = 'rest', tgt = 'sys', cv, cx, t = 0, cc = '#fff';
  const g = (x, c, w) => Math.exp(-(((x - c) / w) ** 2)), nz = k => { const s = Math.sin(k * 127.1) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  const plot = (fn, sp, col, lw = 2) => { cx.strokeStyle = col; cx.lineWidth = lw; cx.beginPath();
    for (let x = 0; x <= 360; x += .5) { const y = 65 - fn(t - (360 - x) / sp) * 55; x ? cx.lineTo(x, y) : cx.moveTo(x, y); } cx.stroke(); };
  const knee = (tm, P) => { const ph = (tm * P.f) % 1, A = 1 + (P.f - .9) * .6; return 30 + A * (22 * Math.sin(2 * Math.PI * ph - 1.3) + 8 * Math.sin(4 * Math.PI * ph)); };
  const emgAmp = (P, s) => (sit === 'mental' ? s.mg : 1) * P.emg * s.gain;
  const M = (a, b) => `<div><b>${a}</b><span>${b}</span></div>`;
  const V = {
    mocap: { d: P => plot(tm => (knee(tm, P) - 35) / 40, 60, CA, 2.5),
      m: P => { let mx = 0; for (let i = 0; i < 100; i++) mx = Math.max(mx, knee(i / 100 / P.f, P)); return M(Math.round(mx) + '°', 'flexion max du genou') + M(Math.round(P.f * 120), 'pas / min'); } },
    emg: { d: (P, s) => { const a = emgAmp(P, s), env = tm => Math.min(1, a * (.25 + .75 * Math.pow(Math.max(0, Math.sin(2 * Math.PI * ((tm * P.f + s.ph) % 1))), 2)));
        plot(tm => nz(Math.floor(tm * 500)) * env(tm) * 1.4, 80, CM, 1); plot(env, 80, cc, 2.5); plot(tm => -env(tm), 80, cc, 2.5); },
      m: (P, s) => M(Math.round(Math.min(95, emgAmp(P, s) * 85)) + ' %', 'activation (≈ % MVC)') + M(sit === 'phys' ? 'en hausse' : (s.id === 'emg-trap' && sit === 'mental' ? 'tension ↑' : 'faible'), 'fatigue / tension') },
    hr: { d: P => { const T = 60 / P.hr; plot(tm => { const p = (tm % T) / T; return .12 * g(p, .16, .03) - .1 * g(p, .255, .008) + g(p, .27, .012) - .22 * g(p, .285, .01) + .28 * g(p, .5, .06) - .25; }, 60, cc, 2); },
      m: P => M(P.hr, 'bpm') + M(Math.round(60000 / P.hr) + ' ms', 'intervalle RR') + M(P.rm + ' ms', 'RMSSD (simulé)') },
    force: { d: P => plot(tm => { const u = ((tm * P.f) % 1) / .6; return (u > 1 ? 0 : P.grf * (g(u, .22, .17) + g(u, .78, .17))) / 1.2 - .9; }, 80, CB, 2.5),
      m: P => M(P.grf.toFixed(1) + ' PC', 'pic de force verticale') + M('60 %', "du cycle en appui") },
    pupil: { d: P => { const dm = tm => P.pup + .25 * Math.sin(tm * 1.1) + .15 * Math.sin(tm * 2.7) + (sit === 'mental' ? .35 * Math.sin(tm * .6) : 0);
        cx.fillStyle = CM; cx.globalAlpha = .25; cx.beginPath(); cx.arc(60, 65, 42, 0, 7); cx.fill(); cx.globalAlpha = 1;
        cx.fillStyle = '#0a0d12'; cx.beginPath(); cx.arc(60, 65, dm(t) * 6.5, 0, 7); cx.fill();
        cx.fillStyle = '#fff'; cx.globalAlpha = .7; cx.beginPath(); cx.arc(74, 52, 4, 0, 7); cx.fill(); cx.globalAlpha = 1;
        cx.strokeStyle = cc; cx.lineWidth = 2; cx.beginPath(); cx.arc(60, 65, 42, 0, 7); cx.stroke();
        cx.beginPath(); for (let x = 130; x <= 360; x++) { const y = 65 - ((dm(t - (360 - x) / 30) - 5) / 2.5) * 55; x === 130 ? cx.moveTo(x, y) : cx.lineTo(x, y); } cx.stroke(); },
      m: P => M(P.pup.toFixed(1) + ' mm', 'diamètre moyen') + M((P.pup >= 4 ? '+' : '') + Math.round((P.pup / 4 - 1) * 100) + ' %', 'vs repos') + M(sit === 'mental' ? 'élevée' : sit === 'phys' ? 'modérée' : 'faible', 'charge cognitive') },
    eeg: { d: P => plot(tm => { const am = .8 + .2 * Math.sin(tm * .7); return Math.max(-1.1, Math.min(1.1, (P.alpha * Math.sin(2 * Math.PI * 10 * tm + 1.5 * Math.sin(tm * .9)) + P.theta * Math.sin(2 * Math.PI * 6 * tm)) * .5 * am + .12 * nz(Math.floor(tm * 200)))); }, 120, cc, 1.5),
      m: P => M(Math.round(P.alpha * 100) + ' %', 'puissance alpha (rel.)') + M(Math.round(P.theta / .4 * 100) + ' %', 'puissance thêta (rel.)') + M((P.theta / P.alpha).toFixed(2), 'ratio θ / α') }
  };

  // ---------- Panneau latéral ----------
  const render = () => { const P = SIT[sit], s = S.find(o => o.id === sel);
    $('body-tabs').innerHTML = Object.keys(DOM).map(d => `<button data-dom="${d}" class="${d === dom ? 'on' : ''}" style="color:${COLH[d]}">${DOM[d].n}</button>`).join('');
    $('body-skills').innerHTML = DOM[dom].items.map(i => `<li>${i}</li>`).join('');
    svg.querySelectorAll('.hot').forEach(h => { h.classList.toggle('sel', h.dataset.id === sel); h.style.opacity = h.dataset.d === dom ? 1 : .35; });
    svg.querySelectorAll('.mk').forEach(m => m.style.opacity = dom === 'bio' ? 1 : .3);
    svg.querySelector('[data-id=hr] .ring').style.animationDuration = 60 / P.hr + 's';
    $('body-card').innerHTML = `<div class="card-s"><h3 style="color:${COLH[s.dom]}">${s.nom}</h3><p class="note" style="margin:2px 0 8px">${DOM[s.dom].n} · signal simulé</p><p>${s.mesure}</p><canvas id="body-c" width="360" height="130"></canvas><div class="metrics">${V[s.kind].m(P, s)}</div><p style="margin-top:12px"><b>Vers ${tgt === 'sys' ? 'le système' : "l'humain"} :</b> ${s[tgt]}</p></div>`;
    cv = $('body-c'); cx = cv.getContext('2d');
    $('body-loop').innerHTML = `<b>État détecté :</b> ${P.etat} &nbsp;→&nbsp; <b>Action ${tgt === 'sys' ? 'du système' : "pour l'humain"} :</b> ${P[tgt]}`; };
  const pick = id => { sel = id; dom = S.find(o => o.id === id).dom; render(); };
  svg.onclick = e => { const h = e.target.closest('[data-id]'); if (h) pick(h.dataset.id); };
  svg.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { const h = e.target.closest('[data-id]'); if (h) { e.preventDefault(); pick(h.dataset.id); } } };
  $('body-tabs').onclick = e => { const b = e.target.closest('button'); if (b) { dom = b.dataset.dom; sel = S.find(o => o.dom === dom).id; render(); } };
  R.querySelectorAll('[data-sit]').forEach(b => b.onclick = () => { sit = b.dataset.sit; R.querySelectorAll('[data-sit]').forEach(o => o.classList.toggle('on', o === b)); render(); });
  R.querySelectorAll('[data-tgt]').forEach(b => b.onclick = () => { tgt = b.dataset.tgt; R.querySelectorAll('[data-tgt]').forEach(o => o.classList.toggle('on', o === b)); render(); });
  render();

  // ---------- Boucle d'animation ----------
  let v = false; new IntersectionObserver(e => v = e[0].isIntersecting).observe(R);
  const gl = $('grf-l'), gr = $('grf-r');
  (function loop() { requestAnimationFrame(loop); if (!v || !cx) return; t = performance.now() / 1000;
    const P = SIT[sit], s = S.find(o => o.id === sel); cc = { bio: CA, phy: CB, psy: '#fb923c' }[s.dom];
    cx.clearRect(0, 0, 360, 130); cx.globalAlpha = .25; cx.strokeStyle = CM; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(0, 65); cx.lineTo(360, 65); cx.stroke(); cx.globalAlpha = 1;
    V[s.kind].d(P, s);
    gl.setAttribute('y2', 456 - (6 + 14 * P.grf * Math.abs(Math.sin(Math.PI * P.f * t)))); gr.setAttribute('y2', 456 - (6 + 14 * P.grf * Math.abs(Math.cos(Math.PI * P.f * t)))); })();
});