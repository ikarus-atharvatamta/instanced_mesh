import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
const orbit = new OrbitControls(camera, renderer.domElement);
camera.position.set(14, 10, 40);
orbit.update();
const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
scene.add(ambientLight);
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(0, 10, 10);
scene.add(directionalLight);
//model loader glb

const alienCount =100;
const instancedParts = []; // Array to hold all the model's parts
const gltfLoader = new GLTFLoader();
gltfLoader.load("./Alien.gltf", function (glb) {
  const dummy = new THREE.Object3D();

  // traverse and create an InstancedMesh for every part found
  glb.scene.traverse((child) => {
    if (child.isMesh) {
      const iMesh = new THREE.InstancedMesh(child.geometry, child.material, alienCount);
      scene.add(iMesh);
      instancedParts.push(iMesh);
    }
  });

  // loop through your total count
  for (let i = 0; i < alienCount; i++) {
    // Set the position for the "whole" alien
    dummy.position.set(Math.random() * 20 -10,Math.random() * 20 -10 , Math.random() * 20 -10);
    dummy.updateMatrix();

    // apply this same matrix to EVERY part (body, eyes, etc.)
    instancedParts.forEach((part) => {
      part.setMatrixAt(i, dummy.matrix);
    });
  }

  // update all parts
  instancedParts.forEach((part) => {
    part.instanceMatrix.needsUpdate = true;
  });
});
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
window.addEventListener("click", (event) => {
  // Correctly normalize mouse coordinates
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(instancedParts); //returns an array of intersection objects

  if (intersects.length > 0) {
    //by accessing intersects[0] we target the closest possible object that we hit
    const instanceId = intersects[0].instanceId; // Access the closest instance
    //instanceId is the integer representing the unique index of the instance that was hit
    instancedParts.forEach((part) => {
      part.setColorAt(instanceId, new THREE.Color('red')); // Change color
      part.instanceColor.needsUpdate = true; // Required to see changes
    });
 
  }
});
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

