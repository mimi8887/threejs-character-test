import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import GUI from 'https://cdn.jsdelivr.net/npm/lil-gui@0.18.0/dist/lil-gui.esm.js';

// ------------------- Renderer -------------------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// ------------------- Scene -------------------
const scene = new THREE.Scene();

// ------------------- Camera -------------------
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 1000);
camera.position.set(4, 5, 10);

// ------------------- Controls -------------------
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 5;
controls.maxDistance = 20;
controls.minPolarAngle = 0.5;
controls.maxPolarAngle = 1.5;
controls.target.set(0, 1, 0);
controls.update();

// ------------------- Lights -------------------
const ambientLight = new THREE.AmbientLight(0x404040, 5);
scene.add(ambientLight);

const spotLight = new THREE.SpotLight(0xffffff, 20);
spotLight.position.set(-0.8, 2.2, 5.36);
spotLight.castShadow = true;
spotLight.shadow.bias = -0.0001;
scene.add(spotLight);

// Optional: GUI to adjust spotlight
const gui = new GUI();
const lightFolder = gui.addFolder('Spotlight Position');
lightFolder.add(spotLight.position, 'x', -20, 20).name('X Position');
lightFolder.add(spotLight.position, 'y', 0, 50).name('Y Position');
lightFolder.add(spotLight.position, 'z', -20, 20).name('Z Position');
lightFolder.open();

// ------------------- GLB Loader -------------------
const loader = new GLTFLoader();
let mixer; // animation mixer
const clock = new THREE.Clock();

loader.load('public/furry.glb', function (gltf) {

  // Replace all mesh materials with basic (unlit) material
  gltf.scene.traverse((child) => {
    if (child.isMesh) {
      const existingMaterial = child.material;
      child.material = new THREE.MeshStandardMaterial({ map: existingMaterial.map });
      child.castShadow = false;
      child.receiveShadow = false;
    }
  });

  // Add model to scene
  scene.add(gltf.scene);
  gltf.scene.position.set(0, -2, 0);
  gltf.scene.scale.set(0.1, 0.1, 0.1); // adjust if still too big/small

  // Setup animations
  if (gltf.animations && gltf.animations.length) {
    mixer = new THREE.AnimationMixer(gltf.scene);
    gltf.animations.forEach((clip) => {
      mixer.clipAction(clip).play(); // loops by default
    });
  }

}, undefined, function (error) {
  console.error(error);
});

// ------------------- Animation Loop -------------------
function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  if (mixer) mixer.update(delta);

  controls.update();
  renderer.render(scene, camera);
}

animate();

// ------------------- Handle Resize -------------------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
