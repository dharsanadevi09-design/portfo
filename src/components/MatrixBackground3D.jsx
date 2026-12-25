import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const PAGE_CAMERA_OFFSETS = {
  home: [0, 4.6, 13.5],
  about: [3.2, 4.2, 13.0],
  projects: [-3.8, 5.2, 12.6],
  experience: [2.4, 3.8, 13.8],
  skills: [-2.2, 6.0, 12.2],
  contact: [0.6, 4.4, 12.8],
};

export default function MatrixBackground3D({ activePage = 'home' }) {
  const containerRef = useRef(null);
  const pageRef = useRef(activePage);

  useEffect(() => {
    pageRef.current = activePage;
  }, [activePage]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x1c1d20, 0.042);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 80);
    camera.position.set(0, 4.6, 13.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x1c1d20, 1);
    container.appendChild(renderer.domElement);

    // Subtle undulating wireframe matrix floor in #F2F4F1 & #FFC928
    const planeGeo = new THREE.PlaneGeometry(28, 28, 28, 28);
    planeGeo.rotateX(-Math.PI / 2);
    const planeMat = new THREE.MeshBasicMaterial({
      color: 0xf2f4f1,
      wireframe: true,
      transparent: true,
      opacity: 0.055,
      depthWrite: false,
    });
    const matrixPlane = new THREE.Mesh(planeGeo, planeMat);
    matrixPlane.position.y = -2.2;
    scene.add(matrixPlane);

    // Glowing dot-matrix nodes matching the plane grid
    const count = 29 * 29;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const colGold = new THREE.Color('#FFC928');
    const colLight = new THREE.Color('#F2F4F1');
    const tmp = new THREE.Color();

    let idx = 0;
    for (let iz = 0; iz < 29; iz += 1) {
      for (let ix = 0; ix < 29; ix += 1) {
        const x = (ix / 28 - 0.5) * 26;
        const z = (iz / 28 - 0.5) * 26;
        positions[idx * 3] = x;
        positions[idx * 3 + 1] = -2.2;
        positions[idx * 3 + 2] = z;

        const goldMix = (ix + iz) % 7 === 0 ? 1 : Math.max(0, 1 - Math.hypot(x, z) / 14) * 0.45;
        tmp.copy(colLight).lerp(colGold, goldMix);
        colors[idx * 3] = tmp.r;
        colors[idx * 3 + 1] = tmp.g;
        colors[idx * 3 + 2] = tmp.b;
        idx += 1;
      }
    }

    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = 32;
    dotCanvas.height = 32;
    const ctx = dotCanvas.getContext('2d');
    const g = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.5, 'rgba(255,201,40,0.45)');
    g.addColorStop(1, 'rgba(255,201,40,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    const dotTex = new THREE.CanvasTexture(dotCanvas);

    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    ptsGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const ptsMat = new THREE.PointsMaterial({
      size: 0.22,
      map: dotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const matrixDots = new THREE.Points(ptsGeo, ptsMat);
    scene.add(matrixDots);

    // Subtle floating gold dust motes
    const dustCount = 140;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      const s = Math.sin(i * 19.3) * 43758.5453;
      const r1 = s - Math.floor(s);
      const r2 = (Math.sin(i * 71.7) * 43758.5453) % 1;
      const r3 = (Math.sin(i * 37.9) * 43758.5453) % 1;
      dustPos[i * 3] = (r1 - 0.5) * 30;
      dustPos[i * 3 + 1] = Math.abs(r2) * 9 - 1.5;
      dustPos[i * 3 + 2] = (Math.abs(r3) - 0.5) * 24;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.08,
      color: 0xffc928,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const targetCam = new THREE.Vector3();
    const lookTarget = new THREE.Vector3(0, -0.5, 0);
    let animId = 0;
    let time = 0;
    let last = performance.now();

    const animate = (now) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      const pAttr = planeGeo.getAttribute('position');
      const dAttr = ptsGeo.getAttribute('position');

      for (let i = 0; i < pAttr.count; i += 1) {
        const x = pAttr.getX(i);
        const z = pAttr.getZ(i);
        const y = Math.sin(x * 0.34 + time * 0.7) * Math.cos(z * 0.32 + time * 0.55) * 0.85;
        pAttr.setY(i, y);
      }
      pAttr.needsUpdate = true;

      for (let i = 0; i < dAttr.count; i += 1) {
        const x = dAttr.getX(i);
        const z = dAttr.getZ(i);
        const y = Math.sin(x * 0.34 + time * 0.7) * Math.cos(z * 0.32 + time * 0.55) * 0.85 - 2.2;
        dAttr.setY(i, y);
      }
      dAttr.needsUpdate = true;

      dust.rotation.y += dt * 0.015;

      const preset = PAGE_CAMERA_OFFSETS[pageRef.current] || PAGE_CAMERA_OFFSETS.home;
      targetCam.set(preset[0], preset[1], preset[2]);
      camera.position.lerp(targetCam, 0.035);
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      dotTex.dispose();
      planeGeo.dispose();
      planeMat.dispose();
      ptsGeo.dispose();
      ptsMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <>
      <div className="matrix-bg-canvas" ref={containerRef} aria-hidden="true" />
      <div className="matrix-bg-vignette" aria-hidden="true" />
    </>
  );
}
