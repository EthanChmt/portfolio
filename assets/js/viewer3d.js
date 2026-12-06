// <div class="viewer3d" data-shape="knot|sphere|cube|icosa" data-model="models/objet.glb" data-wire="1"></div>
document.addEventListener('DOMContentLoaded', () => {
  if (!window.THREE) return;
  document.querySelectorAll('.viewer3d').forEach(el => {
    const w = () => el.clientWidth, h = () => el.clientHeight;
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, w() / h(), .1, 100); cam.position.set(0, 0, 5);
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(devicePixelRatio); r.setSize(w(), h()); el.appendChild(r.domElement);
    sc.add(new THREE.AmbientLight(0xffffff, .6)); const d = new THREE.DirectionalLight(0xffffff, .9); d.position.set(3, 4, 5); sc.add(d);
    const col = getComputedStyle(document.body).getPropertyValue('--a').trim() || '#5eead4';
    const mat = new THREE.MeshStandardMaterial({ color: col, metalness: .3, roughness: .35, wireframe: !!el.dataset.wire });
    const G = { knot: () => new THREE.TorusKnotGeometry(1, .3, 160, 24), sphere: () => new THREE.SphereGeometry(1.3, 48, 32),
                cube: () => new THREE.BoxGeometry(1.8, 1.8, 1.8), icosa: () => new THREE.IcosahedronGeometry(1.4, 1) };
    const fit = o => { const b = new THREE.Box3().setFromObject(o), s = 2.6 / Math.max(...b.getSize(new THREE.Vector3()).toArray());
      o.scale.setScalar(s); o.position.sub(b.getCenter(new THREE.Vector3()).multiplyScalar(s)); sc.add(o); };
    if (el.dataset.model && THREE.GLTFLoader) new THREE.GLTFLoader().load(el.dataset.model, g => fit(g.scene), undefined, () => console.warn('Modèle introuvable', el.dataset.model));
    else sc.add(new THREE.Mesh((G[el.dataset.shape] || G.knot)(), mat));
    const ctl = new THREE.OrbitControls(cam, r.domElement); ctl.enableZoom = false; ctl.autoRotate = true; ctl.autoRotateSpeed = 2;
    let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(el);
    addEventListener('resize', () => { cam.aspect = w() / h(); cam.updateProjectionMatrix(); r.setSize(w(), h()); });
    (function loop() { requestAnimationFrame(loop); if (vis) { ctl.update(); r.render(sc, cam); } })();
  });
});