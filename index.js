const canvas = document.getElementById('animationCanvas');
const ctx = canvas.getContext('2d');

// 1. Initial State Setup
let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

const mouse = {
    x: width / 2,
    y: height / 2,
    active: false,
    targetX: width / 2,
    targetY: height / 2
};

// Configuration constants
const FOV = 400; // Field of view / focal length
const PARTICLE_COUNT = 1500;
const particles = [];

// 2. Track Mouse Movement smoothly
window.addEventListener('mousemove', (e) => {
    mouse.targetX = e.clientX;
    mouse.targetY = e.clientY;
    mouse.active = true;
});

// Reset mouse position smoothly if it leaves the window
window.addEventListener('mouseleave', () => {
    mouse.active = false;
});

// Handle screen resizing
window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
});

// 3. Initialize Particles in a structured 3D space
function initParticles() {
    particles.length = 0;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        // Distribute particles in a matrix grid layout using index math
        const row = Math.floor(i / 35);
        const col = i % 35;
        
        particles.push({
            // Local 3D coordinates centered at (0,0,0)
            x: (col - 17.5) * 25,
            y: (row - 22) * 15,
            z: 0,
            baseX: (col - 17.5) * 25,
            baseY: (row - 22) * 15,
            size: Math.random() * 1.5 + 0.5
        });
    }
}

// 4. Core Render Engine
function drawOptimizedScene(time) {
    // Clear with a faint alpha trail to create a slight motion blur/glow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.fillRect(0, 0, width, height);

    // Smoothly ease the mouse positions so the rotation isn't jagged
    mouse.x += (mouse.targetX - mouse.x) * 0.08;
    mouse.y += (mouse.targetY - mouse.y) * 0.08;

    // Convert mouse coordinates into rotation angles (radians)
    const angleY = ((mouse.x - width / 2) / width) * Math.PI * 0.8;
    const angleX = ((mouse.y - height / 2) / height) * Math.PI * 0.8;

    // Use blending modes to make overlapping green colors look like neon bioluminescence
    ctx.globalCompositeOperation = 'screen';

    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Create a fluid, evolving wave using time and base coordinates
        const wave1 = Math.sin(time * 0.002 + p.baseX * 0.005) * 60;
        const wave2 = Math.cos(time * 0.0015 + p.baseY * 0.008) * 40;
        
        // Update the 3D depth based on the mathematical waves
        let x3d = p.baseX;
        let y3d = p.baseY + wave1;
        let z3d = wave2 + 200; // Offset on Z axis to keep it in front of camera

        // 3D Rotation Math (Pitch and Yaw calculations)
        // Rotate around Y axis
        let currX = x3d * Math.cos(angleY) - z3d * Math.sin(angleY);
        let currZ = x3d * Math.sin(angleY) + z3d * Math.cos(angleY);
        
        // Rotate around X axis
        let currY = y3d * Math.cos(angleX) - currZ * Math.sin(angleX);
        currZ = y3d * Math.sin(angleX) + currZ * Math.cos(angleX);

        // Push the entire structure back slightly into space safely
        currZ += 300;

        // Skip rendering if particle gets behind the camera clip plane
        if (currZ <= 0) continue;

        // 3D to 2D Perspective Projection conversion
        const screenX = (currX * FOV) / currZ + width / 2;
        const screenY = (currY * FOV) / currZ + height / 2;
        const renderSize = (p.size * FOV) / currZ;

        // Color grading depending on depth (closer points are brighter green, far are dark teal)
        const depthAlpha = Math.max(0, Math.min(1, 1 - (currZ - 200) / 600));
        
        ctx.beginPath();
        ctx.arc(screenX, screenY, renderSize, 0, Math.PI * 2);
        
        // Split color: Center peak is vivid green, outlying edges shift towards matrix teal
        if (i % 3 === 0) {
            ctx.fillStyle = `rgba(0, 255, 150, ${depthAlpha * 0.8})`;
        } else {
            ctx.fillStyle = `rgba(0, 200, 70, ${depthAlpha * 0.6})`;
        }
        
        ctx.fill();
    }

    // Reset back to source-over for standard rendering
    ctx.globalCompositeOperation = 'source-over';
}

// 5. The Loop Handler matching your template exactly
function animate(time) {
    drawOptimizedScene(time);
    requestAnimationFrame(animate);
}

// Fire it all up
initParticles();
requestAnimationFrame(animate);