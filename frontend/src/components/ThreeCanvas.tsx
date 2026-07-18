import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Create Scene & Camera
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0f172a, 0.015);

    const camera = new THREE.PerspectiveCamera(60, width / height, 1, 1000);
    camera.position.z = 250;

    // 2. Create WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 3. Create Particle Nodes & Interconnections
    const particleCount = 100;
    const maxDistance = 75;
    
    const positions = new Float32Array(particleCount * 3);
    const velocities: { x: number; y: number; z: number }[] = [];

    // Randomly seed positions and velocities
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 350;     // x
      positions[i * 3 + 1] = (Math.random() - 0.5) * 350; // y
      positions[i * 3 + 2] = (Math.random() - 0.5) * 350; // z

      velocities.push({
        x: (Math.random() - 0.5) * 0.4,
        y: (Math.random() - 0.5) * 0.4,
        z: (Math.random() - 0.5) * 0.4
      });
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Material for the neural node points
    const pointMaterial = new THREE.PointsMaterial({
      color: 0x6366f1, // Indigo
      size: 4,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
    });

    const particles = new THREE.Points(geometry, pointMaterial);
    scene.add(particles);

    // Line connections logic
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x818cf8, // Indigo light
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending
    });

    let linePositions = new Float32Array(particleCount * particleCount * 6);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    // 4. Mouse Interactive Coordinates
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (event: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouseX = ((event.clientX - rect.left) / width) * 2 - 1;
      mouseY = -((event.clientY - rect.top) / height) * 2 + 1;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Handle Resize
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // 5. Animation Loop
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      // Smooth mouse easing
      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;

      // Rotate camera based on mouse movement
      camera.position.x += (targetX * 80 - camera.position.x) * 0.05;
      camera.position.y += (targetY * 80 - camera.position.y) * 0.05;
      camera.lookAt(scene.position);

      const positionsAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
      const posArray = positionsAttr.array as Float32Array;

      // Update node positions with kinetic floating
      for (let i = 0; i < particleCount; i++) {
        // Apply velocity
        posArray[i * 3] += velocities[i].x;
        posArray[i * 3 + 1] += velocities[i].y;
        posArray[i * 3 + 2] += velocities[i].z;

        // Bounce nodes off invisible virtual limits
        if (Math.abs(posArray[i * 3]) > 175) velocities[i].x *= -1;
        if (Math.abs(posArray[i * 3 + 1]) > 175) velocities[i].y *= -1;
        if (Math.abs(posArray[i * 3 + 2]) > 175) velocities[i].z *= -1;
      }
      positionsAttr.needsUpdate = true;

      // Dynamic calculation of lines connecting close nodes
      let lineIdx = 0;
      for (let i = 0; i < particleCount; i++) {
        const x1 = posArray[i * 3];
        const y1 = posArray[i * 3 + 1];
        const z1 = posArray[i * 3 + 2];

        for (let j = i + 1; j < particleCount; j++) {
          const x2 = posArray[j * 3];
          const y2 = posArray[j * 3 + 1];
          const z2 = posArray[j * 3 + 2];

          const dist = Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2 + (z1 - z2) ** 2);

          if (dist < maxDistance) {
            linePositions[lineIdx++] = x1;
            linePositions[lineIdx++] = y1;
            linePositions[lineIdx++] = z1;
            linePositions[lineIdx++] = x2;
            linePositions[lineIdx++] = y2;
            linePositions[lineIdx++] = z2;
          }
        }
      }

      lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions.slice(0, lineIdx), 3));
      lineGeometry.getAttribute('position').needsUpdate = true;

      // Rotate group gently
      particles.rotation.y += 0.001;
      lines.rotation.y += 0.001;

      renderer.render(scene, camera);
    };

    animate();

    // Clean up
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0 w-full h-full pointer-events-none -z-10 overflow-hidden"
      style={{ opacity: 0.45 }}
    />
  );
}
