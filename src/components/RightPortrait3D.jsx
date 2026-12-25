import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Frameless Right-Side 3D Animated Character Stage.
 * Renders the Pixar-style 3D character (or uploaded photo) seamlessly blended into
 * the #1C1D20 dark background with NO boxy border, surrounded by live Three.js #FFC928
 * orbital rings, floating matrix sparks, soft gold rim halo, continuous breathing idle
 * motion, and smooth cursor-tracking 3D parallax across EVERY page.
 */
export default function RightPortrait3D({ brand }) {
  const webglRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [look, setLook] = useState({ rx: 0, ry: 0, tx: 0, ty: 0 });

  // Track mouse smoothly anywhere on the window so the 3D character subtly looks toward you
  useEffect(() => {
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
      setLook({
        rx: -ny * 8.5,
        ry: nx * 13,
        tx: nx * 9,
        ty: ny * 6,
      });
    };
    const onLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
      setLook({ rx: 0, ry: 0, tx: 0, ty: 0 });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // Real-time Three.js 3D orbital halo & floating matrix particles behind & around the character
  useEffect(() => {
    const container = webglRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0.1, 7.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Primary slanted gold orbital halo (#FFC928)
    const ring1Geo = new THREE.TorusGeometry(2.65, 0.022, 12, 120);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0xffc928,
      transparent: true,
      opacity: 0.56,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = 1.25;
    ring1.rotation.y = 0.25;
    group.add(ring1);

    // Secondary crisp off-white orbital ring (#F2F4F1)
    const ring2Geo = new THREE.TorusGeometry(2.28, 0.014, 10, 100);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xf2f4f1,
      transparent: true,
      opacity: 0.28,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -1.05;
    ring2.rotation.y = 0.65;
    group.add(ring2);

    // Subtle geodesic wireframe aura behind the character's head
    const icoGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const icoMat = new THREE.MeshBasicMaterial({
      color: 0xffc928,
      wireframe: true,
      transparent: true,
      opacity: 0.09,
    });
    const ico = new THREE.Mesh(icoGeo, icoMat);
    ico.position.y = 0.35;
    group.add(ico);

    // Orbiting gold & off-white geometric matrix nodes
    const nodeGeo = new THREE.OctahedronGeometry(0.1, 0);
    const matGold = new THREE.MeshBasicMaterial({ color: 0xffc928 });
    const matLight = new THREE.MeshBasicMaterial({ color: 0xf2f4f1 });
    const orbiters = Array.from({ length: 8 }, (_, i) => {
      const m = new THREE.Mesh(nodeGeo, i % 2 === 0 ? matGold : matLight);
      group.add(m);
      return m;
    });

    // Soft glowing floating gold sparks rising behind the bust
    const sparkCount = 46;
    const sparkPos = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i += 1) {
      const s = Math.sin(i * 12.9898) * 43758.5453;
      const r1 = s - Math.floor(s);
      const r2 = Math.abs(Math.sin(i * 45.123) * 43758.5453) % 1;
      const r3 = Math.abs(Math.sin(i * 91.771) * 43758.5453) % 1;
      sparkPos[i * 3] = (r1 - 0.5) * 5.6;
      sparkPos[i * 3 + 1] = (r2 - 0.5) * 6.4;
      sparkPos[i * 3 + 2] = (r3 - 0.5) * 2.2 - 0.5;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      size: 0.08,
      color: 0xffc928,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const sparks = new THREE.Points(sparkGeo, sparkMat);
    group.add(sparks);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let time = 0;
    let last = performance.now();

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      // Subtle group parallax following mouse pointer
      group.rotation.y += (pointerRef.current.x * 0.25 - group.rotation.y) * 0.06;
      group.rotation.x += (pointerRef.current.y * 0.14 - group.rotation.x) * 0.06;

      ring1.rotation.z += dt * 0.34;
      ring2.rotation.z -= dt * 0.26;
      ico.rotation.y += dt * 0.18;
      ico.rotation.x += dt * 0.1;

      orbiters.forEach((m, i) => {
        const a = time * (0.55 + (i % 3) * 0.14) + i * ((Math.PI * 2) / 8);
        const rx = 2.35 + (i % 2) * 0.42;
        const ry = 1.95 + (i % 3) * 0.22;
        m.position.set(Math.cos(a) * rx, Math.sin(a * 1.15) * ry, Math.sin(a) * 1.45);
        m.rotation.x += dt * 1.4;
        m.rotation.y += dt * 1.9;
      });

      const sAttr = sparkGeo.getAttribute('position');
      for (let i = 0; i < sparkCount; i += 1) {
        let y = sAttr.getY(i) + dt * (0.28 + (i % 4) * 0.09);
        if (y > 3.4) y = -3.4;
        sAttr.setY(i, y);
      }
      sAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      icoGeo.dispose();
      icoMat.dispose();
      nodeGeo.dispose();
      matGold.dispose();
      matLight.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <aside className="portrait-rail-column" aria-label={`${brand.name} 3D animated character`}>
      <div className="character-3d-stage">
        {/* Soft studio gold backlight halo (#FFC928) melting into #1C1D20 */}
        <div className="character-gold-halo" aria-hidden="true" />

        {/* Live Three.js 3D orbital rings & floating sparks */}
        <div className="character-webgl-aura" ref={webglRef} aria-hidden="true" />

        {/* Frameless 3D-animated character bust with breathing float & mouse-look tilt */}
        <div className="character-float-shell">
          <div
            className="character-tilt-plane"
            style={{
              transform: `perspective(1000px) rotateX(${look.rx}deg) rotateY(${look.ry}deg) translate3d(${look.tx}px, ${look.ty}px, 0)`,
            }}
          >
            <img
              src={brand.heroPhoto || '/assets/my-3d-avatar.jpg'}
              alt={`${brand.name || 'Portfolio'} 3D animated avatar`}
              className="character-3d-img"
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
