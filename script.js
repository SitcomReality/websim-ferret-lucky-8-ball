import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as CANNON from 'https://cdn.jsdelivr.net/npm/cannon-es@0.20.0/dist/cannon-es.min.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2c3e50);

// Camera setup
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 2, 5);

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
controls.target.set(0, 1, 2);

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(5, 10, 7);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 1024;
directionalLight.shadow.mapSize.height = 1024;
scene.add(directionalLight);

// Create magic 8 ball
const ballGeometry = new THREE.SphereGeometry(0.5, 32, 32);
const ballMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x000000,
    metalness: 0.7,
    roughness: 0.2
});
const magicBall = new THREE.Mesh(ballGeometry, ballMaterial);
magicBall.position.set(0, 0.8, 0);  
magicBall.castShadow = true;
scene.add(magicBall);

// Create blue circle on the ball
const circleGeometry = new THREE.CircleGeometry(0.2, 32);
const circleMaterial = new THREE.MeshBasicMaterial({ color: 0x0000ff });
const circle = new THREE.Mesh(circleGeometry, circleMaterial);
circle.position.set(0, 0, 0.5);
circle.rotation.x = -Math.PI / 2;
magicBall.add(circle);

// Since we don't want to load a font, let's create a simple 8 with shapes
const eightMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
const upperCircle = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), eightMaterial);
upperCircle.position.set(0, 0.05, 0.505);
circle.add(upperCircle);

const lowerCircle = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), eightMaterial);
lowerCircle.position.set(0, -0.05, 0.505);
circle.add(lowerCircle);

// Add a simple floor
const floorGeometry = new THREE.CircleGeometry(5, 32);
const floorMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xFFFFFF, 
    metalness: 0.1,
    roughness: 0.9
});
const floor = new THREE.Mesh(floorGeometry, floorMaterial);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// Create cloud decoration on the floor
function createCloudLayer(radius, segments) {
    const cloudGroup = new THREE.Group();
    const baseRadius = radius;
    
    // Create main disc
    const baseCloud = new THREE.Mesh(
        new THREE.CircleGeometry(baseRadius, segments),
        new THREE.MeshStandardMaterial({ 
            color: 0xFFFFFF, 
            roughness: 0.9
        })
    );
    baseCloud.rotation.x = -Math.PI / 2;
    baseCloud.position.y = 0.01;
    cloudGroup.add(baseCloud);
    
    // Add bumps around the edge
    const bumpCount = segments;
    for (let i = 0; i < bumpCount; i++) {
        const angle = (i / bumpCount) * Math.PI * 2;
        const bumpSize = baseRadius * 0.3 * (0.8 + Math.random() * 0.4);
        
        const bumpCloud = new THREE.Mesh(
            new THREE.CircleGeometry(bumpSize, 8),
            new THREE.MeshStandardMaterial({ 
                color: 0xFFFFFF, 
                roughness: 0.9
            })
        );
        
        const x = Math.cos(angle) * baseRadius * 0.9;
        const z = Math.sin(angle) * baseRadius * 0.9;
        
        bumpCloud.position.set(x, 0.02, z);
        bumpCloud.rotation.x = -Math.PI / 2;
        cloudGroup.add(bumpCloud);
    }
    
    return cloudGroup;
}

// Add cloud floor decoration
const cloudFloor = createCloudLayer(5, 16);
scene.add(cloudFloor);

// Create floating clouds around the scene
function createFloatingCloud(size, position) {
    const cloudGroup = new THREE.Group();
    
    // Base puff
    const basePuff = new THREE.Mesh(
        new THREE.SphereGeometry(size, 16, 16),
        new THREE.MeshStandardMaterial({ 
            color: 0xFFFFFF, 
            roughness: 0.9
        })
    );
    cloudGroup.add(basePuff);
    
    // Add more puffs to create cloud shape
    const puffCount = 5 + Math.floor(Math.random() * 3);
    for (let i = 0; i < puffCount; i++) {
        const puffSize = size * (0.6 + Math.random() * 0.7);
        const puff = new THREE.Mesh(
            new THREE.SphereGeometry(puffSize, 12, 12),
            new THREE.MeshStandardMaterial({ 
                color: 0xFFFFFF, 
                roughness: 0.9
            })
        );
        
        // Position puffs around the base
        const angle = Math.random() * Math.PI * 2;
        const radius = size * 0.8;
        const x = Math.cos(angle) * radius * Math.random();
        const z = Math.sin(angle) * radius * Math.random();
        const y = (Math.random() - 0.5) * size * 0.5;
        
        puff.position.set(x, y, z);
        cloudGroup.add(puff);
    }
    
    cloudGroup.position.copy(position);
    return cloudGroup;
}

// Add floating clouds around the scene
for (let i = 0; i < 15; i++) {
    const size = 0.5 + Math.random() * 1.5;
    const distance = 5 + Math.random() * 8;
    const angle = Math.random() * Math.PI * 2;
    
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;
    const y = 1 + Math.random() * 5;
    
    const floatingCloud = createFloatingCloud(size, new THREE.Vector3(x, y, z));
    scene.add(floatingCloud);
}

// Create a ferret stash pile
const stashPileGroup = new THREE.Group();
scene.add(stashPileGroup);

// Create a physics world
const world = new CANNON.World({
    gravity: new CANNON.Vec3(0, -9.82, 0)
});
world.defaultContactMaterial.friction = 0.3;
world.defaultContactMaterial.restitution = 0.1;

// Create a ground plane for physics
const groundShape = new CANNON.Plane();
const groundBody = new CANNON.Body({
    type: CANNON.Body.STATIC,
    shape: groundShape
});
groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
world.addBody(groundBody);

// Function to create a random stash item
function createStashItem(type, scale, position, rotation, color) {
    let geometry, material, mesh;
    let shape; // For physics
    let size; // For physics body size
    
    switch(type) {
        case 'sock':
            geometry = new THREE.CapsuleGeometry(0.1 * scale, 0.5 * scale, 4, 8);
            material = new THREE.MeshStandardMaterial({ color: color || 0xf0f0f0 });
            mesh = new THREE.Mesh(geometry, material);
            // Add sock details
            const sockRim = new THREE.TorusGeometry(0.1 * scale, 0.02 * scale, 8, 16);
            const sockRimMesh = new THREE.Mesh(sockRim, material);
            sockRimMesh.position.y = 0.25 * scale;
            sockRimMesh.rotation.x = Math.PI / 2;
            mesh.add(sockRimMesh);
            break;
        case 'box':
            geometry = new THREE.BoxGeometry(0.3 * scale, 0.2 * scale, 0.3 * scale);
            material = new THREE.MeshStandardMaterial({ color: color || 0xA0522D });
            mesh = new THREE.Mesh(geometry, material);
            break;
        case 'ball':
            geometry = new THREE.SphereGeometry(0.15 * scale, 16, 16);
            material = new THREE.MeshStandardMaterial({ 
                color: color || 0xff0000,
                roughness: 0.7
            });
            mesh = new THREE.Mesh(geometry, material);
            break;
        case 'bottle':
            geometry = new THREE.CylinderGeometry(0.07 * scale, 0.07 * scale, 0.25 * scale, 16);
            material = new THREE.MeshStandardMaterial({ 
                color: color || 0x1E90FF,
                transparent: true,
                opacity: 0.7,
                roughness: 0.1
            });
            mesh = new THREE.Mesh(geometry, material);
            // Add bottle cap
            const capGeometry = new THREE.CylinderGeometry(0.08 * scale, 0.08 * scale, 0.04 * scale, 16);
            const capMaterial = new THREE.MeshStandardMaterial({ color: 0xFFFFFF });
            const cap = new THREE.Mesh(capGeometry, capMaterial);
            cap.position.y = 0.14 * scale;
            mesh.add(cap);
            break;
        case 'coin':
            geometry = new THREE.CylinderGeometry(0.1 * scale, 0.1 * scale, 0.02 * scale, 24);
            material = new THREE.MeshStandardMaterial({ 
                color: color || 0xFFD700,
                metalness: 0.8,
                roughness: 0.2
            });
            mesh = new THREE.Mesh(geometry, material);
            break;
        case 'key':
            // Create key body
            const keyGroup = new THREE.Group();
            
            const keyBar = new THREE.Mesh(
                new THREE.CylinderGeometry(0.02 * scale, 0.02 * scale, 0.3 * scale, 8),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0xC0C0C0,
                    metalness: 0.8,
                    roughness: 0.2
                })
            );
            keyBar.rotation.z = Math.PI / 2;
            keyGroup.add(keyBar);
            
            // Create key head
            const keyHead = new THREE.Mesh(
                new THREE.TorusGeometry(0.07 * scale, 0.02 * scale, 8, 16),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0xC0C0C0,
                    metalness: 0.8,
                    roughness: 0.2
                })
            );
            keyHead.position.x = -0.15 * scale;
            keyGroup.add(keyHead);
            
            // Create key teeth
            const keyTeeth1 = new THREE.Mesh(
                new THREE.BoxGeometry(0.02 * scale, 0.04 * scale, 0.02 * scale),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0xC0C0C0,
                    metalness: 0.8,
                    roughness: 0.2
                })
            );
            keyTeeth1.position.set(0.06 * scale, -0.03 * scale, 0);
            keyGroup.add(keyTeeth1);
            
            const keyTeeth2 = new THREE.Mesh(
                new THREE.BoxGeometry(0.02 * scale, 0.06 * scale, 0.02 * scale),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0xC0C0C0,
                    metalness: 0.8,
                    roughness: 0.2
                })
            );
            keyTeeth2.position.set(0.1 * scale, -0.02 * scale, 0);
            keyGroup.add(keyTeeth2);
            
            mesh = keyGroup;
            break;
        case 'toy':
            // Create a small stuffed toy
            const toyGroup = new THREE.Group();
            
            // Toy body
            const toyBody = new THREE.Mesh(
                new THREE.SphereGeometry(0.15 * scale, 16, 16),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0x9370DB
                })
            );
            toyGroup.add(toyBody);
            
            // Toy ears
            const toyEar1 = new THREE.Mesh(
                new THREE.SphereGeometry(0.06 * scale, 8, 8),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0x9370DB
                })
            );
            toyEar1.position.set(0.1 * scale, 0.1 * scale, 0);
            toyGroup.add(toyEar1);
            
            const toyEar2 = new THREE.Mesh(
                new THREE.SphereGeometry(0.06 * scale, 8, 8),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0x9370DB
                })
            );
            toyEar2.position.set(-0.1 * scale, 0.1 * scale, 0);
            toyGroup.add(toyEar2);
            
            // Toy eyes
            const toyEye1 = new THREE.Mesh(
                new THREE.SphereGeometry(0.03 * scale, 8, 8),
                new THREE.MeshBasicMaterial({ 
                    color: 0x000000
                })
            );
            toyEye1.position.set(0.07 * scale, 0.05 * scale, 0.12 * scale);
            toyGroup.add(toyEye1);
            
            const toyEye2 = new THREE.Mesh(
                new THREE.SphereGeometry(0.03 * scale, 8, 8),
                new THREE.MeshBasicMaterial({ 
                    color: 0x000000
                })
            );
            toyEye2.position.set(-0.07 * scale, 0.05 * scale, 0.12 * scale);
            toyGroup.add(toyEye2);
            
            mesh = toyGroup;
            break;
        case 'watch':
            // Create watch
            const watchGroup = new THREE.Group();
            
            // Watch face
            const watchFace = new THREE.Mesh(
                new THREE.CylinderGeometry(0.12 * scale, 0.12 * scale, 0.04 * scale, 24),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0xC0C0C0,
                    metalness: 0.8,
                    roughness: 0.2
                })
            );
            watchGroup.add(watchFace);
            
            // Watch face detail
            const watchFaceDetail = new THREE.Mesh(
                new THREE.CylinderGeometry(0.11 * scale, 0.11 * scale, 0.05 * scale, 24),
                new THREE.MeshStandardMaterial({ 
                    color: 0xFFFFFF,
                })
            );
            watchFaceDetail.position.y = 0.001 * scale;
            watchGroup.add(watchFaceDetail);
            
            // Watch band
            const watchBand1 = new THREE.Mesh(
                new THREE.BoxGeometry(0.05 * scale, 0.02 * scale, 0.3 * scale),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0x8B4513,
                })
            );
            watchBand1.position.z = 0.2 * scale;
            watchGroup.add(watchBand1);
            
            const watchBand2 = new THREE.Mesh(
                new THREE.BoxGeometry(0.05 * scale, 0.02 * scale, 0.3 * scale),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0x8B4513,
                })
            );
            watchBand2.position.z = -0.2 * scale;
            watchGroup.add(watchBand2);
            
            mesh = watchGroup;
            break;
        case 'wallet':
            geometry = new THREE.BoxGeometry(0.2 * scale, 0.03 * scale, 0.15 * scale);
            material = new THREE.MeshStandardMaterial({ 
                color: color || 0x000000,
                roughness: 0.9
            });
            mesh = new THREE.Mesh(geometry, material);
            break;
        case 'shoe':
            const shoeGroup = new THREE.Group();
            
            // Shoe base
            const shoeBase = new THREE.Mesh(
                new THREE.BoxGeometry(0.15 * scale, 0.05 * scale, 0.4 * scale),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0x8B4513,
                    roughness: 0.9
                })
            );
            shoeGroup.add(shoeBase);
            
            // Shoe front part (curved)
            const shoeFront = new THREE.Mesh(
                new THREE.SphereGeometry(0.08 * scale, 16, 16, 0, Math.PI),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0x8B4513,
                    roughness: 0.9
                })
            );
            shoeFront.rotation.x = Math.PI/2;
            shoeFront.position.set(0, 0, 0.2 * scale);
            shoeGroup.add(shoeFront);
            
            // Shoe ankle part
            const shoeAnkle = new THREE.Mesh(
                new THREE.BoxGeometry(0.15 * scale, 0.15 * scale, 0.1 * scale),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0x8B4513,
                    roughness: 0.9
                })
            );
            shoeAnkle.position.set(0, 0.05 * scale, -0.15 * scale);
            shoeGroup.add(shoeAnkle);
            
            mesh = shoeGroup;
            break;
        case 'jewelry':
            // Choose between necklace, ring, or bracelet
            const jewelryType = Math.floor(Math.random() * 3);
            
            if (jewelryType === 0) { // Ring
                geometry = new THREE.TorusGeometry(0.08 * scale, 0.02 * scale, 8, 24);
                material = new THREE.MeshStandardMaterial({ 
                    color: color || 0xFFD700,
                    metalness: 0.9,
                    roughness: 0.1
                });
                mesh = new THREE.Mesh(geometry, material);
            } else if (jewelryType === 1) { // Bracelet
                geometry = new THREE.TorusGeometry(0.15 * scale, 0.03 * scale, 8, 24);
                material = new THREE.MeshStandardMaterial({ 
                    color: color || 0xC0C0C0,
                    metalness: 0.9,
                    roughness: 0.1
                });
                mesh = new THREE.Mesh(geometry, material);
            } else { // Necklace
                const necklaceGroup = new THREE.Group();
                
                // Necklace chain
                const necklaceChain = new THREE.Mesh(
                    new THREE.TorusGeometry(0.25 * scale, 0.01 * scale, 8, 36),
                    new THREE.MeshStandardMaterial({ 
                        color: color || 0xC0C0C0,
                        metalness: 0.9,
                        roughness: 0.1
                    })
                );
                necklaceGroup.add(necklaceChain);
                
                // Necklace pendant
                const necklacePendant = new THREE.Mesh(
                    new THREE.ConeGeometry(0.06 * scale, 0.12 * scale, 8),
                    new THREE.MeshStandardMaterial({ 
                        color: 0xFF0000,
                        metalness: 0.9,
                        roughness: 0.1
                    })
                );
                necklacePendant.position.y = -0.3 * scale;
                necklaceGroup.add(necklacePendant);
                
                mesh = necklaceGroup;
            }
            break;
        case 'scarf':
            const scarfGroup = new THREE.Group();
            
            // Main scarf part - curved strip
            const scarfCurve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(-0.3 * scale, 0, 0),
                new THREE.Vector3(-0.2 * scale, 0.05 * scale, 0.1 * scale),
                new THREE.Vector3(0, 0.1 * scale, 0),
                new THREE.Vector3(0.2 * scale, 0.05 * scale, -0.1 * scale),
                new THREE.Vector3(0.3 * scale, 0, 0)
            ]);
            
            const scarfGeometry = new THREE.TubeGeometry(scarfCurve, 20, 0.05 * scale, 8, false);
            const scarfMaterial = new THREE.MeshStandardMaterial({ 
                color: color || 0xFF0000,
                roughness: 0.9
            });
            const scarfMesh = new THREE.Mesh(scarfGeometry, scarfMaterial);
            scarfGroup.add(scarfMesh);
            
            // Scarf ends/tassels
            const tassel1 = new THREE.Mesh(
                new THREE.ConeGeometry(0.05 * scale, 0.1 * scale, 8),
                scarfMaterial
            );
            tassel1.position.set(-0.35 * scale, 0, 0);
            tassel1.rotation.z = -Math.PI/2;
            scarfGroup.add(tassel1);
            
            const tassel2 = new THREE.Mesh(
                new THREE.ConeGeometry(0.05 * scale, 0.1 * scale, 8),
                scarfMaterial
            );
            tassel2.position.set(0.35 * scale, 0, 0);
            tassel2.rotation.z = Math.PI/2;
            scarfGroup.add(tassel2);
            
            mesh = scarfGroup;
            break;
        case 'hat':
            const hatType = Math.floor(Math.random() * 2);
            
            if (hatType === 0) { // Baseball cap
                const hatGroup = new THREE.Group();
                
                // Cap dome
                const capDome = new THREE.Mesh(
                    new THREE.SphereGeometry(0.2 * scale, 16, 16, 0, Math.PI * 2, 0, Math.PI/2),
                    new THREE.MeshStandardMaterial({ 
                        color: color || 0x3366CC,
                        roughness: 0.9
                    })
                );
                capDome.rotation.x = Math.PI/2;
                hatGroup.add(capDome);
                
                // Cap brim
                const capBrim = new THREE.Mesh(
                    new THREE.BoxGeometry(0.4 * scale, 0.02 * scale, 0.2 * scale),
                    new THREE.MeshStandardMaterial({ 
                        color: color || 0x3366CC,
                        roughness: 0.9
                    })
                );
                capBrim.position.set(0, -0.1 * scale, 0.15 * scale);
                hatGroup.add(capBrim);
                
                mesh = hatGroup;
            } else { // Beanie
                const beanieGroup = new THREE.Group();
                
                // Beanie body
                const beanieBody = new THREE.Mesh(
                    new THREE.SphereGeometry(0.2 * scale, 16, 16, 0, Math.PI * 2, 0, Math.PI/2),
                    new THREE.MeshStandardMaterial({ 
                        color: color || 0x66CC66,
                        roughness: 0.9
                    })
                );
                beanieBody.rotation.x = Math.PI/2;
                beanieGroup.add(beanieBody);
                
                // Beanie rim
                const beanieRim = new THREE.Mesh(
                    new THREE.TorusGeometry(0.2 * scale, 0.03 * scale, 8, 16),
                    new THREE.MeshStandardMaterial({ 
                        color: color || 0x66CC66,
                        roughness: 0.9
                    })
                );
                beanieRim.rotation.x = Math.PI/2;
                beanieRim.position.y = -0.03 * scale;
                beanieGroup.add(beanieRim);
                
                // Beanie pom pom
                const beaniePom = new THREE.Mesh(
                    new THREE.SphereGeometry(0.05 * scale, 8, 8),
                    new THREE.MeshStandardMaterial({ 
                        color: 0xFFFFFF,
                        roughness: 0.9
                    })
                );
                beaniePom.position.y = 0.2 * scale;
                beanieGroup.add(beaniePom);
                
                mesh = beanieGroup;
            }
            break;
        case 'glasses':
            const glassesGroup = new THREE.Group();
            
            // Left lens
            const leftLens = new THREE.Mesh(
                new THREE.RingGeometry(0.06 * scale, 0.09 * scale, 16),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0x000000,
                    roughness: 0.7
                })
            );
            leftLens.position.x = -0.1 * scale;
            glassesGroup.add(leftLens);
            
            // Right lens
            const rightLens = new THREE.Mesh(
                new THREE.RingGeometry(0.06 * scale, 0.09 * scale, 16),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0x000000,
                    roughness: 0.7
                })
            );
            rightLens.position.x = 0.1 * scale;
            glassesGroup.add(rightLens);
            
            // Bridge
            const bridge = new THREE.Mesh(
                new THREE.BoxGeometry(0.05 * scale, 0.01 * scale, 0.01 * scale),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0x000000,
                    roughness: 0.7
                })
            );
            glassesGroup.add(bridge);
            
            // Arms
            const leftArm = new THREE.Mesh(
                new THREE.BoxGeometry(0.15 * scale, 0.01 * scale, 0.01 * scale),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0x000000,
                    roughness: 0.7
                })
            );
            leftArm.position.x = -0.2 * scale;
            leftArm.rotation.y = Math.PI/4;
            glassesGroup.add(leftArm);
            
            const rightArm = new THREE.Mesh(
                new THREE.BoxGeometry(0.15 * scale, 0.01 * scale, 0.01 * scale),
                new THREE.MeshStandardMaterial({ 
                    color: color || 0x000000,
                    roughness: 0.7
                })
            );
            rightArm.position.x = 0.2 * scale;
            rightArm.rotation.y = -Math.PI/4;
            glassesGroup.add(rightArm);
            
            mesh = glassesGroup;
            break;
        case 'food':
            const foodType = Math.floor(Math.random() * 4);
            
            if (foodType === 0) { // Donut
                const donutGroup = new THREE.Group();
                
                // Donut base
                const donutBase = new THREE.Mesh(
                    new THREE.TorusGeometry(0.1 * scale, 0.05 * scale, 16, 32),
                    new THREE.MeshStandardMaterial({ 
                        color: 0xCD853F,
                        roughness: 0.9
                    })
                );
                donutGroup.add(donutBase);
                
                // Frosting
                const donutFrosting = new THREE.Mesh(
                    new THREE.TorusGeometry(0.1 * scale, 0.06 * scale, 16, 32, 0, Math.PI),
                    new THREE.MeshStandardMaterial({ 
                        color: color || 0xFF69B4,
                        roughness: 0.9
                    })
                );
                donutFrosting.rotation.x = Math.PI;
                donutGroup.add(donutFrosting);
                
                // Sprinkles
                for (let i = 0; i < 8; i++) {
                    const sprinkle = new THREE.Mesh(
                        new THREE.BoxGeometry(0.02 * scale, 0.01 * scale, 0.01 * scale),
                        new THREE.MeshStandardMaterial({ 
                            color: Math.random() * 0xFFFFFF,
                            roughness: 0.9
                        })
                    );
                    
                    const angle = Math.random() * Math.PI * 2;
                    const radius = 0.1 * scale;
                    sprinkle.position.x = Math.cos(angle) * radius;
                    sprinkle.position.z = Math.sin(angle) * radius;
                    sprinkle.position.y = 0.06 * scale;
                    sprinkle.rotation.set(
                        Math.random() * Math.PI,
                        Math.random() * Math.PI,
                        Math.random() * Math.PI
                    );
                    
                    donutGroup.add(sprinkle);
                }
                
                mesh = donutGroup;
            } else if (foodType === 1) { // Candy
                geometry = new THREE.CapsuleGeometry(0.04 * scale, 0.1 * scale, 4, 8);
                material = new THREE.MeshStandardMaterial({ 
                    color: color || 0xFF0000,
                    roughness: 0.5
                });
                mesh = new THREE.Mesh(geometry, material);
                
                // Candy wrapper ends
                const wrapper1 = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.05 * scale, 0.05 * scale, 0.02 * scale, 8),
                    new THREE.MeshStandardMaterial({ 
                        color: 0xF5F5F5,
                        metalness: 0.8,
                        roughness: 0.2
                    })
                );
                wrapper1.position.y = 0.06 * scale;
                mesh.add(wrapper1);
                
                const wrapper2 = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.05 * scale, 0.05 * scale, 0.02 * scale, 8),
                    new THREE.MeshStandardMaterial({ 
                        color: 0xF5F5F5,
                        metalness: 0.8,
                        roughness: 0.2
                    })
                );
                wrapper2.position.y = -0.06 * scale;
                mesh.add(wrapper2);
            } else if (foodType === 2) { // Cheese
                const cheeseGroup = new THREE.Group();
                
                // Cheese wedge (custom geometry)
                const cheeseShape = new THREE.Shape();
                cheeseShape.moveTo(0, 0);
                cheeseShape.lineTo(0.3 * scale, 0);
                cheeseShape.lineTo(0, 0.15 * scale);
                cheeseShape.lineTo(0, 0);
                
                const extrudeSettings = {
                    steps: 1,
                    depth: 0.1 * scale,
                    bevelEnabled: false
                };
                
                const cheeseGeometry = new THREE.ExtrudeGeometry(cheeseShape, extrudeSettings);
                const cheeseMaterial = new THREE.MeshStandardMaterial({ 
                    color: 0xFFD700,
                    roughness: 0.9
                });
                const cheeseWedge = new THREE.Mesh(cheeseGeometry, cheeseMaterial);
                
                // Cheese holes
                for (let i = 0; i < 3; i++) {
                    const holeGeometry = new THREE.CylinderGeometry(0.015 * scale, 0.015 * scale, 0.12 * scale, 8);
                    const holeMaterial = new THREE.MeshStandardMaterial({ color: 0xFFD700 });
                    const hole = new THREE.Mesh(holeGeometry, holeMaterial);
                    
                    hole.position.set(
                        0.1 * scale + Math.random() * 0.1 * scale,
                        0.05 * scale,
                        0.05 * scale
                    );
                    hole.rotation.x = Math.PI/2;
                    cheeseWedge.add(hole);
                }
                
                mesh = cheeseWedge;
            } else { // Cookie
                const cookieGroup = new THREE.Group();
                
                // Cookie base
                const cookieBase = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.15 * scale, 0.15 * scale, 0.03 * scale, 16),
                    new THREE.MeshStandardMaterial({ 
                        color: 0xCD853F,
                        roughness: 0.9
                    })
                );
                cookieGroup.add(cookieBase);
                
                // Chocolate chips
                for (let i = 0; i < 6; i++) {
                    const chip = new THREE.Mesh(
                        new THREE.SphereGeometry(0.02 * scale, 8, 8),
                        new THREE.MeshStandardMaterial({ 
                            color: 0x3D2817,
                            roughness: 0.9
                        })
                    );
                    
                    const angle = Math.random() * Math.PI * 2;
                    const radius = Math.random() * 0.1 * scale;
                    chip.position.x = Math.cos(angle) * radius;
                    chip.position.z = Math.sin(angle) * radius;
                    chip.position.y = 0.015 * scale;
                    
                    cookieGroup.add(chip);
                }
                
                mesh = cookieGroup;
            }
            break;
        default:
            geometry = new THREE.SphereGeometry(0.1 * scale, 16, 16);
            material = new THREE.MeshStandardMaterial({ 
                color: color || 0xAAAAAA
            });
            mesh = new THREE.Mesh(geometry, material);
    }
    
    mesh.position.set(position.x, position.y, position.z);
    mesh.rotation.set(rotation.x, rotation.y, rotation.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    
    // Create physics body
    if (type === 'box' || type === 'wallet') {
        // Use box shape for rectangular items
        const dimensions = new CANNON.Vec3(0.15 * scale, 0.1 * scale, 0.15 * scale);
        shape = new CANNON.Box(dimensions);
    } else {
        // Use sphere shape for most other items
        const radius = 0.15 * scale;
        shape = new CANNON.Sphere(radius);
    }
    
    const body = new CANNON.Body({
        mass: 0.5 * scale, // Weight based on size
        position: new CANNON.Vec3(position.x, position.y + 1, position.z), // Start a bit higher to fall
        shape: shape
    });
    
    // Set initial rotation
    const quaternion = new CANNON.Quaternion();
    quaternion.setFromEuler(rotation.x, rotation.y, rotation.z);
    body.quaternion.copy(quaternion);
    
    // Store reference to the mesh
    body.userData = { mesh: mesh };
    mesh.userData.body = body;
    
    // Add body to the world
    world.addBody(body);
    
    return mesh;
}

// Populate the stash pile with random items
const stashItems = [
    'sock', 'box', 'ball', 'bottle', 'coin', 'key', 'toy',
    'watch', 'wallet', 'shoe', 'jewelry', 'scarf', 'hat', 'glasses', 'food'
];

// Create a base pile of small objects
// Store previously placed items to check for collisions
const placedItems = [];

for (let i = 0; i < 50; i++) {
    const itemType = stashItems[Math.floor(Math.random() * stashItems.length)];
    const scale = 0.5 + Math.random() * 0.7;
    
    // Spread items more in a larger circle to avoid initial overlap
    const radius = 3.5 * Math.sqrt(Math.random());
    const angle = Math.random() * Math.PI * 2;
    let x = radius * Math.cos(angle);
    let z = radius * Math.sin(angle);
    // Start higher to let physics drop them
    let y = 1 + Math.random() * 2;
    
    // Random rotation
    const rotX = Math.random() * Math.PI;
    const rotY = Math.random() * Math.PI;
    const rotZ = Math.random() * Math.PI;
    
    // Random color
    const colors = [0xE6E6FA, 0xFFB6C1, 0xADD8E6, 0x90EE90, 0xFFDAB9, 0xDDA0DD];
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    const item = createStashItem(
        itemType, 
        scale, 
        { x, y, z }, 
        { x: rotX, y: rotY, z: rotZ },
        color
    );
    stashPileGroup.add(item);
    placedItems.push(item);
}

// Add some larger, more noticeable items
const featureItems = [
    { type: 'sock', scale: 1.5, pos: { x: -1.2, y: 0.2, z: 0.8 }, rot: { x: -0.5, y: 0.3, z: -0.7 }, color: 0xFF69B4 },
    { type: 'bottle', scale: 2, pos: { x: 1.5, y: 0.1, z: -1.3 }, rot: { x: 0.3, y: 0, z: 0.2 }, color: 0x7CFC00 },
    { type: 'box', scale: 1.8, pos: { x: -1.7, y: 0.1, z: -0.9 }, rot: { x: 0.1, y: 0.5, z: 0.1 }, color: 0xFFD700 },
    { type: 'toy', scale: 1.7, pos: { x: 1.3, y: 0.15, z: 1.2 }, rot: { x: 0.2, y: 0.8, z: 0.2 }, color: 0x6495ED },
    { type: 'key', scale: 2.2, pos: { x: 0.7, y: 0.15, z: -1.8 }, rot: { x: 0, y: 0, z: 0.5 }, color: 0xC0C0C0 },
    { type: 'watch', scale: 2.3, pos: { x: -1.0, y: 0.15, z: 1.5 }, rot: { x: Math.PI/2, y: 0.3, z: 0.1 }, color: 0xFFD700 },
    { type: 'wallet', scale: 2.5, pos: { x: 1.8, y: 0.12, z: 0.5 }, rot: { x: 0.2, y: 0.5, z: 0 }, color: 0x8B4513 },
    { type: 'shoe', scale: 2.0, pos: { x: -1.5, y: 0.15, z: -1.6 }, rot: { x: 0, y: 0.8, z: 0.1 }, color: 0x000000 },
    { type: 'jewelry', scale: 2.2, pos: { x: 0.2, y: 0.1, z: 1.9 }, rot: { x: Math.PI/2, y: 0, z: 0 }, color: 0xC0C0C0 },
    { type: 'scarf', scale: 2.4, pos: { x: -0.8, y: 0.2, z: -1.4 }, rot: { x: 0.3, y: 0.2, z: 0 }, color: 0x9370DB },
    { type: 'hat', scale: 1.9, pos: { x: 1.7, y: 0.2, z: -0.7 }, rot: { x: 0.4, y: 0.7, z: 0.2 }, color: 0x3366CC },
    { type: 'glasses', scale: 1.6, pos: { x: -0.5, y: 0.15, z: 2.0 }, rot: { x: 0.2, y: 0.4, z: 0.1 }, color: 0xA52A2A },
    { type: 'food', scale: 1.8, pos: { x: 0.5, y: 0.12, z: -2.0 }, rot: { x: 0, y: 0, z: 0 }, color: 0xFF69B4 }
];

// Modify feature items positioning to use physics
for (const itemConfig of featureItems) {
    // Position them higher and let them fall
    itemConfig.pos.y = 2 + Math.random();
    
    const stashItem = createStashItem(
        itemConfig.type,
        itemConfig.scale,
        itemConfig.pos,
        itemConfig.rot,
        itemConfig.color
    );
    stashPileGroup.add(stashItem);
    placedItems.push(stashItem);
}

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

// Config for ferrets
const CONFIG = {
    ferretCount: 5,
    ferretSpeed: 0.03,
    ferretRotationSpeed: 0.05,
    ferretScale: 0.15,
    interactionDistance: 0.5,
    minWanderTime: 3,
    maxWanderTime: 8
};

// Ferrets
const ferrets = [];
const ferretTargets = [];
const ferretAnimations = [];
const loader = new FBXLoader();

// Load ferret model
function loadFerretModels() {
    loader.load('https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/models/fbx/Samba%20Dancing.fbx', (ferretModel) => {
        const mixer = new THREE.AnimationMixer(ferretModel);
        const animation = mixer.clipAction(ferretModel.animations[0]);
        animation.play();
        
        ferretModel.scale.set(CONFIG.ferretScale, CONFIG.ferretScale, CONFIG.ferretScale);
        
        // Update materials to make it more ferret-like
        ferretModel.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                
                // Create a new ferret material
                child.material = new THREE.MeshStandardMaterial({
                    color: new THREE.Color(Math.random() > 0.5 ? 0x8B4513 : 0x654321),
                    roughness: 0.9
                });
            }
        });
        
        // Create multiple ferrets based on this model
        for (let i = 0; i < CONFIG.ferretCount; i++) {
            const ferretInstance = ferretModel.clone();
            
            // Randomize position
            const angle = Math.random() * Math.PI * 2;
            const radius = 2 + Math.random() * 2;
            ferretInstance.position.x = Math.cos(angle) * radius;
            ferretInstance.position.y = 0.2; // Just above the cloud
            ferretInstance.position.z = Math.sin(angle) * radius;
            
            // Set random scale variation
            const scaleVar = 0.8 + Math.random() * 0.4;
            ferretInstance.scale.set(
                CONFIG.ferretScale * scaleVar, 
                CONFIG.ferretScale * scaleVar, 
                CONFIG.ferretScale * scaleVar
            );
            
            // Add to scene
            scene.add(ferretInstance);
            ferrets.push(ferretInstance);
            
            // Create a mixer for this instance
            const instanceMixer = new THREE.AnimationMixer(ferretInstance);
            const instanceAnimation = instanceMixer.clipAction(ferretModel.animations[0]);
            instanceAnimation.play();
            ferretAnimations.push(instanceMixer);
            
            // Create a random target
            ferretTargets.push({
                position: new THREE.Vector3(
                    (Math.random() - 0.5) * 7,
                    0.2,
                    (Math.random() - 0.5) * 7
                ),
                timeToNewTarget: CONFIG.minWanderTime + Math.random() * (CONFIG.maxWanderTime - CONFIG.minWanderTime)
            });
        }
        
        document.getElementById('loading').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('loading').style.display = 'none';
        }, 1000);
    });
}

loadFerretModels();

// Function to find a new target for a ferret, possibly near an item
function findNewTarget(ferretIndex) {
    // 50% chance to head toward a random item
    if (Math.random() > 0.5 && placedItems.length > 0) {
        const randomItem = placedItems[Math.floor(Math.random() * placedItems.length)];
        
        return {
            position: new THREE.Vector3(
                randomItem.position.x + (Math.random() - 0.5) * 0.5,
                0.2, // Keep ferret on the cloud
                randomItem.position.z + (Math.random() - 0.5) * 0.5
            ),
            timeToNewTarget: CONFIG.minWanderTime + Math.random() * (CONFIG.maxWanderTime - CONFIG.minWanderTime)
        };
    } else {
        // Otherwise, head to a random position
        return {
            position: new THREE.Vector3(
                (Math.random() - 0.5) * 7,
                0.2,
                (Math.random() - 0.5) * 7
            ),
            timeToNewTarget: CONFIG.minWanderTime + Math.random() * (CONFIG.maxWanderTime - CONFIG.minWanderTime)
        };
    }
}

// Function to update ferret movement and behavior
function updateFerrets(deltaTime) {
    for (let i = 0; i < ferrets.length; i++) {
        const ferret = ferrets[i];
        const target = ferretTargets[i];
        
        // Update animation
        if (ferretAnimations[i]) {
            ferretAnimations[i].update(deltaTime);
        }
        
        // Update target timer
        target.timeToNewTarget -= deltaTime;
        
        // Choose a new target if timer expired
        if (target.timeToNewTarget <= 0) {
            ferretTargets[i] = findNewTarget(i);
        }
        
        // Move toward target
        const directionToTarget = new THREE.Vector3()
            .subVectors(target.position, ferret.position)
            .normalize();
        
        // Only move if not too close to target
        if (ferret.position.distanceTo(target.position) > 0.2) {
            ferret.position.x += directionToTarget.x * CONFIG.ferretSpeed;
            ferret.position.z += directionToTarget.z * CONFIG.ferretSpeed;
            
            // Rotate to face direction of movement
            const targetRotation = Math.atan2(directionToTarget.x, directionToTarget.z);
            let rotationDiff = targetRotation - ferret.rotation.y;
            
            // Normalize the rotation difference to the range [-π, π]
            while (rotationDiff > Math.PI) rotationDiff -= Math.PI * 2;
            while (rotationDiff < -Math.PI) rotationDiff += Math.PI * 2;
            
            // Smoothly rotate toward the target direction
            ferret.rotation.y += Math.sign(rotationDiff) * Math.min(
                Math.abs(rotationDiff), 
                CONFIG.ferretRotationSpeed
            );
        }
        
        // Check for interaction with items
        for (const item of placedItems) {
            if (ferret.position.distanceTo(item.position) < CONFIG.interactionDistance) {
                // Apply small random force to simulate the ferret pushing the item
                if (Math.random() < 0.02 && item.userData.body) {
                    const pushForce = new CANNON.Vec3(
                        (Math.random() - 0.5) * 2,
                        Math.random() * 2,
                        (Math.random() - 0.5) * 2
                    );
                    item.userData.body.applyImpulse(pushForce, item.userData.body.position);
                }
            }
        }
    }
}

// Add a clock for animation timing
const clock = new THREE.Clock();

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

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    const deltaTime = clock.getDelta();
    
    // Update physics
    world.step(1/60);
    
    // Update ferrets
    updateFerrets(deltaTime);
    
    // Update mesh positions based on physics bodies
    for (const item of placedItems) {
        if (item.userData.body) {
            const body = item.userData.body;
            item.position.copy(body.position);
            item.quaternion.copy(body.quaternion);
        }
    }
    
    // Update orbit controls
    controls.update();
    
    // Handle ball shaking animation
    if (isAnimating) {
        animationProgress += 0.02;
        
        if (animationProgress < 1) {
            // Shake the ball independently
            const shakeIntensity = Math.sin(animationProgress * Math.PI * 8) * (1 - animationProgress);
            magicBall.position.x = shakeIntensity * 0.2;
            magicBall.rotation.x = shakeIntensity * 0.5;
            magicBall.rotation.z = shakeIntensity * 0.3;
        } else {
            // Reset positions
            magicBall.position.x = 0;
            magicBall.rotation.x = 0;
            magicBall.rotation.z = 0;
            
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

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Start animation
animate();