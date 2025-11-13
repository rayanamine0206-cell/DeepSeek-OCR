import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.164/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.164/examples/jsm/controls/OrbitControls.js";

const canvas = document.getElementById("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(50, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
camera.position.set(16, 12, 20);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxPolarAngle = Math.PI / 2.2;
controls.target.set(0, 2, 0);

const ambient = new THREE.AmbientLight(0xffffff, 0.65);
scene.add(ambient);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
dirLight.position.set(12, 18, 10);
scene.add(dirLight);

const textureLoader = new THREE.TextureLoader();

const pitchTexture = textureLoader.load("https://images.pexels.com/photos/46798/the-ball-stadion-football-the-pitch-46798.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=512&w=1024");
pitchTexture.wrapS = pitchTexture.wrapT = THREE.RepeatWrapping;
pitchTexture.repeat.set(1, 1);

const pitchGeometry = new THREE.PlaneGeometry(26, 16, 1, 1);
const pitchMaterial = new THREE.MeshPhongMaterial({ map: pitchTexture, side: THREE.DoubleSide });
const pitch = new THREE.Mesh(pitchGeometry, pitchMaterial);
pitch.rotateX(-Math.PI / 2);
scene.add(pitch);

const makeBillboard = ({ title, description, color, position }) => {
  const boardGroup = new THREE.Group();

  const background = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 3.2),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.88 })
  );
  background.position.set(0, 0, 0);
  boardGroup.add(background);

  const border = new THREE.Mesh(
    new THREE.RingGeometry(3.05, 3.2, 64),
    new THREE.MeshBasicMaterial({ color: 0xffffff, opacity: 0.6, transparent: true })
  );
  border.rotation.x = Math.PI;
  border.position.set(0, 0.01, 0);
  boardGroup.add(border);

  const textCanvas = document.createElement("canvas");
  textCanvas.width = 1024;
  textCanvas.height = 512;
  const ctx = textCanvas.getContext("2d");
  ctx.fillStyle = "rgba(2, 8, 15, 0.8)";
  ctx.fillRect(0, 0, textCanvas.width, textCanvas.height);
  ctx.fillStyle = "white";
  ctx.font = "bold 72px Poppins";
  ctx.textAlign = "center";
  ctx.fillText(title, textCanvas.width / 2, 170);
  ctx.font = "36px Poppins";
  wrapLines(ctx, description, 512, 260, 44);

  const texture = new THREE.CanvasTexture(textCanvas);
  texture.encoding = THREE.sRGBEncoding;
  const content = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 2.6),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true })
  );
  content.position.set(0, 0, 0.01);
  boardGroup.add(content);

  boardGroup.position.copy(position);
  boardGroup.lookAt(0, 2, 0);
  return boardGroup;
};

const wrapLines = (ctx, text, x, y, lineHeight) => {
  const words = text.split(" ");
  let line = "";
  for (let n = 0; n < words.length; n += 1) {
    const testLine = `${line}${words[n]} `;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > 800 && n > 0) {
      ctx.fillText(line, x, y);
      line = `${words[n]} `;
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
};

const infoPanels = [
  {
    title: "Histoire",
    description:
      "Des matchs de villages au phénomène planétaire, retracez les étapes majeures de la popularisation du football et son statut culturel.",
    color: 0x0077ff,
    position: new THREE.Vector3(-10, 4, -2),
  },
  {
    title: "Tactique",
    description:
      "Les systèmes 4-3-3, pressing, et data analytics : explorez la science derrière chaque mouvement et l'évolution du jeu collectif.",
    color: 0x00ffa6,
    position: new THREE.Vector3(2, 4, -11),
  },
  {
    title: "Légendes",
    description:
      "De Pelé à Messi en passant par les icônes locales, découvrez les figures qui inspirent des générations entières.",
    color: 0xffc400,
    position: new THREE.Vector3(10, 4, 2),
  },
  {
    title: "Futur",
    description:
      "Stades intelligents, VAR, réalité augmentée : plongez dans les innovations qui transforment l'expérience footballistique.",
    color: 0xff4f87,
    position: new THREE.Vector3(-2, 4, 11),
  },
];

const panels = infoPanels.map((config) => {
  const group = makeBillboard(config);
  scene.add(group);
  return group;
});

const ballTexture = textureLoader.load("https://cdn.pixabay.com/photo/2013/07/12/18/39/soccer-153926_1280.png");
const ballGeometry = new THREE.SphereGeometry(1.2, 64, 64);
const ballMaterial = new THREE.MeshStandardMaterial({ map: ballTexture, metalness: 0.1, roughness: 0.5 });
const ball = new THREE.Mesh(ballGeometry, ballMaterial);
ball.position.set(0, 2.2, 0);
scene.add(ball);

const haloGeometry = new THREE.RingGeometry(1.4, 2.5, 64);
const haloMaterial = new THREE.MeshBasicMaterial({ color: 0x00b4ff, side: THREE.DoubleSide, transparent: true, opacity: 0.4 });
const halo = new THREE.Mesh(haloGeometry, haloMaterial);
halo.rotateX(-Math.PI / 2);
halo.position.set(0, 0.05, 0);
scene.add(halo);

const floatingParticles = new THREE.Group();
const particleGeometry = new THREE.SphereGeometry(0.08, 8, 8);
const particleMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
for (let i = 0; i < 160; i += 1) {
  const particle = new THREE.Mesh(particleGeometry, particleMaterial);
  particle.position.set(
    THREE.MathUtils.randFloatSpread(28),
    THREE.MathUtils.randFloat(0.5, 8),
    THREE.MathUtils.randFloatSpread(18)
  );
  particle.userData = {
    speed: THREE.MathUtils.randFloat(0.4, 1.2),
    offset: Math.random() * Math.PI * 2,
  };
  floatingParticles.add(particle);
}
scene.add(floatingParticles);

const resize = () => {
  const { clientWidth, clientHeight } = canvas;
  const pixelRatio = window.devicePixelRatio;
  const width = clientWidth * pixelRatio;
  const height = clientHeight * pixelRatio;
  if (canvas.width !== width || canvas.height !== height) {
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  }
};

const focusOnPanel = (index) => {
  const target = infoPanels[index].position.clone();
  target.y = 2;
  const focusPosition = target.clone().multiplyScalar(0.6);
  focusPosition.y += 6;
  gsap.to(controls.target, { x: target.x, y: target.y, z: target.z, duration: 1.2, ease: "power2.inOut" });
  gsap.to(camera.position, {
    x: focusPosition.x,
    y: focusPosition.y,
    z: focusPosition.z,
    duration: 1.2,
    ease: "power2.inOut",
  });
};

const animate = (time) => {
  requestAnimationFrame(animate);
  const t = time * 0.001;

  ball.rotation.y += 0.01;
  halo.material.opacity = 0.35 + Math.sin(t) * 0.1;

  floatingParticles.children.forEach((particle) => {
    const speed = particle.userData.speed;
    const offset = particle.userData.offset;
    particle.position.y = 2 + Math.sin(t * speed + offset) * 1.8;
  });

  controls.update();
  renderer.render(scene, camera);
};

const init = () => {
  resize();
  animate(0);
};

window.addEventListener("resize", resize);

document.getElementById("focus-history").addEventListener("click", () => focusOnPanel(0));
document.getElementById("focus-tactics").addEventListener("click", () => focusOnPanel(1));
document.getElementById("focus-legends").addEventListener("click", () => focusOnPanel(2));
document.getElementById("focus-future").addEventListener("click", () => focusOnPanel(3));

init();
