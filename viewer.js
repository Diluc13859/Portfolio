let THREE = null;
let STLLoader = null;
let OrbitControls = null;

async function ensureThreeLibraries() {
  if (THREE && STLLoader && OrbitControls) return;
  const [threeModule, loaderModule, controlsModule] = await Promise.all([
    import('three'),
    import('three/addons/loaders/STLLoader.js'),
    import('three/addons/controls/OrbitControls.js')
  ]);
  THREE = threeModule;
  STLLoader = loaderModule.STLLoader;
  OrbitControls = controlsModule.OrbitControls;
}

let renderer = null;
let scene = null;
let camera = null;
let controls = null;
let currentMesh = null;
let animationId = null;
let resizeObserver = null;
let currentUrl = null;

const stage = document.getElementById('viewer-stage');
const loading = document.getElementById('viewer-loading');

function setLoading(message, isError = false) {
  if (!loading) return;
  loading.textContent = message;
  loading.classList.toggle('error', isError);
  loading.hidden = false;
}

function clearViewer() {
  if (animationId) cancelAnimationFrame(animationId);
  animationId = null;
  if (resizeObserver) resizeObserver.disconnect();
  resizeObserver = null;
  if (controls) controls.dispose();
  controls = null;
  if (currentMesh) {
    currentMesh.geometry.dispose();
    currentMesh.material.dispose();
  }
  currentMesh = null;
  if (renderer) {
    renderer.dispose();
    renderer.domElement.remove();
  }
  renderer = null;
  scene = null;
  camera = null;
  if (loading) loading.hidden = false;
  if (stage) stage.querySelectorAll('.viewer-error-card').forEach(node => node.remove());
}

function showError(message) {
  setLoading(message, true);
  const errorCard = document.createElement('div');
  errorCard.className = 'viewer-error-card';
  errorCard.textContent = message;
  stage?.appendChild(errorCard);
}

function createScene() {
  if (!stage) throw new Error('3D viewer container is missing.');
  const width = Math.max(stage.clientWidth, 320);
  const height = Math.max(stage.clientHeight, 360);

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1220);
  scene.fog = new THREE.Fog(0x0b1220, 18, 55);

  camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1000);
  camera.position.set(7, 6, 8);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  stage.appendChild(renderer.domElement);

  const hemi = new THREE.HemisphereLight(0xb9d8ff, 0x273044, 2.0);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 3.0);
  key.position.set(7, 10, 8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x31e6cf, 1.8);
  rim.position.set(-7, 3, -6);
  scene.add(rim);
  const fill = new THREE.PointLight(0xffa66b, 34, 30);
  fill.position.set(-4, -2, 5);
  scene.add(fill);

  const grid = new THREE.GridHelper(30, 30, 0x31506a, 0x203247);
  grid.position.y = -1.7;
  scene.add(grid);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.minDistance = 1.5;
  controls.maxDistance = 80;
  controls.target.set(0, 0, 0);
  controls.update();

  resizeObserver = new ResizeObserver(() => {
    if (!renderer || !camera || !stage) return;
    const w = Math.max(stage.clientWidth, 320);
    const h = Math.max(stage.clientHeight, 360);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  resizeObserver.observe(stage);

  const animate = () => {
    animationId = requestAnimationFrame(animate);
    controls?.update();
    renderer?.render(scene, camera);
  };
  animate();
}

function fitModel(mesh) {
  const bounds = new THREE.Box3().setFromObject(mesh);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  mesh.position.sub(center);

  const maxDimension = Math.max(size.x, size.y, size.z);
  if (!Number.isFinite(maxDimension) || maxDimension <= 0) {
    throw new Error('The STL file appears to be empty or invalid.');
  }
  const scale = 5.2 / maxDimension;
  mesh.scale.setScalar(scale);
  mesh.updateMatrixWorld(true);

  const scaledBounds = new THREE.Box3().setFromObject(mesh);
  const scaledCenter = scaledBounds.getCenter(new THREE.Vector3());
  mesh.position.sub(scaledCenter);

  const scaledSize = scaledBounds.getSize(new THREE.Vector3());
  const radius = Math.max(scaledSize.x, scaledSize.y, scaledSize.z) * 1.35;
  camera.position.set(radius * 1.25, radius * 0.9, radius * 1.35);
  camera.near = Math.max(radius / 100, 0.01);
  camera.far = radius * 100;
  camera.updateProjectionMatrix();
  controls.target.set(0, 0, 0);
  controls.minDistance = radius * 0.25;
  controls.maxDistance = radius * 12;
  controls.update();
}

async function openModel({ path, title }) {
  clearViewer();
  setLoading(`Loading ${title || '3D model'}…`);
  try {
    currentUrl = path;
    await ensureThreeLibraries();
    createScene();
    const response = await fetch(encodeURI(path), { cache: 'no-store' });
    if (!response.ok) throw new Error(`Could not load ${path} (HTTP ${response.status}).`);
    const buffer = await response.arrayBuffer();
    if (!buffer.byteLength) throw new Error('This STL file is empty.');

    const loader = new STLLoader();
    const geometry = loader.parse(buffer);
    geometry.computeVertexNormals();
    const material = new THREE.MeshStandardMaterial({
      color: 0x75e6d6,
      metalness: 0.58,
      roughness: 0.34,
      side: THREE.DoubleSide
    });
    currentMesh = new THREE.Mesh(geometry, material);
    currentMesh.rotation.x = -Math.PI / 2;
    scene.add(currentMesh);
    fitModel(currentMesh);
    if (loading) loading.hidden = true;
  } catch (error) {
    console.error('STL viewer error:', error);
    const hint = /import|module|fetch/i.test(error.message)
      ? 'The 3D library could not load. Check your internet connection and try again.'
      : `${error.message} Check the filename and confirm WebGL support.`;
    showError(hint);
  }
}

document.addEventListener('portfolio:open-stl', event => {
  openModel(event.detail);
});

document.addEventListener('portfolio:close-stl', () => {
  clearViewer();
});

window.addEventListener('beforeunload', clearViewer);
