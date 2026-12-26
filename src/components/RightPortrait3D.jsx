import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Full-Body Standing 3D Animated Avatar Stage.
 * Renders the head-to-toe standing 3D character on the RIGHT side of every desktop page,
 * planted directly above a live Three.js rotating #FFC928 3D matrix floor ring with
 * soft upward sparks, seamless matte #1C1D20 edge blending (zero rectangular card!),
 * grounded breathing idle motion anchored at the feet, and smooth cursor-tracking parallax.
 */
export default function RightPortrait3D({ brand }) {
  const webglRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [parallax, setParallax] = useState({ ry: 0, rx: 0, tx: 0 });

  useEffect(() => {
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
      setParallax({
        ry: nx * 7.5,
        rx: -ny * 2.5,
        tx: nx * 7,
      });
    };
    const onLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
      setParallax({ ry: 0, rx: 0, tx: 0 });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // Three.js 3D glowing floor platform directly under her shoes + rising ambient gold sparks
  useEffect(() => {
    const container = webglRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 680;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 1.45, 7.4);
    camera.lookAt(0, -0.35, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Exact projected floor center = bottom: 20.9% (front edge 6.95%, back edge 30.5%)
    const floorGroup = new THREE.Group();
    floorGroup.position.y = -2.2;
    scene.add(floorGroup);

    // Subtle translucent gold glowing platform disc beneath her shoes
    const discGeo = new THREE.CircleGeometry(1.52, 96);
    discGeo.rotateX(-Math.PI / 2);
    const discMat = new THREE.MeshBasicMaterial({
      color: 0xffc928,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    floorGroup.add(disc);

    // Outer solid gold floor halo ring right around her shoes
    const outerRingGeo = new THREE.RingGeometry(1.48, 1.56, 96);
    outerRingGeo.rotateX(-Math.PI / 2);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0xffc928,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    floorGroup.add(outerRing);

    // Inner dashed/wireframe coordinate ring
    const innerRingGeo = new THREE.RingGeometry(1.02, 1.06, 48);
    innerRingGeo.rotateX(-Math.PI / 2);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0xf2f4f1,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.36,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    floorGroup.add(innerRing);

    // Subtle rotating tilted arc ticks around platform
    const tickGeo = new THREE.BoxGeometry(0.18, 0.015, 0.04);
    const tickMatGold = new THREE.MeshBasicMaterial({ color: 0xffc928, transparent: true, opacity: 0.78 });
    const tickMatLight = new THREE.MeshBasicMaterial({ color: 0xf2f4f1, transparent: true, opacity: 0.4 });
    const ticksGroup = new THREE.Group();
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2;
      const m = new THREE.Mesh(tickGeo, i % 2 === 0 ? tickMatGold : tickMatLight);
      m.position.set(Math.cos(a) * 1.78, 0.01, Math.sin(a) * 1.78);
      m.rotation.y = -a;
      ticksGroup.add(m);
    }
    floorGroup.add(ticksGroup);

    // Very subtle spinning ambient 3D gold aura ring high behind shoulders
    const shoulderHaloGeo = new THREE.TorusGeometry(1.85, 0.014, 8, 96);
    const shoulderHaloMat = new THREE.MeshBasicMaterial({
      color: 0xffc928,
      transparent: true,
      opacity: 0.22,
    });
    const shoulderHalo = new THREE.Mesh(shoulderHaloGeo, shoulderHaloMat);
    shoulderHalo.position.set(0, 0.9, -1.6);
    shoulderHalo.rotation.x = 0.2;
    shoulderHalo.rotation.y = -0.3;
    scene.add(shoulderHalo);

    // Gentle floating gold motes rising around the standing figure
    const sparkCount = 42;
    const sparkPos = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i += 1) {
      const r1 = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const r2 = Math.abs(Math.sin(i * 45.123) * 43758.5453) % 1;
      const r3 = Math.abs(Math.sin(i * 91.771) * 43758.5453) % 1;
      sparkPos[i * 3] = (Math.abs(r1) - 0.5) * 4.2;
      sparkPos[i * 3 + 1] = r2 * 5.2 - 2.3;
      sparkPos[i * 3 + 2] = (r3 - 0.5) * 2.2 - 0.6;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      size: 0.065,
      color: 0xffc928,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    const sparks = new THREE.Points(sparkGeo, sparkMat);
    scene.add(sparks);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 680;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let last = performance.now();

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      ticksGroup.rotation.y += dt * 0.25;
      floorGroup.rotation.y += (pointerRef.current.x * 0.16 - floorGroup.rotation.y) * 0.05;
      shoulderHalo.rotation.z += dt * 0.16;
      shoulderHalo.rotation.y += (pointerRef.current.x * 0.25 - 0.3 - shoulderHalo.rotation.y) * 0.05;

      const sAttr = sparkGeo.getAttribute('position');
      for (let i = 0; i < sparkCount; i += 1) {
        let y = sAttr.getY(i) + dt * (0.22 + (i % 4) * 0.07);
        if (y > 2.9) y = -2.3;
        sAttr.setY(i, y);
      }
      sAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      outerRingGeo.dispose();
      outerRingMat.dispose();
      discGeo.dispose();
      discMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      tickGeo.dispose();
      tickMatGold.dispose();
      tickMatLight.dispose();
      shoulderHaloGeo.dispose();
      shoulderHaloMat.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <aside className="portrait-rail-column" aria-label={`${brand.name || 'Portfolio'} full-body 3D avatar`}>
      <div className="standing-3d-stage">
        {/* Soft studio gold backlight glowing behind her shoulders */}
        <div className="standing-gold-glow" aria-hidden="true" />

        {/* Soft grounded shadow disk right beneath her sneakers */}
        <div className="standing-floor-shadow" aria-hidden="true" />

        {/* Live Three.js 3D floor platform ring + subtle shoulder halo + gold sparks */}
        <div className="standing-webgl-layer" ref={webglRef} aria-hidden="true" />

        {/* Full-body standing 3D character — grounded at feet with subtle breathing & look parallax */}
        <div className="standing-figure-shell">
          <div
            className="standing-figure-parallax"
            style={{
              transform: `perspective(1200px) rotateY(${parallax.ry}deg) rotateX(${parallax.rx}deg) translate3d(${parallax.tx}px, 0, 0)`,
            }}
          >
            <img
              src={brand.heroPhoto || '/assets/my-3d-avatar-full.png'}
              alt={`${brand.name || 'Portfolio'} standing 3D avatar`}
              className="standing-figure-img"
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
