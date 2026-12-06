document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id), css = v => getComputedStyle(document.body).getPropertyValue(v).trim();
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const vis = el => { let v = false; new IntersectionObserver(e => v = e[0].isIntersecting).observe(el); return () => v; };
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 2;
  let CA, CB, CM; const rc = () => { CA = css('--a') || '#5eead4'; CB = css('--b') || '#a78bfa'; CM = css('--mut') || '#888'; }; rc(); setInterval(rc, 2000);

  // ============ EMG : brut → enveloppe RMS → détection par seuil ============
  const E = $('emg');
  if (E) { const c = E.querySelector('canvas'), x = c.getContext('2d'), W = c.width, H = c.height, N = W;
    const raw = Array(N).fill(0), env = Array(N).fill(0), sq = []; let sum = 0, eff = 0, tgt = 0, act = false, cnt = 0, fr = 0;
    const bt = $('emg-btn'), wi = $('emg-w'), th = $('emg-th'), ow = E.querySelector('output'), m = $('emg-m'), v = vis(c);
    const on = () => tgt = 1, off = () => tgt = 0;
    bt.onpointerdown = on; ['pointerup', 'pointerleave'].forEach(k => bt.addEventListener(k, off));
    bt.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); on(); } }; bt.onkeyup = off;
    (function loop() { requestAnimationFrame(loop); if (!v()) return;
      const w = +wi.value, thr = th.value / 100 * .5; ow.textContent = w;
      for (let k = 0; k < 16; k++) { eff += (tgt - eff) * .004; const r = gauss() * (.04 + .5 * eff);
        sq.push(r * r); sum += r * r; while (sq.length > w) sum -= sq.shift();
        raw.push(r); raw.shift(); env.push(Math.sqrt(sum / sq.length)); env.shift(); }
      const e = env[N - 1]; if (!act && e > thr) { act = true; cnt++; } else if (act && e < thr * .8) act = false;
      const mid = H / 2, s = H / 2 / 1.1; x.clearRect(0, 0, W, H);
      x.strokeStyle = CM; x.globalAlpha = .55; x.lineWidth = 1; x.beginPath(); raw.forEach((r, i) => i ? x.lineTo(i, mid - r * s) : x.moveTo(i, mid)); x.stroke();
      x.globalAlpha = 1; x.strokeStyle = CA; x.lineWidth = 2.5;
      [1, -1].forEach(g => { x.beginPath(); env.forEach((q, i) => i ? x.lineTo(i, mid - g * q * s) : x.moveTo(i, mid - g * q * s)); x.stroke(); });
      x.setLineDash([6, 6]); x.lineWidth = 1; x.strokeStyle = CB;
      [1, -1].forEach(g => { x.beginPath(); x.moveTo(0, mid - g * thr * s); x.lineTo(W, mid - g * thr * s); x.stroke(); }); x.setLineDash([]);
      if (++fr % 6 === 0) m.innerHTML = `<div><b>${(e * 100).toFixed(0)}</b><span>RMS (u.a.)</span></div><div><b>${act ? 'ACTIF' : 'repos'}</b><span>état</span></div><div><b>${cnt}</b><span>activations détectées</span></div>`;
    })(); }

  // ============ HR / HRV : tachogramme + Poincaré + RMSSD/SDNN ============
  if ($('hrv')) { const n = 150, z = Array.from({ length: n }, gauss), sl = $('hrv-s'), cl = v => Math.min(1100, Math.max(600, v));
    const draw = () => { const s = +sl.value, mean = 1000 - 3 * s, sd = 55 - .45 * s, rsa = 40 - .33 * s;
      const rr = z.map((q, i) => mean + rsa * Math.sin(i * 2 * Math.PI / 5.5) + sd * q);
      const mu = rr.reduce((a, b) => a + b) / n, sdnn = Math.sqrt(rr.reduce((a, b) => a + (b - mu) ** 2, 0) / (n - 1)), rm = Math.sqrt(rr.slice(1).reduce((a, b, i) => a + (b - rr[i]) ** 2, 0) / (n - 1));
      $('hrv-tacho').innerHTML = `<polyline points="${rr.map((v, i) => `${(i * 600 / n).toFixed(1)},${(100 - (cl(v) - 600) / 5).toFixed(1)}`).join(' ')}" fill="none" stroke="var(--a)" stroke-width="2"/>`;
      $('hrv-poin').innerHTML = `<line x1="0" y1="200" x2="200" y2="0" stroke="var(--mut)" stroke-opacity=".4" stroke-dasharray="4"/>` +
        rr.slice(1).map((v, i) => `<circle cx="${((cl(rr[i]) - 600) * .4).toFixed(1)}" cy="${(200 - (cl(v) - 600) * .4).toFixed(1)}" r="2.5" fill="var(--b)" fill-opacity=".6"/>`).join('');
      $('hrv-m').innerHTML = `<div><b>${Math.round(60000 / mu)}</b><span>FC (bpm)</span></div><div><b>${sdnn.toFixed(0)} ms</b><span>SDNN</span></div><div><b>${rm.toFixed(0)} ms</b><span>RMSSD</span></div>`;
      $('hrv-pulse').style.animationDuration = mu + 'ms';
      $('hrv-txt').textContent = (s < 34 ? 'Repos : FC basse, forte variabilité (RMSSD élevé) = bonne modulation parasympathique.' : s < 67 ? 'Charge modérée : la FC augmente, la variabilité diminue.' : 'Stress / charge élevée : FC haute, RMSSD bas (retrait vagal), Poincaré resserré.') + ' Données simulées.'; };
    sl.oninput = draw; draw(); }

  // ============ Lissage : causal (décalé) vs centré (sans décalage) ============
  const Sm = $('smooth');
  if (Sm) { const n = 120, ref = Array.from({ length: n }, (_, i) => 50 + (i > 60 ? 24 : 0) + 8 * Math.sin(i / 9)), raw = ref.map(v => v + gauss() * 9);
    const inp = Sm.querySelector('input'), sel = Sm.querySelector('select'), svg = Sm.querySelector('svg'), out = Sm.querySelector('output');
    const pl = a => a.map((v, i) => `${i * 5},${(100 - v).toFixed(1)}`).join(' '), med = a => [...a].sort((p, q) => p - q)[a.length >> 1];
    const draw = () => { const w = +inp.value, m = sel.value, h = w >> 1; out.textContent = w;
      const sm = raw.map((_, i) => { const s = m === 'causal' ? Math.max(0, i - w + 1) : Math.max(0, i - h), e = m === 'causal' ? i : Math.min(n - 1, i + h), sl = raw.slice(s, e + 1);
        return m === 'median' ? med(sl) : sl.reduce((a, b) => a + b) / sl.length; });
      let best = 0, be = 1e9; for (let L = -5; L <= 30; L++) { let er = 0; for (let i = 30; i < n - 30; i++) er += (sm[i] - ref[i - L]) ** 2; if (er < be) { be = er; best = L; } }
      svg.innerHTML = `<polyline points="${pl(raw)}" fill="none" stroke="var(--mut)" stroke-opacity=".5"/><polyline points="${pl(ref)}" fill="none" stroke="var(--b)" stroke-dasharray="6 5" stroke-width="2"/><polyline points="${pl(sm)}" fill="none" stroke="var(--a)" stroke-width="3"/>`;
      $('smooth-lag').textContent = `Décalage estimé : ${best} point${Math.abs(best) > 1 ? 's' : ''}`; };
    inp.oninput = sel.onchange = draw; draw(); }

  // ============ Eye-tracking : chaleur + parcours (fixations) + AOI ============
  const Hh = $('heat');
  if (Hh) { const hc = $('heat-c'), sc = $('scan-c'), hx = hc.getContext('2d'), sx = sc.getContext('2d'), aoi = [...Hh.querySelectorAll('[data-aoi]')], st = $('heat-stats');
    let F = [], cur = null, dwell = aoi.map(() => 0), last = 0, lu = 0;
    const drawScan = () => { sx.clearRect(0, 0, sc.width, sc.height); sx.lineWidth = 2; sx.strokeStyle = CB; sx.globalAlpha = .7; sx.beginPath();
      F.forEach((f, i) => i ? sx.lineTo(f.x, f.y) : sx.moveTo(f.x, f.y)); sx.stroke();
      F.forEach((f, i) => { sx.globalAlpha = .8; sx.fillStyle = CA; sx.beginPath(); sx.arc(f.x, f.y, 6 + Math.sqrt(f.d) / 3, 0, 7); sx.fill();
        sx.globalAlpha = 1; sx.fillStyle = '#06121a'; sx.font = '11px sans-serif'; sx.textAlign = 'center'; sx.fillText(i + 1, f.x, f.y + 4); }); };
    const upd = () => { const tot = dwell.reduce((a, b) => a + b, 0) || 1, md = F.length ? Math.round(F.reduce((a, f) => a + f.d, 0) / F.length) : 0;
      st.innerHTML = `<div class="metrics"><div><b>${F.length}</b><span>fixations</span></div><div><b>${md} ms</b><span>durée moyenne</span></div></div>` +
        aoi.map((a, i) => `<div class="aoi"><span>${a.dataset.aoi}</span><div><i style="width:${dwell[i] / tot * 100}%"></i></div><span>${Math.round(dwell[i] / tot * 100)} %</span></div>`).join(''); };
    const fit = () => { [hc, sc].forEach(c => { c.width = Hh.clientWidth; c.height = Hh.clientHeight; }); hx.globalCompositeOperation = 'lighter'; drawScan(); };
    fit(); addEventListener('resize', fit); upd();
    Hh.onpointerenter = () => last = performance.now();
    Hh.onpointermove = e => { const b = hc.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top, now = performance.now();
      const g = hx.createRadialGradient(px, py, 0, px, py, 45); g.addColorStop(0, 'rgba(255,70,0,.14)'); g.addColorStop(1, 'rgba(255,70,0,0)'); hx.fillStyle = g; hx.fillRect(px - 45, py - 45, 90, 90);
      const dt = Math.min(now - last, 100); last = now;
      aoi.forEach((a, i) => { const r = a.getBoundingClientRect(); if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) dwell[i] += dt; });
      if (cur && Math.hypot(px - cur.x, py - cur.y) < 35) { cur.n++; cur.x += (px - cur.x) / cur.n; cur.y += (py - cur.y) / cur.n; cur.d = now - cur.t; }
      else { if (cur && cur.d >= 150) { F.push(cur); if (F.length > 40) F.shift(); drawScan(); } cur = { x: px, y: py, t: now, d: 0, n: 1 }; }
      if (now - lu > 200) { lu = now; upd(); } };
    Hh.onpointerleave = () => { if (cur && cur.d >= 150) { F.push(cur); drawScan(); } cur = null; upd(); };
    document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-mode]').forEach(o => o.classList.toggle('on', o === b)); hc.hidden = b.dataset.mode !== 'heat'; sc.hidden = b.dataset.mode !== 'scan'; });
    $('heat-clear').onclick = () => { F = []; cur = null; dwell = aoi.map(() => 0); hx.clearRect(0, 0, hc.width, hc.height); drawScan(); upd(); }; }

  // ============ Évaluation d'IHM : SUS ============
  const Su = $('sus');
  if (Su) { const Q = ["Je pense que j'aimerais utiliser ce système fréquemment.", "J'ai trouvé ce système inutilement complexe.", "J'ai trouvé ce système facile à utiliser.", "Je pense que j'aurais besoin du support d'un technicien pour utiliser ce système.",
      "J'ai trouvé que les différentes fonctions de ce système étaient bien intégrées.", "J'ai trouvé qu'il y avait trop d'incohérences dans ce système.", "J'imagine que la plupart des gens apprendraient très vite à utiliser ce système.",
      "J'ai trouvé ce système très lourd à utiliser.", "Je me suis senti(e) très confiant(e) en utilisant ce système.", "J'ai eu besoin d'apprendre beaucoup de choses avant de pouvoir utiliser ce système."];
    Su.innerHTML = Q.map((q, i) => `<div class="sus-row"><span>${i + 1}. ${q}</span><input type="range" min="1" max="5" value="3" aria-label="Item ${i + 1}"><b>3</b></div>`).join('') +
      `<p class="note">1 = pas du tout d'accord · 5 = tout à fait d'accord</p><div class="gauge"><i id="sus-i"></i><u style="left:68%">moyenne 68</u></div><div class="metrics"><div><b id="sus-s">–</b><span>score SUS /100</span></div><div><b id="sus-l">–</b><span>interprétation</span></div></div>
      <p class="note">Items impairs : score − 1 ; items pairs : 5 − score ; somme × 2,5. Grille indicative (Sauro &amp; Lewis). Un score SUS se complète toujours par des mesures de performance (temps de tâche, erreurs).</p>`;
    const rs = [...Su.querySelectorAll('input')];
    const calc = () => { rs.forEach(r => r.nextElementSibling.textContent = r.value);
      const s = rs.reduce((a, r, i) => a + (i % 2 === 0 ? r.value - 1 : 5 - r.value), 0) * 2.5;
      $('sus-s').textContent = s.toFixed(1); $('sus-i').style.left = `calc(${s}% - 3px)`;
      $('sus-l').textContent = s < 51 ? 'Mauvais' : s < 68 ? 'Sous la moyenne' : s < 80.3 ? 'Bon' : 'Excellent'; };
    rs.forEach(r => r.oninput = calc); calc(); }

  // ============ Pipeline ML ============
  const Pp = $('pipe');
  if (Pp) { const S = [
    ['1 · Acquisition', "Enregistrement synchronisé des capteurs (EMG, ECG, eye-tracker) et du contexte (tâche, événements). Un mauvais horodatage coûte plus cher que n'importe quel modèle.", 'df = pd.read_csv("session_s01.csv", parse_dates=["t"])\ndf = df.set_index("t").sort_index()   # horloge commune'],
    ['2 · Nettoyage', "Filtrage passe-bande, détection d'artefacts (mouvements, clignements, battements ectopiques), gestion raisonnée des valeurs manquantes.", 'b, a = butter(4, [20, 450], btype="band", fs=1000)\nemg = filtfilt(b, a, df["emg"])            # phase nulle\ndf.loc[df.rr.diff().abs() > 300, "rr"] = np.nan'],
    ['3 · Features', "Extraction par fenêtres glissantes : RMS et fréquence médiane (EMG), RMSSD / SDNN (HRV), durée et nombre de fixations (eye-tracking).", '# illustratif\nfeats = pd.DataFrame({\n  "emg_rms": rolling_rms(emg, "30s"),\n  "rmssd":   rolling_rmssd(rr, "30s"),\n  "fix_dur": fixation_stats(gaze)})'],
    ['4 · Validation', "Découpage par participant (leave-one-subject-out) pour éviter les fuites de données et mesurer la vraie capacité de généralisation.", 'cv = LeaveOneGroupOut()\nscores = cross_val_score(model, X, y, groups=subject_id,\n                         cv=cv, scoring="f1_macro")'],
    ['5 · Modèle', "Baseline simple (régression logistique), puis forêt aléatoire / gradient boosting ; réseau 1D-CNN ou LSTM si les données le justifient.", 'model = make_pipeline(\n  StandardScaler(),\n  RandomForestClassifier(n_estimators=300, class_weight="balanced"))'],
    ['6 · Évaluation', "F1, AUC, matrice de confusion, importance des variables (SHAP), puis traduction en recommandations actionnables pour les équipes.", 'print(classification_report(y_te, pred))\nshap.summary_plot(shap_values, X_te)']];
    Pp.innerHTML = '<div class="steps"></div><p class="lead" style="font-size:1rem"></p><pre><code></code></pre>';
    const bx = Pp.querySelector('.steps'), tx = Pp.querySelector('p'), cd = Pp.querySelector('code'); let auto = true, k = 0;
    bx.innerHTML = S.map((s, i) => `<button data-i="${i}">${s[0]}</button>`).join('');
    const show = i => { k = i; [...bx.children].forEach((b, j) => b.classList.toggle('on', j === i)); tx.textContent = S[i][1]; cd.textContent = S[i][2]; };
    bx.onclick = e => { const b = e.target.closest('button'); if (b) { auto = false; show(+b.dataset.i); } };
    show(0); setInterval(() => { if (auto) show((k + 1) % S.length); }, 3500); }

  // ============ Deep learning : MLP entraîné en direct ============
  const Nn = $('nn');
  if (Nn) { const c = $('nn-c'), x = c.getContext('2d'), off = document.createElement('canvas'), R = 48; off.width = off.height = R; const ox = off.getContext('2d');
    let D = [], H = 8, W1, b1, W2, b2, W3, b3, ep = 0, run = false, hist = [], ds = 'moons', Ls = 0;
    const rn = () => (Math.random() - .5) * 1.4;
    const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(q => q + q).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
    const data = k => Array.from({ length: 200 }, (_, i) => { const y = i % 2, t = Math.random(); let p;
      if (k === 'moons') { const a = Math.PI * t, q = y ? [1 - Math.cos(a), .5 - Math.sin(a)] : [Math.cos(a), Math.sin(a)]; p = [(q[0] - .5) * .8, (q[1] - .25) * .8]; p = [p[0] + gauss() * .06, p[1] + gauss() * .06]; }
      else if (k === 'circles') { const r = y ? .4 : .95, a = 2 * Math.PI * t; p = [r * Math.cos(a) + gauss() * .06, r * Math.sin(a) + gauss() * .06]; }
      else { const tt = t * .9 + .1, a = tt * 4.5 + (y ? Math.PI : 0); p = [tt * 1.2 * Math.cos(a) + gauss() * .03, tt * 1.2 * Math.sin(a) + gauss() * .03]; }
      return [p[0], p[1], y]; });
    const f = (a, b) => { const h1 = W1.map((w, i) => Math.tanh(w[0] * a + w[1] * b + b1[i])), h2 = W2.map((w, i) => Math.tanh(w.reduce((s, v, j) => s + v * h1[j], b2[i])));
      return { h1, h2, p: 1 / (1 + Math.exp(-W3.reduce((s, v, j) => s + v * h2[j], b3))) }; };
    const step = lr => { for (let n = 0; n < D.length; n++) { const [a, b, y] = D[Math.random() * D.length | 0], { h1, h2, p } = f(a, b), dz = p - y;
        const d2 = h2.map((h, i) => dz * W3[i] * (1 - h * h)), d1 = h1.map((h, j) => (1 - h * h) * d2.reduce((s, d, i) => s + d * W2[i][j], 0));
        for (let i = 0; i < H; i++) { W3[i] -= lr * dz * h2[i]; b2[i] -= lr * d2[i]; for (let j = 0; j < H; j++) W2[i][j] -= lr * d2[i] * h1[j]; W1[i][0] -= lr * d1[i] * a; W1[i][1] -= lr * d1[i] * b; b1[i] -= lr * d1[i]; }
        b3 -= lr * dz; } };
    const draw = () => { const im = ox.createImageData(R, R), A = hex(CA), B = hex(CB);
      for (let i = 0; i < R; i++) for (let j = 0; j < R; j++) { const p = f((j / R - .5) * 3.2, (i / R - .5) * 3.2).p, k = (i * R + j) * 4; [0, 1, 2].forEach(m => im.data[k + m] = B[m] * (1 - p) + A[m] * p); im.data[k + 3] = 110; }
      ox.putImageData(im, 0, 0); x.clearRect(0, 0, 360, 360); x.imageSmoothingEnabled = true; x.drawImage(off, 0, 0, 360, 360);
      let L = 0, ok = 0; D.forEach(([a, b, y]) => { const p = f(a, b).p; L -= Math.log(Math.max(1e-9, y ? p : 1 - p)); ok += (p > .5) === (y === 1);
        x.beginPath(); x.arc((a / 3.2 + .5) * 360, (b / 3.2 + .5) * 360, 4, 0, 7); x.fillStyle = y ? CA : CB; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 1; x.stroke(); });
      Ls = L / D.length; $('nn-m').innerHTML = `<div><b>${ep}</b><span>époques</span></div><div><b>${Ls.toFixed(3)}</b><span>perte</span></div><div><b>${Math.floor(ok / D.length * 100)} %</b><span>précision</span></div>`;
      const h = hist.slice(-200); $('nn-l').innerHTML = `<polyline points="${h.map((v, i) => `${(i / 199 * 200).toFixed(1)},${(50 - Math.min(v, .8) / .8 * 46).toFixed(1)}`).join(' ')}" fill="none" stroke="var(--a)" stroke-width="2"/>`; };
    const init = () => { W1 = Array.from({ length: H }, () => [rn(), rn()]); b1 = Array(H).fill(0); W2 = Array.from({ length: H }, () => Array.from({ length: H }, rn)); b2 = Array(H).fill(0); W3 = Array.from({ length: H }, rn); b3 = 0; ep = 0; hist = []; D = data(ds); draw(); };
    const v = vis(c); (function loop() { requestAnimationFrame(loop); if (run && v()) { step(+$('nn-lr').value); ep++; draw(); hist.push(Ls); } })();
    document.querySelectorAll('[data-ds]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-ds]').forEach(o => o.classList.toggle('on', o === b)); ds = b.dataset.ds; init(); });
    $('nn-h').oninput = e => { H = +e.target.value; init(); };
    $('nn-go').onclick = e => { run = !run; e.target.textContent = run ? '⏸ Pause' : '▶ Entraîner'; };
    $('nn-reset').onclick = init; init(); }

  // ============ RAG : retrieval TF-IDF réel + génération extractive ============
  const Rg = $('rag');
  if (Rg) { const C = [
    ['EMG', `L'électromyographie de surface (EMG) mesure l'activité électrique des muscles. Le signal brut est filtré (passe-bande 20-450 Hz), rectifié puis lissé par une valeur RMS pour estimer l'intensité de la contraction. Une baisse de la fréquence médiane du spectre est un marqueur classique de fatigue musculaire.`],
    ['HRV', `La variabilité de la fréquence cardiaque (HRV) analyse les variations des intervalles RR entre battements. Le RMSSD reflète l'activité parasympathique à court terme ; un RMSSD faible accompagne souvent le stress ou une charge mentale élevée. Le SDNN renseigne sur la variabilité globale.`],
    ['Eye-tracking', `L'eye-tracking enregistre le regard : les fixations (arrêts de 200 à 400 ms environ) et les saccades. Le nombre et la durée des fixations, ainsi que le temps passé dans des zones d'intérêt, indiquent où l'attention se porte et la difficulté à trouver l'information. La dilatation pupillaire est un indicateur de charge cognitive.`],
    ['SUS', `Le System Usability Scale (SUS) mesure l'utilisabilité perçue d'une interface avec dix items notés de 1 à 5. Le score final, de 0 à 100, s'interprète par rapport à une moyenne de référence d'environ 68. Il se complète par des tests utilisateurs et des mesures de performance comme le temps de tâche et le taux d'erreurs.`],
    ['NASA-TLX', `Le NASA-TLX évalue la charge de travail perçue sur six dimensions : exigence mentale, physique, temporelle, performance, effort et frustration. Il est souvent associé à des mesures physiologiques pour croiser charge perçue et charge mesurée.`],
    ['Validation ML', `En machine learning sur des données physiologiques, la validation doit se faire par participant (leave-one-subject-out) : mélanger les enregistrements d'un même sujet entre entraînement et test provoque une fuite de données et surestime la performance.`],
    ['Deep learning', `Pour les séries temporelles de capteurs, des réseaux convolutifs 1D ou des LSTM peuvent apprendre directement des motifs sur le signal. Avec peu de participants, des modèles classiques (forêts aléatoires, gradient boosting) sur des features expertes restent souvent plus robustes.`],
    ['RAG', `Un système RAG (Retrieval-Augmented Generation) découpe les documents en passages, les transforme en vecteurs, retrouve les passages les plus proches de la question puis les injecte dans le prompt d'un modèle de langage. Cela permet d'ancrer la réponse dans des sources et de les citer.`]];
    const stop = new Set('les des une est sont par pour pas que qui dans sur avec son ses cette ces aux elle plus comme quel quelle quels comment pourquoi quoi fait peut etre leur ainsi aussi donc'.split(' '));
    const tok = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(w => w.length > 2 && !stop.has(w)).map(w => w.slice(0, 5));
    const docs = C.map(([t, q]) => tok(t + ' ' + q)), N = docs.length, df = {}; docs.forEach(d => new Set(d).forEach(w => df[w] = (df[w] || 0) + 1));
    const idf = w => Math.log((N + 1) / ((df[w] || 0) + 1)) + 1;
    const vec = ws => { const v = {}; ws.forEach(w => v[w] = (v[w] || 0) + 1); let n = 0; for (const w in v) { v[w] *= idf(w); n += v[w] ** 2; } n = Math.sqrt(n) || 1; for (const w in v) v[w] /= n; return v; };
    const V = docs.map(vec), cos = (a, b) => { let s = 0; for (const w in a) if (b[w]) s += a[w] * b[w]; return s; };
    const ask = q => { q = q.trim(); if (!q) return; const k = +$('rag-k').value, qv = vec(tok(q)), qs = new Set(tok(q));
      const r = V.map((v, i) => [i, cos(qv, v)]).sort((a, b) => b[1] - a[1]).slice(0, k);
      const pick = i => C[i][1].split(/(?<=[.!?])\s+/).map(s => [s, tok(s).filter(w => qs.has(w)).length]).sort((a, b) => b[1] - a[1])[0][0];
      const ans = r.slice(0, 2).map(([i, s], n) => s > .08 ? `${pick(i)} [${n + 1}]` : '').filter(Boolean).join(' ');
      const prompt = `Réponds uniquement avec le contexte ci-dessous et cite tes sources [n].\n\nContexte :\n${r.map(([i], n) => `[${n + 1}] ${C[i][1]}`).join('\n')}\n\nQuestion : ${q}`;
      $('rag-out').innerHTML = `<h3 style="margin-top:20px">1 · Passages retrouvés</h3>` + r.map(([i, s], n) => `<div class="chunk"><small>[${n + 1}] ${esc(C[i][0])} · similarité ${(s * 100).toFixed(0)} %</small><br>${esc(C[i][1])}</div>`).join('') +
        `<h3 style="margin-top:20px">2 · Prompt envoyé au modèle</h3><pre>${esc(prompt)}</pre><h3 style="margin-top:20px">3 · Réponse</h3><div class="answer">${ans ? esc(ans) : "Je n'ai trouvé aucun passage pertinent dans la base : je préfère ne pas répondre plutôt qu'inventer."}</div>`; };
    $('rag-go').onclick = () => ask($('rag-q').value); $('rag-q').onkeydown = e => { if (e.key === 'Enter') ask(e.target.value); }; $('rag-k').oninput = () => ask($('rag-q').value);
    document.querySelectorAll('.rag-ex').forEach(b => b.onclick = () => { $('rag-q').value = b.textContent; ask(b.textContent); });
    $('rag-q').value = 'Comment mesurer la fatigue musculaire ?'; ask($('rag-q').value); }

  // ============ Test de Stroop ============
  const S = $('stroop');
  if (S) { const C = { Rouge: '#ef4444', Bleu: '#3b82f6', Vert: '#16a34a', Jaune: '#ca8a04' }, N = Object.keys(C), T = 12;
    let n = 0, t0, cur, res = { c: [], i: [] };
    const avg = a => a.length ? Math.round(a.reduce((s, v) => s + v, 0) / a.length) : 0;
    const show = () => { if (n >= T) return end(); const w = N[Math.random() * 4 | 0], ink = Math.random() < .5 ? w : N[Math.random() * 4 | 0];
      cur = { w, ink }; t0 = performance.now(); n++;
      S.innerHTML = `<p>Essai ${n}/${T} — cliquez sur la COULEUR de l'encre</p><div class="word" style="color:${C[ink]}">${w.toUpperCase()}</div>` + N.map(k => `<button style="background:${C[k]}" data-k="${k}">${k}</button>`).join(''); };
    const end = () => { const a = avg(res.c), b = avg(res.i);
      S.innerHTML = `<h3>Votre effet Stroop</h3><p>Congruents : <b>${a} ms</b> · Incongruents : <b>${b} ms</b></p><p class="lead" style="margin:12px auto">Surcoût d'interférence : <b style="color:var(--a)">+${b - a} ms</b>. C'est ce type de mesure qui permet de quantifier la charge cognitive.</p><button class="btn" id="go">Recommencer</button>`; };
    S.onclick = e => { if (e.target.id === 'go') { n = 0; res = { c: [], i: [] }; return show(); }
      const k = e.target.dataset.k; if (!k) return; if (k === cur.ink) res[cur.w === cur.ink ? 'c' : 'i'].push(performance.now() - t0); show(); };
    S.innerHTML = '<p>Mesurez votre temps de réaction et l\'interférence cognitive.</p><button class="btn" id="go">Démarrer</button>'; }

  // ============ Temps de réaction ============
  const Rt = $('reaction');
  if (Rt) { let st = 'idle', t0, to, h = [];
    const draw = (txt, cls) => { Rt.className = 'lab react ' + cls; Rt.innerHTML = `<p>${txt}</p>` + (h.length ? `<small>Moyenne : ${Math.round(h.reduce((a, b) => a + b) / h.length)} ms (${h.length} essais)</small>` : ''); };
    draw('Cliquez pour commencer', 'idle'); Rt.tabIndex = 0; Rt.setAttribute('role', 'button');
    Rt.onclick = () => { if (st === 'idle') { st = 'wait'; draw('Attendez le vert…', 'wait'); to = setTimeout(() => { st = 'go'; t0 = performance.now(); draw('CLIQUEZ !', 'go'); }, 1000 + Math.random() * 2500); }
      else if (st === 'wait') { clearTimeout(to); st = 'idle'; draw('Trop tôt ! Recliquez pour réessayer', 'idle'); }
      else { const t = Math.round(performance.now() - t0); h.push(t); st = 'idle'; draw(t + ' ms — recliquez pour un nouvel essai', 'idle'); } }; }
});