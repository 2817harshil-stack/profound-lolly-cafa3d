import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Loader2, Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface JewelryViewer3DProps {
  className?: string;
  isInteractive?: boolean;
}

export default function JewelryViewer3D({ className = "", isInteractive = true }: JewelryViewer3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    let width = container.clientWidth || 400;
    let height = container.clientHeight || 400;

    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let renderer: THREE.WebGLRenderer;
    let animationFrameId: number;
    let resizeObserver: ResizeObserver;

    let goldMaterial: THREE.MeshPhysicalMaterial;
    let diamondMaterial: THREE.MeshPhysicalMaterial;
    let torusGeom1: THREE.TorusGeometry;
    let torusGeom2: THREE.TorusGeometry;
    let diamondGeom: THREE.OctahedronGeometry;
    let particleGeometry: THREE.BufferGeometry;
    let particleMaterial: THREE.PointsMaterial;

    try {
      // SCENE
      scene = new THREE.Scene();

      // CAMERA
      camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.z = 8;

      // RENDERER - This can throw a WebGL unsupported exception on mobile Safari / older iOS
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      container.appendChild(renderer.domElement);
    } catch (err) {
      console.warn("WebGL Renderer creation failed, falling back to vector 2D representation:", err);
      setWebglSupported(false);
      setLoading(false);
      return;
    }

    try {
      // JEWELRY GEOMETRY: Elegant Interlocking Dual Ring (Double Halo Band)
      const ringGroup = new THREE.Group();
      scene.add(ringGroup);

      // Core interlocking loops
      goldMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xdfb689, // Champagne Gold
        metalness: 0.95,
        roughness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        reflectivity: 1.0,
        ior: 2.5, // High refraction sparkle
      });

      // Ring 1: Main vertical twist
      torusGeom1 = new THREE.TorusGeometry(1.6, 0.18, 48, 100);
      const ring1 = new THREE.Mesh(torusGeom1, goldMaterial);
      ring1.rotation.y = Math.PI / 4;
      ringGroup.add(ring1);

      // Ring 2: Interlocking offset twist
      torusGeom2 = new THREE.TorusGeometry(1.4, 0.12, 48, 100);
      const ring2 = new THREE.Mesh(torusGeom2, goldMaterial);
      ring2.rotation.x = Math.PI / 2.5;
      ring2.rotation.y = -Math.PI / 6;
      ring2.position.set(0.1, 0.05, 0);
      ringGroup.add(ring2);

      // Main diamond setting at the intersection
      diamondMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.1,
        roughness: 0.05,
        transmission: 0.9, // Transparent diamond
        thickness: 1.2,
        ior: 2.4, // Real diamond index of refraction
        side: THREE.DoubleSide
      });

      diamondGeom = new THREE.OctahedronGeometry(0.48, 1);
      const diamond = new THREE.Mesh(diamondGeom, diamondMaterial);
      diamond.position.set(0, 1.6, 0);
      ringGroup.add(diamond);

      // Add some tiny pavé diamond coordinates along the main ring
      for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2;
        const x = Math.cos(angle) * 1.6;
        const y = Math.sin(angle) * 1.6;
        
        const smallDiamond = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.06, 0),
          diamondMaterial
        );
        smallDiamond.position.set(x, y, 0);
        ring1.add(smallDiamond);
      }

      // SPARKLE PARTICLES ORBITING (Faint points of light matching sparkle concept)
      const particleCount = 45;
      particleGeometry = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);
      const scaleFactors = new Float32Array(particleCount);

      for (let i = 0; i < particleCount; i++) {
        // Orbiting shell coordinates
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        const r = 2.0 + Math.random() * 1.2; // radius between 2.0 and 3.2

        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);

        scaleFactors[i] = Math.random();
      }

      particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

      // Custom Star-like sparkling material
      particleMaterial = new THREE.PointsMaterial({
        color: 0xfef08a, // light amber sparkle
        size: 0.07,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
      });

      const starParticles = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(starParticles);

      // LIGHTING
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
      scene.add(ambientLight);

      // Rose Champagne Spotlight
      const mainSpotlight = new THREE.SpotLight(0xffecd2, 12, 20, Math.PI / 4, 0.5, 1);
      mainSpotlight.position.set(2, 5, 5);
      scene.add(mainSpotlight);

      // Rose gold specular light
      const roseGoldLight = new THREE.PointLight(0xffd1bc, 8, 10);
      roseGoldLight.position.set(-4, -2, 3);
      scene.add(roseGoldLight);

      // Blue-White radiant glow backing light
      const glowLight = new THREE.PointLight(0xfffbeb, 4, 15);
      glowLight.position.set(0, 0, -5);
      scene.add(glowLight);

      // ROTATION & INTERACTION STATE
      let targetRotationX = 0.15;
      let targetRotationY = -0.3;
      let currentRotationX = 0.15;
      let currentRotationY = -0.3;

      // RESIZE OBSERVER (As per guidelines)
      resizeObserver = new ResizeObserver((entries) => {
        if (!entries || entries.length === 0) return;
        const entry = entries[0];
        const { width: newWidth, height: newHeight } = entry.contentRect;
        
        width = newWidth || 300;
        height = newHeight || 300;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
      });

      resizeObserver.observe(container);

      // ANIMATION LOOP
      let clock = new THREE.Clock();

      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);

        const elapsedTime = clock.getElapsedTime();

        // Smooth interpolation for rotation
        currentRotationX += (targetRotationX - currentRotationX) * 0.1;
        currentRotationY += (targetRotationY - currentRotationY) * 0.1;

        ringGroup.rotation.x = currentRotationX;
        ringGroup.rotation.y = currentRotationY;

        // Sparkle or dynamic shimmering micro-movement
        diamond.rotation.y += 0.015;
        
        // Infinite slow self-rotation
        targetRotationY += 0.003;
        targetRotationX = 0.15 + Math.sin(elapsedTime * 0.4) * 0.1;

        // Render sparkles rotating oppositely for cosmic depth
        starParticles.rotation.y = -elapsedTime * 0.05;
        starParticles.rotation.z = elapsedTime * 0.02;

        // Shimmer intensity variation
        particleMaterial.opacity = 0.5 + Math.sin(elapsedTime * 3) * 0.3;

        renderer.render(scene, camera);
      };

      setLoading(false);
      setWebglSupported(true);
      animate();
    } catch (runtimeErr) {
      console.warn("Error running Three.js loop, using elegant static vector representation:", runtimeErr);
      setWebglSupported(false);
      setLoading(false);
    }

    // CLEANUP
    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }

      try {
        if (renderer) renderer.dispose();
        if (goldMaterial) goldMaterial.dispose();
        if (diamondMaterial) diamondMaterial.dispose();
        if (torusGeom1) torusGeom1.dispose();
        if (torusGeom2) torusGeom2.dispose();
        if (diamondGeom) diamondGeom.dispose();
        if (particleGeometry) particleGeometry.dispose();
        if (particleMaterial) particleMaterial.dispose();

        // Clear DOM canvas
        if (renderer && renderer.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      } catch (cleanUpErr) {
        console.warn("Cleanup error (safe to ignore):", cleanUpErr);
      }
    };
  }, [isInteractive]);

  return (
    <div
      ref={containerRef}
      className={`relative cursor-default w-full h-full select-none flex items-center justify-center ${className}`}
      id="canvas-3d-jewelry"
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-transparent z-10">
          <Loader2 className="w-6.5 h-6.5 animate-spin text-[#dfb689]" />
        </div>
      )}

      {/* Elegant Vector CSS / SVG jewelry illustration fallback if WebGL is unavailable (e.g. Battery Saver or Older iOS) */}
      {!webglSupported && (
        <div className="absolute inset-0 flex items-center justify-center p-8 overflow-hidden">
          <div className="relative w-72 h-72 flex items-center justify-center">
            {/* Ambient gold glow */}
            <div className="absolute w-60 h-60 rounded-full bg-gradient-to-tr from-[#dfb689]/10 to-amber-200/5 blur-2xl animate-pulse" />

            {/* SVG of interlocking rings */}
            <svg viewBox="0 0 200 200" className="w-full h-full relative drop-shadow-2xl overflow-visible">
              <defs>
                <linearGradient id="goldGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f5e3d0" />
                  <stop offset="35%" stopColor="#dfb689" />
                  <stop offset="70%" stopColor="#c5a059" />
                  <stop offset="100%" stopColor="#eacf9f" />
                </linearGradient>
                <linearGradient id="goldGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#dfb689" />
                  <stop offset="50%" stopColor="#c5a059" />
                  <stop offset="100%" stopColor="#f5e3d0" />
                </linearGradient>
                <radialGradient id="diamondShine" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                  <stop offset="30%" stopColor="#e0f2fe" stopOpacity="0.9" />
                  <stop offset="70%" stopColor="#bae6fd" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Interlocking Outer Ring */}
              <motion.g
                animate={{
                  rotate: [0, 360],
                  scale: [1, 1.02, 1],
                }}
                transition={{
                  rotate: { duration: 24, repeat: Infinity, ease: "linear" },
                  scale: { duration: 6, repeat: Infinity, ease: "easeInOut" }
                }}
                style={{ transformOrigin: "100px 100px" }}
              >
                <ellipse
                  cx="100"
                  cy="100"
                  rx="68"
                  ry="52"
                  fill="none"
                  stroke="url(#goldGrad1)"
                  strokeWidth="6"
                  transform="rotate(-25 100 100)"
                />
              </motion.g>

              {/* Interlocking Inner Ring */}
              <motion.g
                animate={{
                  rotate: [360, 0],
                  scale: [1, 0.98, 1],
                }}
                transition={{
                  rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                  scale: { duration: 5, repeat: Infinity, ease: "easeInOut" }
                }}
                style={{ transformOrigin: "100px 100px" }}
              >
                <ellipse
                  cx="100"
                  cy="100"
                  rx="58"
                  ry="42"
                  fill="none"
                  stroke="url(#goldGrad2)"
                  strokeWidth="4"
                  transform="rotate(40 100 100)"
                />
              </motion.g>

              {/* Solitaire Diamond mount centerpiece */}
              <motion.g
                animate={{
                  y: [-3, 3, -3],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                style={{ transformOrigin: "100px 100px" }}
              >
                {/* Glowing light flare under diamond */}
                <circle cx="100" cy="46" r="22" fill="url(#diamondShine)" className="mix-blend-screen pointer-events-none" />

                {/* Sparkling vector diamond shape */}
                <polygon
                  points="100,32 114,46 100,60 86,46"
                  fill="#ffffff"
                  stroke="#dfb689"
                  strokeWidth="1.5"
                  className="drop-shadow-sm"
                />
                
                {/* Facets layout lines */}
                <line x1="100" y1="32" x2="100" y2="60" stroke="#f0f9ff" strokeWidth="0.75" />
                <line x1="86" y1="46" x2="114" y2="46" stroke="#f0f9ff" strokeWidth="0.75" />
                
                <polygon points="100,32 105,46 100,46" fill="#e0f2fe" opacity="0.6" />
                <polygon points="100,60 95,46 100,46" fill="#bae6fd" opacity="0.6" />
                <polygon points="86,46 100,46 100,40" fill="#f0f9ff" opacity="0.5" />
                <polygon points="114,46 100,46 100,52" fill="#e0f2fe" opacity="0.7" />

                {/* Tiny accent gold crown claws */}
                <circle cx="100" cy="30" r="1.5" fill="#c5a059" />
                <circle cx="100" cy="62" r="1.5" fill="#c5a059" />
                <circle cx="84" cy="46" r="1.5" fill="#c5a059" />
                <circle cx="116" cy="46" r="1.5" fill="#c5a059" />
              </motion.g>
            </svg>

            {/* Sparkles Floating around the ring */}
            <div className="absolute inset-0 pointer-events-none">
              <motion.div
                animate={{
                  opacity: [0.2, 1, 0.2],
                  scale: [0.7, 1.2, 0.7],
                  y: [-10, -25, -10],
                  x: [0, 8, 0]
                }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-1/4 left-1/4 text-amber-200"
              >
                <Sparkles className="w-5.5 h-5.5 fill-current" />
              </motion.div>
              <motion.div
                animate={{
                  opacity: [0.1, 0.9, 0.1],
                  scale: [1, 0.6, 1],
                  y: [10, -10, 10],
                  x: [0, -12, 0]
                }}
                transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute bottom-1/3 right-1/4 text-[#dfb689]"
              >
                <Sparkles className="w-4 h-4 fill-current" />
              </motion.div>
              <motion.div
                animate={{
                  opacity: [0.3, 0.8, 0.3],
                  scale: [0.6, 1.1, 0.6],
                  y: [0, 15, 0],
                  x: [0, 15, 0]
                }}
                transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 1.8 }}
                className="absolute top-1/3 right-1/3 text-white"
              >
                <Sparkles className="w-4.5 h-4.5 fill-current" />
              </motion.div>
            </div>

            <div className="absolute bottom-2 text-center">
              <span className="text-[9px] font-mono tracking-[0.25em] uppercase opacity-40">
                Atelier Signature Twist
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
