import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2c3e50);

// Camera setup
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 1.5, 4);

// Renderer setup
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
document.getElementById('canvas-container').appendChild(renderer.domElement);

// Orbit controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 3;
controls.maxDistance = 10;
controls.maxPolarAngle = Math.PI / 1.5;

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(5, 10, 7);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 1024;
directionalLight.shadow.mapSize.height = 1024;
scene.add(directionalLight);

// Create ferret model placeholder
const ferretGroup = new THREE.Group();
scene.add(ferretGroup);

// Create magic 8 ball
const ballGeometry = new THREE.SphereGeometry(0.5, 32, 32);
const ballMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x000000,
    metalness: 0.7,
    roughness: 0.2
});
const magicBall = new THREE.Mesh(ballGeometry, ballMaterial);
magicBall.position.set(0, 0.8, 0.7);
magicBall.castShadow = true;
ferretGroup.add(magicBall);

// Create blue circle on the ball
const circleGeometry = new THREE.CircleGeometry(0.2, 32);
const circleMaterial = new THREE.MeshBasicMaterial({ color: 0x0000ff });
const circle = new THREE.Mesh(circleGeometry, circleMaterial);
circle.position.set(0, 0, 0.5);
circle.rotation.x = -Math.PI / 2;
magicBall.add(circle);

// Create number 8 inside the circle
const textGeometry = new THREE.TextGeometry('8', {
    font: new THREE.Font(), // This is a placeholder - we'll replace it
    size: 0.15,
    height: 0.02,
});

// Since we don't want to load a font, let's create a simple 8 with shapes
const eightMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
const upperCircle = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), eightMaterial);
upperCircle.position.set(0, 0.05, 0.505);
circle.add(upperCircle);

const lowerCircle = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), eightMaterial);
lowerCircle.position.set(0, -0.05, 0.505);
circle.add(lowerCircle);

// Create a simplified ferret using primitives
const ferretBody = new THREE.Group();
ferretGroup.add(ferretBody);

// Ferret body
const bodyGeometry = new THREE.CapsuleGeometry(0.4, 1.2, 4, 8);
const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xA0522D });
const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
body.rotation.x = Math.PI / 2;
body.position.y = 1;
ferretBody.add(body);

// Ferret head
const headGeometry = new THREE.SphereGeometry(0.3, 16, 16);
const headMaterial = new THREE.MeshStandardMaterial({ color: 0xA0522D });
const head = new THREE.Mesh(headGeometry, headMaterial);
head.position.set(0, 1.6, 0.3);
ferretBody.add(head);

// Ferret nose
const noseGeometry = new THREE.SphereGeometry(0.08, 16, 16);
const noseMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });
const nose = new THREE.Mesh(noseGeometry, noseMaterial);
nose.position.set(0, 1.65, 0.6);
ferretBody.add(nose);

// Ferret ears
const earGeometry = new THREE.ConeGeometry(0.1, 0.2, 16);
const earMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });

const leftEar = new THREE.Mesh(earGeometry, earMaterial);
leftEar.position.set(-0.2, 1.8, 0.2);
leftEar.rotation.x = -Math.PI / 4;
ferretBody.add(leftEar);

const rightEar = new THREE.Mesh(earGeometry, earMaterial);
rightEar.position.set(0.2, 1.8, 0.2);
rightEar.rotation.x = -Math.PI / 4;
ferretBody.add(rightEar);

// Ferret tail
const tailGeometry = new THREE.CapsuleGeometry(0.15, 1, 4, 8);
const tailMaterial = new THREE.MeshStandardMaterial({ color: 0xA0522D });
const tail = new THREE.Mesh(tailGeometry, tailMaterial);
tail.position.set(0, 0.6, -0.8);
tail.rotation.x = Math.PI / 4;
ferretBody.add(tail);

// Ferret arms to hold the ball
const armGeometry = new THREE.CapsuleGeometry(0.1, 0.6, 4, 8);
const armMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });

const leftArm = new THREE.Mesh(armGeometry, armMaterial);
leftArm.position.set(-0.4, 1, 0.4);
leftArm.rotation.z = Math.PI / 4;
leftArm.rotation.y = -Math.PI / 8;
ferretBody.add(leftArm);

const rightArm = new THREE.Mesh(armGeometry, armMaterial);
rightArm.position.set(0.4, 1, 0.4);
rightArm.rotation.z = -Math.PI / 4;
rightArm.rotation.y = Math.PI / 8;
ferretBody.add(rightArm);

// Ferret legs
const legGeometry = new THREE.CapsuleGeometry(0.1, 0.5, 4, 8);
const legMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });

const frontLeftLeg = new THREE.Mesh(legGeometry, legMaterial);
frontLeftLeg.position.set(-0.3, 0.7, 0.3);
frontLeftLeg.rotation.x = Math.PI / 2;
ferretBody.add(frontLeftLeg);

const frontRightLeg = new THREE.Mesh(legGeometry, legMaterial);
frontRightLeg.position.set(0.3, 0.7, 0.3);
frontRightLeg.rotation.x = Math.PI / 2;
ferretBody.add(frontRightLeg);

const backLeftLeg = new THREE.Mesh(legGeometry, legMaterial);
backLeftLeg.position.set(-0.3, 0.7, -0.4);
backLeftLeg.rotation.x = Math.PI / 2;
ferretBody.add(backLeftLeg);

const backRightLeg = new THREE.Mesh(legGeometry, legMaterial);
backRightLeg.position.set(0.3, 0.7, -0.4);
backRightLeg.rotation.x = Math.PI / 2;
ferretBody.add(backRightLeg);

// Ferret eyes
const eyeGeometry = new THREE.SphereGeometry(0.05, 16, 16);
const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });

const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
leftEye.position.set(-0.1, 1.7, 0.5);
ferretBody.add(leftEye);

const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
rightEye.position.set(0.1, 1.7, 0.5);
ferretBody.add(rightEye);

// Add a simple floor
const floorGeometry = new THREE.CircleGeometry(5, 32);
const floorMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x333333,
    metalness: 0.2,
    roughness: 0.8
});
const floor = new THREE.Mesh(floorGeometry, floorMaterial);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// Ferret-themed responses
const ferretResponses = [
    "Dook dook! Yes!",
    "The ferret says no",
    "Ask again after nap time",
    "Ferret sees treats in your future",
    "Stash this question for later",
    "My ferret senses say yes",
    "Outlook not so weasely",
    "Without a doubt, dook!",
    "You may rely on it, hob",
    "Better not tell you now, busy digging",
    "Cannot predict now, too playful",
    "War dance says yes!",
    "Signs point to the food bowl",
    "Reply hazy, try after playtime",
    "Outlook very dooking good",
    "Sources say no tunnels ahead",
    "Very doubtful, says the business"
];

// Animation variables
let isAnimating = false;
let animationProgress = 0;
let selectedResponse = "";

// Handle clicks on the magic 8 ball
renderer.domElement.addEventListener('click', (event) => {
    // Get mouse position
    const mouse = new THREE.Vector2(
        (event.clientX / window.innerWidth) * 2 - 1,
        -(event.clientY / window.innerHeight) * 2 + 1
    );

    // Raycasting to detect clicks on the 8 ball
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(magicBall, true);

    if (intersects.length > 0 && !isAnimating) {
        shakeBall();
    }
});

function shakeBall() {
    if (isAnimating) return;
    
    isAnimating = true;
    animationProgress = 0;
    
    // Select a random ferret response
    selectedResponse = ferretResponses[Math.floor(Math.random() * ferretResponses.length)];
    
    // Hide the message during the shake
    document.getElementById('message').textContent = '...';
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    // Update orbit controls
    controls.update();
    
    // Animate the ferret idle movement
    const time = Date.now() * 0.001;
    ferretBody.position.y = Math.sin(time * 1.5) * 0.05;
    tail.rotation.z = Math.sin(time * 2) * 0.2;
    
    // Handle ball shaking animation
    if (isAnimating) {
        animationProgress += 0.02;
        
        if (animationProgress < 1) {
            // Shake the ball and ferret arms
            const shakeIntensity = Math.sin(animationProgress * Math.PI * 8) * (1 - animationProgress);
            magicBall.position.x = shakeIntensity * 0.2;
            magicBall.rotation.x = shakeIntensity * 0.5;
            magicBall.rotation.z = shakeIntensity * 0.3;
            
            // Move the ferret's arms with the ball
            leftArm.rotation.z = Math.PI / 4 + shakeIntensity * 0.3;
            rightArm.rotation.z = -Math.PI / 4 + shakeIntensity * 0.3;
        } else {
            // Reset positions
            magicBall.position.x = 0;
            magicBall.rotation.x = 0;
            magicBall.rotation.z = 0;
            leftArm.rotation.z = Math.PI / 4;
            rightArm.rotation.z = -Math.PI / 4;
            
            // Display the selected response
            const messageElement = document.getElementById('message');
            messageElement.textContent = selectedResponse;
            
            // Add animation class
            const messageContainer = document.getElementById('message-container');
            messageContainer.classList.remove('message-appear');
            // Trigger reflow
            void messageContainer.offsetWidth;
            messageContainer.classList.add('message-appear');
            
            // End animation
            isAnimating = false;
        }
    }
    
    renderer.render(scene, camera);
}

// Hide loading message when everything is ready
document.getElementById('loading').style.opacity = '0';
setTimeout(() => {
    document.getElementById('loading').style.display = 'none';
}, 1000);

// Start animation
animate();

