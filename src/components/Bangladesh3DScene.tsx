import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { DISTRICT_ICT_HUBS } from '../data/seedData';

interface Bangladesh3DSceneProps {
  selectedId: string;
  onSelectHub: (id: string) => void;
  bn: boolean;
  dark: boolean;
}

type CameraPreset = 'overview' | 'map' | 'orbit' | 'devices';

const _vec3 = new THREE.Vector3();
const _targetVec = new THREE.Vector3();
const _camPosVec = new THREE.Vector3();
const _dummy = new THREE.Object3D();

// Convert 0..100 SVG map coords to centered 3D XZ coordinates on the Bangladesh terrain
function mapCoordToXZ(x: number, y: number): [number, number] {
  const worldX = (x - 50) * 0.052;
  const worldZ = (y - 50) * 0.052;
  return [worldX, worldZ];
}

// Procedural texture helpers (100% zero-404 CanvasTexture with SRGBColorSpace)
function createFlagTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  // Bottle green field (#006A4E)
  ctx.fillStyle = '#006A4E';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle fabric weave shading
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < canvas.height; y += 4) {
    ctx.fillRect(0, y, canvas.width, 1);
  }

  // Crimson red disc slightly shifted toward hoist (9/20 of width)
  ctx.beginPath();
  ctx.arc(canvas.width * 0.45, canvas.height * 0.5, canvas.height * 0.32, 0, Math.PI * 2);
  ctx.fillStyle = '#F42A41';
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createGlobeTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Deep ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  oceanGrad.addColorStop(0, '#0B2447');
  oceanGrad.addColorStop(0.5, '#103460');
  oceanGrad.addColorStop(1, '#081C38');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Graticule grid lines
  ctx.strokeStyle = 'rgba(110, 231, 183, 0.16)';
  ctx.lineWidth = 1.2;
  for (let i = 1; i < 12; i++) {
    const x = (canvas.width / 12) * i;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let j = 1; j < 6; j++) {
    const y = (canvas.height / 6) * j;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Stylized continents (Americas, Eurasia, Africa, Australia, South Asia)
  const landmasses: Array<Array<[number, number]>> = [
    // North America
    [[140, 110], [240, 95], [290, 150], [260, 215], [200, 230], [160, 185]],
    // South America
    [[255, 250], [315, 270], [335, 345], [295, 430], [265, 385], [245, 300]],
    // Africa
    [[480, 205], [565, 200], [600, 275], [570, 375], [520, 395], [490, 310], [465, 250]],
    // Europe
    [[475, 110], [565, 95], [600, 145], [560, 185], [485, 175]],
    // Asia
    [[585, 95], [760, 85], [860, 140], [835, 230], [745, 260], [660, 240], [595, 180]],
    // Australia
    [[780, 330], [875, 325], [895, 390], [820, 415], [770, 375]],
  ];

  ctx.fillStyle = '#148F6B';
  ctx.strokeStyle = '#6EE7B7';
  ctx.lineWidth = 2;
  for (const poly of landmasses) {
    ctx.beginPath();
    poly.forEach(([px, py], idx) => {
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Highlight Bangladesh location in South Asia (~90E, 23.7N)
  const bdX = canvas.width * 0.75;
  const bdY = canvas.height * 0.37;
  ctx.beginPath();
  ctx.arc(bdX, bdY, 14, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(244, 197, 66, 0.35)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(bdX, bdY, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#F4C542';
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createScreenTexture(variant: 'pc' | 'laptop', maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#091829';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Top bar
  ctx.fillStyle = '#006A4E';
  ctx.fillRect(0, 0, canvas.width, 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(variant === 'pc' ? 'ICT DIVISION · NATIONAL NETWORK' : 'DIGITAL GATEWAY · PORTAL', 18, 24);

  // Status accent bar
  ctx.fillStyle = '#F4C542';
  ctx.fillRect(canvas.width - 78, 12, 60, 12);

  // Grid widgets
  ctx.fillStyle = '#112A45';
  ctx.fillRect(18, 52, 230, 118);
  ctx.fillRect(264, 52, 230, 118);
  ctx.fillRect(18, 186, 476, 116);

  // Waveform / Signal graph on left panel
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 28; x <= 236; x += 14) {
    const y = 115 + Math.sin(x * 0.08 + (variant === 'pc' ? 0 : 1.4)) * 28;
    if (x === 28) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Bars on right panel
  const heights = [45, 72, 60, 88, 76, 95];
  heights.forEach((h, i) => {
    ctx.fillStyle = i % 2 === 0 ? '#006A4E' : '#38BDF8';
    ctx.fillRect(284 + i * 32, 158 - h, 20, h);
  });

  // Network topology nodes in bottom panel
  const nodes = [
    [70, 244],
    [165, 222],
    [256, 250],
    [355, 224],
    [445, 246],
  ];
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  nodes.forEach(([nx, ny], i) => {
    if (i === 0) ctx.moveTo(nx, ny);
    else ctx.lineTo(nx, ny);
  });
  ctx.stroke();
  nodes.forEach(([nx, ny], i) => {
    ctx.beginPath();
    ctx.arc(nx, ny, 7, 0, Math.PI * 2);
    ctx.fillStyle = i === 2 ? '#D62828' : '#34D399';
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createSolarTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0F2E5A';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#60A5FA';
  ctx.lineWidth = 2;
  for (let x = 0; x <= canvas.width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createGroundGridTexture(dark: boolean, maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = dark ? '#081322' : '#EAF3EE';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Radial glow center
  const rad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
  rad.addColorStop(0, dark ? 'rgba(0,106,78,0.28)' : 'rgba(0,106,78,0.12)');
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle circuit grid
  ctx.strokeStyle = dark ? 'rgba(110,231,183,0.11)' : 'rgba(0,106,78,0.12)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function buildBangladeshShape(): THREE.Shape {
  const pts: Array<[number, number]> = [
    [28, 9], [39, 11], [43, 21], [55, 25], [70, 28], [86, 31],
    [83, 42], [74, 47], [73, 57], [83, 68], [88, 88], [82, 92],
    [76, 77], [68, 69], [60, 79], [49, 82], [37, 80], [28, 76],
    [27, 61], [20, 49], [17, 36], [24, 25], [23, 14],
  ];
  const shape = new THREE.Shape();
  pts.forEach(([x, y], idx) => {
    const [wx, wz] = mapCoordToXZ(x, y);
    // Shape sits in XY, later rotated -PI/2 around X -> Y becomes -Z
    if (idx === 0) shape.moveTo(wx, -wz);
    else shape.lineTo(wx, -wz);
  });
  shape.closePath();
  return shape;
}

export function Bangladesh3DScene({ selectedId, onSelectHub, bn, dark }: Bangladesh3DSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const selectedIdRef = useRef(selectedId);
  const onSelectRef = useRef(onSelectHub);
  selectedIdRef.current = selectedId;
  onSelectRef.current = onSelectHub;

  const [isPlaying, setIsPlaying] = useState(true);
  const isPlayingRef = useRef(true);
  isPlayingRef.current = isPlaying;

  const [preset, setPreset] = useState<CameraPreset>('overview');
  const presetTriggerRef = useRef<{ preset: CameraPreset; active: boolean }>({
    preset: 'overview',
    active: false,
  });

  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const zoomDeltaRef = useRef<number>(0);

  const hubMarkersRef = useRef<
    Record<
      string,
      {
        pillar: THREE.Mesh;
        beacon: THREE.Mesh;
        halo: THREE.Mesh;
        baseColor: number;
        pos: THREE.Vector3;
      }
    >
  >({});

  const handlePresetClick = (next: CameraPreset) => {
    setPreset(next);
    presetTriggerRef.current = { preset: next, active: true };
  };

  // Update hub marker colors only when selectedId changes (instead of every animation frame)
  useEffect(() => {
    const markers = hubMarkersRef.current;
    DISTRICT_ICT_HUBS.forEach((hub) => {
      const m = markers[hub.id];
      if (!m) return;
      const isSel = hub.id === selectedId;
      const bMat = m.beacon.material as THREE.MeshStandardMaterial;
      const pMat = m.pillar.material as THREE.MeshStandardMaterial;
      bMat.color.setHex(isSel ? 0xd62828 : m.baseColor);
      bMat.emissive.setHex(isSel ? 0xd62828 : m.baseColor);
      bMat.emissiveIntensity = isSel ? 1.15 : 0.55;
      pMat.color.setHex(isSel ? 0xd62828 : m.baseColor);
      m.beacon.scale.setScalar(isSel ? 1.38 : 1.0);
      m.halo.visible = isSel;
    });
  }, [selectedId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsPlaying(false);
      isPlayingRef.current = false;
    }

    // 1. Software-WebGL probe
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const isCompactViewport = window.innerWidth < 768;
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 380;

    // 2. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const bgHex = dark ? 0x071220 : 0xe9f3ee;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.042);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(0.2, 5.1, 7.3);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl && !isCompactViewport,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : isCompactViewport ? 1 : Math.min(window.devicePixelRatio, 1.5)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl && !isCompactViewport;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // 3. Lightweight Balanced Lighting Rig (avoids expensive PMREM RoomEnvironment shader stall on mount)
    const ambientLight = new THREE.AmbientLight(0xdbeafe, dark ? 0.55 : 0.72);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xcbe8f8, dark ? 0x0a1c28 : 0x8eb8a3, 0.9);
    hemiLight.position.set(0, 12, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.9);
    keyLight.position.set(5.5, 9.5, 6.0);
    if (!isSoftwareGl && !isCompactViewport) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 25;
      const d = 6.2;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x5eead4, 1.0);
    rimLight.position.set(-6, 5, -5.5);
    scene.add(rimLight);

    // 4. OrbitControls (enableZoom = false prevents scroll-wheel hijacking when scrolling the webpage)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enableZoom = false;
    controls.minDistance = 3.8;
    controls.maxDistance = 13.5;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.minPolarAngle = 0.25;
    controls.target.set(0, 0.65, 0);
    controls.addEventListener('start', () => {
      presetTriggerRef.current.active = false;
    });

    const maxAniso = isCompactViewport ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // 6. Ground Stage & Pedestal Plinth
    const groundTex = track(createGroundGridTexture(dark, maxAniso));
    const groundGeo = track(new THREE.CircleGeometry(14, 64));
    const groundMat = track(
      new THREE.MeshStandardMaterial({
        map: groundTex,
        roughness: 0.85,
        metalness: 0.08,
      })
    );
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.32;
    ground.receiveShadow = true;
    scene.add(ground);

    // Circular digital base plinth under Bangladesh Map
    const plinthGeo = track(new THREE.CylinderGeometry(2.75, 2.95, 0.22, 64));
    const plinthMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x102a43,
        roughness: 0.35,
        metalness: 0.65,
      })
    );
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.set(0, -0.21, 0);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    scene.add(plinth);

    const plinthRingGeo = track(new THREE.TorusGeometry(2.78, 0.024, 12, 72));
    const plinthRingMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x006a4e,
        emissiveIntensity: 0.9,
        roughness: 0.25,
        metalness: 0.7,
      })
    );
    const plinthRing = new THREE.Mesh(plinthRingGeo, plinthRingMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = -0.095;
    scene.add(plinthRing);

    // 7. 3D Extruded Bangladesh Map + River Lines + 8 Division Pillars
    const mapGroup = new THREE.Group();
    const bdShape = buildBangladeshShape();
    const bdGeo = track(
      new THREE.ExtrudeGeometry(bdShape, {
        depth: 0.2,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.035,
        bevelSegments: 3,
      })
    );
    bdGeo.rotateX(-Math.PI / 2);
    const bdMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x006a4e,
        roughness: 0.42,
        metalness: 0.22,
      })
    );
    const bdMesh = new THREE.Mesh(bdGeo, bdMat);
    bdMesh.position.y = -0.09;
    bdMesh.castShadow = true;
    bdMesh.receiveShadow = true;
    mapGroup.add(bdMesh);

    // Map border rim outline
    const bdEdges = track(new THREE.EdgesGeometry(bdGeo, 24));
    const bdEdgeMat = track(new THREE.LineBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.75 }));
    mapGroup.add(new THREE.LineSegments(bdEdges, bdEdgeMat));

    // Stylized rivers (Jamuna-Meghna & Padma)
    const riverMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.45,
        roughness: 0.2,
        metalness: 0.1,
      })
    );
    const river1Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(...(() => { const [x, z] = mapCoordToXZ(37, 16); return [x, 0.145, z] as const; })()),
      new THREE.Vector3(...(() => { const [x, z] = mapCoordToXZ(45, 42); return [x, 0.145, z] as const; })()),
      new THREE.Vector3(...(() => { const [x, z] = mapCoordToXZ(59, 74); return [x, 0.145, z] as const; })()),
    ]);
    const river1Geo = track(new THREE.TubeGeometry(river1Curve, 28, 0.022, 8, false));
    mapGroup.add(new THREE.Mesh(river1Geo, riverMat));

    // Interactive Hub Pins (8 Divisions)
    const clickablePins: THREE.Object3D[] = [];
    const hubMarkers: Record<
      string,
      {
        pillar: THREE.Mesh;
        beacon: THREE.Mesh;
        halo: THREE.Mesh;
        baseColor: number;
        pos: THREE.Vector3;
      }
    > = {};

    const pinGeo = track(new THREE.CylinderGeometry(0.04, 0.055, 0.22, 16));
    const beaconGeo = track(new THREE.OctahedronGeometry(0.08, 1));
    const haloGeo = track(new THREE.RingGeometry(0.11, 0.16, 24));
    const hitGeo = track(new THREE.CylinderGeometry(0.24, 0.24, 0.6, 12));
    const hitMat = track(new THREE.MeshBasicMaterial({ visible: false }));

    DISTRICT_ICT_HUBS.forEach((hub) => {
      const [hx, hz] = mapCoordToXZ(hub.x, hub.y);
      const baseColor = hub.isVerifiedPark ? 0x10b981 : 0x38bdf8;
      const pillarMat = track(
        new THREE.MeshStandardMaterial({
          color: baseColor,
          roughness: 0.3,
          metalness: 0.6,
        })
      );
      const pillar = new THREE.Mesh(pinGeo, pillarMat);
      pillar.position.set(hx, 0.23, hz);
      pillar.castShadow = true;
      mapGroup.add(pillar);

      const beaconMat = track(
        new THREE.MeshStandardMaterial({
          color: baseColor,
          emissive: baseColor,
          emissiveIntensity: 0.65,
          roughness: 0.2,
          metalness: 0.5,
        })
      );
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.set(hx, 0.42, hz);
      mapGroup.add(beacon);

      const haloMat = track(
        new THREE.MeshBasicMaterial({
          color: 0xd62828,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        })
      );
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = -Math.PI / 2;
      halo.position.set(hx, 0.155, hz);
      halo.visible = false;
      mapGroup.add(halo);

      // Raycast hit proxy
      const hitProxy = new THREE.Mesh(hitGeo, hitMat);
      hitProxy.position.set(hx, 0.35, hz);
      hitProxy.userData.hubId = hub.id;
      hitProxy.layers.set(1);
      mapGroup.add(hitProxy);
      clickablePins.push(hitProxy);

      hubMarkers[hub.id] = {
        pillar,
        beacon,
        halo,
        baseColor,
        pos: new THREE.Vector3(hx, 0.42, hz),
      };
    });
    hubMarkersRef.current = hubMarkers;
    // Apply initial selection highlight immediately
    DISTRICT_ICT_HUBS.forEach((hub) => {
      const m = hubMarkers[hub.id];
      if (!m) return;
      const isSel = hub.id === selectedIdRef.current;
      const bMat = m.beacon.material as THREE.MeshStandardMaterial;
      const pMat = m.pillar.material as THREE.MeshStandardMaterial;
      bMat.color.setHex(isSel ? 0xd62828 : m.baseColor);
      bMat.emissive.setHex(isSel ? 0xd62828 : m.baseColor);
      bMat.emissiveIntensity = isSel ? 1.15 : 0.55;
      pMat.color.setHex(isSel ? 0xd62828 : m.baseColor);
      m.beacon.scale.setScalar(isSel ? 1.38 : 1.0);
      m.halo.visible = isSel;
    });
    scene.add(mapGroup);

    // 8. 3D Waving Bangladesh Flag on Flagpole (Composite 5-part Group)
    const flagGroup = new THREE.Group();
    flagGroup.position.set(-2.35, -0.32, -1.15);

    const flagBaseGeo = track(new THREE.CylinderGeometry(0.18, 0.24, 0.14, 20));
    const steelMat = track(new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.28, metalness: 0.72 }));
    const goldMat = track(new THREE.MeshStandardMaterial({ color: 0xf4c542, roughness: 0.26, metalness: 0.75 }));
    const poleBase = new THREE.Mesh(flagBaseGeo, steelMat);
    poleBase.position.y = 0.07;
    poleBase.castShadow = true;
    flagGroup.add(poleBase);

    const poleGeo = track(new THREE.CylinderGeometry(0.032, 0.042, 2.75, 12));
    const pole = new THREE.Mesh(poleGeo, steelMat);
    pole.position.y = 1.45;
    pole.castShadow = true;
    flagGroup.add(pole);

    const finialGeo = track(new THREE.SphereGeometry(0.075, 12, 12));
    const finial = new THREE.Mesh(finialGeo, goldMat);
    finial.position.y = 2.86;
    flagGroup.add(finial);

    const flagTex = track(createFlagTexture(maxAniso));
    const flagClothGeo = track(new THREE.PlaneGeometry(1.38, 0.84, 14, 6));
    // Shift geometry so hoist edge sits flush at x = 0 on the pole
    flagClothGeo.translate(0.69, 0, 0);
    const flagBaseZ = new Float32Array(flagClothGeo.attributes.position.count);
    const flagPosAttr = flagClothGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < flagPosAttr.count; i++) {
      flagBaseZ[i] = flagPosAttr.getX(i);
    }
    const flagMat = track(
      new THREE.MeshStandardMaterial({
        map: flagTex,
        side: THREE.DoubleSide,
        roughness: 0.68,
        metalness: 0.05,
      })
    );
    const flagCloth = new THREE.Mesh(flagClothGeo, flagMat);
    flagCloth.position.set(0.03, 2.38, 0);
    flagCloth.rotation.y = 0.25;
    flagCloth.castShadow = true;
    flagGroup.add(flagCloth);
    scene.add(flagGroup);

    // 9. 3D Globe ("gullible" -> Globe, Composite 4-part Group)
    const globeGroup = new THREE.Group();
    globeGroup.position.set(2.55, 2.05, -1.55);

    const globeTex = track(createGlobeTexture(maxAniso));
    const globeGeo = track(new THREE.SphereGeometry(0.66, 40, 32));
    const globeMat = track(
      new THREE.MeshStandardMaterial({
        map: globeTex,
        roughness: 0.48,
        metalness: 0.16,
      })
    );
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    globeMesh.castShadow = true;
    globeGroup.add(globeMesh);

    const globeAtmoGeo = track(new THREE.SphereGeometry(0.71, 32, 24));
    const globeAtmoMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.16,
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    globeGroup.add(new THREE.Mesh(globeAtmoGeo, globeAtmoMat));

    const globeRingGeo = track(new THREE.TorusGeometry(0.88, 0.016, 12, 64));
    const globeRingMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf4c542,
        emissive: 0xb45309,
        emissiveIntensity: 0.4,
        roughness: 0.25,
        metalness: 0.85,
      })
    );
    const globeRing = new THREE.Mesh(globeRingGeo, globeRingMat);
    globeRing.rotation.x = Math.PI * 0.36;
    globeRing.rotation.y = 0.25;
    globeGroup.add(globeRing);
    scene.add(globeGroup);

    // 10. 3D Orbiting Satellite (Composite 7-part Group)
    const satGroup = new THREE.Group();
    const satBusGeo = track(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 8));
    const satBus = new THREE.Mesh(satBusGeo, goldMat);
    satBus.rotation.z = Math.PI / 2;
    satBus.castShadow = true;
    satGroup.add(satBus);

    const satCoreCapGeo = track(new THREE.CylinderGeometry(0.11, 0.11, 0.38, 12));
    const satCoreCap = new THREE.Mesh(satCoreCapGeo, steelMat);
    satCoreCap.rotation.z = Math.PI / 2;
    satGroup.add(satCoreCap);

    // Parabolic high-gain dish antenna (LatheGeometry)
    const dishPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.08, 0.02),
      new THREE.Vector2(0.16, 0.07),
      new THREE.Vector2(0.2, 0.12),
    ];
    const dishGeo = track(new THREE.LatheGeometry(dishPts, 20));
    const dishMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.28, metalness: 0.72, side: THREE.DoubleSide }));
    const dish = new THREE.Mesh(dishGeo, dishMat);
    dish.position.set(0, -0.22, 0);
    dish.rotation.x = Math.PI;
    satGroup.add(dish);

    const feedHornGeo = track(new THREE.CylinderGeometry(0.012, 0.022, 0.14, 10));
    const feedHorn = new THREE.Mesh(feedHornGeo, goldMat);
    feedHorn.position.set(0, -0.24, 0);
    satGroup.add(feedHorn);

    // Dual Solar Wing Arrays
    const solarTex = track(createSolarTexture(maxAniso));
    const solarMat = track(
      new THREE.MeshStandardMaterial({
        map: solarTex,
        roughness: 0.2,
        metalness: 0.75,
      })
    );
    const wingGeo = track(new THREE.BoxGeometry(0.12, 0.018, 0.86));
    const wingStrutGeo = track(new THREE.CylinderGeometry(0.015, 0.015, 1.9, 8));
    const wingStrut = new THREE.Mesh(wingStrutGeo, steelMat);
    wingStrut.rotation.x = Math.PI / 2;
    satGroup.add(wingStrut);

    const leftWing = new THREE.Mesh(wingGeo, solarMat);
    leftWing.position.set(0, 0, -0.62);
    leftWing.rotation.y = 0.2;
    satGroup.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, solarMat);
    rightWing.position.set(0, 0, 0.62);
    rightWing.rotation.y = 0.2;
    satGroup.add(rightWing);

    // Subtle satellite beacon LED
    const satLedGeo = track(new THREE.SphereGeometry(0.035, 10, 10));
    const satLedMat = track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.5 }));
    const satLed = new THREE.Mesh(satLedGeo, satLedMat);
    satLed.position.set(0.18, 0.12, 0);
    satGroup.add(satLed);

    satGroup.position.set(0, 3.05, 0);
    scene.add(satGroup);

    // Satellite orbital ring guide
    const satOrbitRingGeo = track(new THREE.TorusGeometry(2.8, 0.009, 8, 96));
    const satOrbitRingMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22 }));
    const satOrbitRing = new THREE.Mesh(satOrbitRingGeo, satOrbitRingMat);
    satOrbitRing.rotation.x = Math.PI / 2 - 0.18;
    satOrbitRing.rotation.y = 0.15;
    satOrbitRing.position.set(0, 2.75, -0.45);
    scene.add(satOrbitRing);

    // Dynamic Satellite-to-Dhaka Link Beam
    const satBeamGeo = track(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 3.0, 0),
      hubMarkers['dhaka']?.pos.clone() || new THREE.Vector3(0, 0.4, 0),
    ]));
    const satBeamMat = track(new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 }));
    const satBeam = new THREE.Line(satBeamGeo, satBeamMat);
    scene.add(satBeam);

    // 11. 3D Desktop PC Workstation (Composite 7-part Group)
    const pcGroup = new THREE.Group();
    pcGroup.position.set(-2.55, -0.32, 1.5);
    pcGroup.rotation.y = 0.58;

    const deskPadMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.05 }));
    const pcBodyMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.55 }));
    const pcAccentMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.4 }));
    const pcScreenTex = track(createScreenTexture('pc', maxAniso));
    const pcScreenMat = track(
      new THREE.MeshStandardMaterial({
        map: pcScreenTex,
        emissiveMap: pcScreenTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.48,
        roughness: 0.15,
        metalness: 0.1,
      })
    );

    // Desk mat
    const padGeo = track(new THREE.BoxGeometry(1.45, 0.04, 0.88));
    const pad = new THREE.Mesh(padGeo, deskPadMat);
    pad.position.y = 0.02;
    pad.receiveShadow = true;
    pcGroup.add(pad);

    // Monitor stand base & neck
    const standBaseGeo = track(new THREE.BoxGeometry(0.4, 0.04, 0.24));
    const standBase = new THREE.Mesh(standBaseGeo, steelMat);
    standBase.position.set(-0.18, 0.06, -0.2);
    standBase.castShadow = true;
    pcGroup.add(standBase);

    const standNeckGeo = track(new THREE.BoxGeometry(0.08, 0.34, 0.06));
    const standNeck = new THREE.Mesh(standNeckGeo, steelMat);
    standNeck.position.set(-0.18, 0.24, -0.24);
    pcGroup.add(standNeck);

    // Monitor housing & screen
    const monFrameGeo = track(new THREE.BoxGeometry(1.06, 0.64, 0.05));
    const monFrame = new THREE.Mesh(monFrameGeo, pcBodyMat);
    monFrame.position.set(-0.18, 0.56, -0.2);
    monFrame.castShadow = true;
    pcGroup.add(monFrame);

    const monDisplayGeo = track(new THREE.PlaneGeometry(0.98, 0.56));
    const monDisplay = new THREE.Mesh(monDisplayGeo, pcScreenMat);
    monDisplay.position.set(-0.18, 0.56, -0.172);
    pcGroup.add(monDisplay);

    // PC Tower
    const towerGeo = track(new THREE.BoxGeometry(0.32, 0.72, 0.56));
    const tower = new THREE.Mesh(towerGeo, pcBodyMat);
    tower.position.set(0.55, 0.4, -0.08);
    tower.castShadow = true;
    pcGroup.add(tower);

    const towerFanGlowGeo = track(new THREE.TorusGeometry(0.085, 0.015, 8, 24));
    const towerFanGlow = new THREE.Mesh(towerFanGlowGeo, plinthRingMat);
    towerFanGlow.position.set(0.55, 0.52, 0.205);
    pcGroup.add(towerFanGlow);

    // Keyboard & mouse
    const kbGeo = track(new THREE.BoxGeometry(0.62, 0.025, 0.22));
    const kb = new THREE.Mesh(kbGeo, pcAccentMat);
    kb.position.set(-0.22, 0.055, 0.16);
    pcGroup.add(kb);

    const mouseGeo = track(new THREE.CapsuleGeometry(0.035, 0.05, 4, 8));
    const mouse = new THREE.Mesh(mouseGeo, pcAccentMat);
    mouse.rotation.x = Math.PI / 2;
    mouse.position.set(0.22, 0.06, 0.16);
    pcGroup.add(mouse);
    scene.add(pcGroup);

    // 12. 3D Laptop (Composite 5-part Group)
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(2.5, -0.32, 1.48);
    laptopGroup.rotation.y = -0.62;

    const lapAluMat = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.85 }));
    const lapPadGeo = track(new THREE.BoxGeometry(1.12, 0.04, 0.84));
    const lapPad = new THREE.Mesh(lapPadGeo, deskPadMat);
    lapPad.position.y = 0.02;
    lapPad.receiveShadow = true;
    laptopGroup.add(lapPad);

    const lapBaseGeo = track(new THREE.BoxGeometry(0.92, 0.045, 0.64));
    const lapBase = new THREE.Mesh(lapBaseGeo, lapAluMat);
    lapBase.position.y = 0.062;
    lapBase.castShadow = true;
    laptopGroup.add(lapBase);

    const lapKeysGeo = track(new THREE.BoxGeometry(0.76, 0.01, 0.28));
    const lapKeys = new THREE.Mesh(lapKeysGeo, pcAccentMat);
    lapKeys.position.set(0, 0.088, -0.08);
    laptopGroup.add(lapKeys);

    const lapTrackpadGeo = track(new THREE.BoxGeometry(0.26, 0.008, 0.16));
    const lapTrackpad = new THREE.Mesh(lapTrackpadGeo, pcBodyMat);
    lapTrackpad.position.set(0, 0.088, 0.19);
    laptopGroup.add(lapTrackpad);

    // Hinged Lid
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.082, -0.31);
    lidPivot.rotation.x = -0.32;

    const lidBackGeo = track(new THREE.BoxGeometry(0.92, 0.6, 0.03));
    const lidBack = new THREE.Mesh(lidBackGeo, lapAluMat);
    lidBack.position.set(0, 0.3, 0);
    lidBack.castShadow = true;
    lidPivot.add(lidBack);

    const lapScreenTex = track(createScreenTexture('laptop', maxAniso));
    const lapScreenMat = track(
      new THREE.MeshStandardMaterial({
        map: lapScreenTex,
        emissiveMap: lapScreenTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.52,
        roughness: 0.15,
        metalness: 0.1,
      })
    );
    const lapScreenGeo = track(new THREE.PlaneGeometry(0.84, 0.52));
    const lapScreen = new THREE.Mesh(lapScreenGeo, lapScreenMat);
    lapScreen.position.set(0, 0.3, 0.018);
    lidPivot.add(lapScreen);

    laptopGroup.add(lidPivot);
    scene.add(laptopGroup);

    // 13. 3D Network Arcs & Instanced Animated Data Packets
    const dhakaPos = hubMarkers['dhaka']?.pos || new THREE.Vector3(0, 0.42, 0);
    const networkCurves: THREE.CatmullRomCurve3[] = [];
    const fiberMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.6,
        transparent: true,
        opacity: 0.72,
      })
    );

    const addNetworkArc = (from: THREE.Vector3, to: THREE.Vector3, arcHeight: number) => {
      const mid = from.clone().add(to).multiplyScalar(0.5);
      mid.y += arcHeight;
      const curve = new THREE.CatmullRomCurve3([from.clone(), mid, to.clone()]);
      networkCurves.push(curve);
      const tubeGeo = track(new THREE.TubeGeometry(curve, 24, 0.012, 6, false));
      scene.add(new THREE.Mesh(tubeGeo, fiberMat));
    };

    // Connect Dhaka to all 7 divisions
    DISTRICT_ICT_HUBS.filter((h) => h.id !== 'dhaka').forEach((hub) => {
      const target = hubMarkers[hub.id].pos;
      addNetworkArc(dhakaPos, target, 0.45);
    });
    // Connect PC, Laptop, and Globe to Dhaka/Chattogram
    addNetworkArc(new THREE.Vector3(-2.1, 0.35, 1.3), dhakaPos, 0.85);
    addNetworkArc(new THREE.Vector3(2.1, 0.32, 1.3), dhakaPos, 0.85);
    addNetworkArc(new THREE.Vector3(2.15, 1.6, -1.3), dhakaPos, 0.75);

    // Instanced data packets along curves (zero GC inside tick)
    const packetsPerCurve = 2;
    const totalPackets = networkCurves.length * packetsPerCurve;
    const packetGeo = track(new THREE.SphereGeometry(0.042, 10, 10));
    const packetMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf4c542,
        emissive: 0xf4c542,
        emissiveIntensity: 1.4,
        roughness: 0.15,
        metalness: 0.2,
      })
    );
    const packetInstances = new THREE.InstancedMesh(packetGeo, packetMat, totalPackets);
    packetInstances.frustumCulled = false;
    scene.add(packetInstances);

    // 14. Raycaster for clicking division markers in 3D
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    let pointerDownXY = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownXY = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownXY.x;
      const dy = e.clientY - pointerDownXY.y;
      if (dx * dx + dy * dy > 36) return; // drag, not click
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickablePins, false);
      if (hits.length > 0) {
        const hubId = hits[0].object.userData.hubId as string | undefined;
        if (hubId) onSelectRef.current(hubId);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // ResizeObserver for responsive container sizing
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Pre-warm shaders once on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 15. Visibility-aware Animation Loop (pauses completely when off-screen or tab hidden)
    const clock = new THREE.Clock();
    let simTime = 0;
    let frameId = 0;
    let disposed = false;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let frameCounter = 0;
    let lastDrawMs = 0;
    const minFrameIntervalMs = isCompactViewport ? 32 : 16; // ~30fps on mobile, ~60fps on desktop

    const presetTargets: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
      overview: { pos: [0.2, 5.1, 7.3], target: [0, 0.65, 0] },
      map: { pos: [0, 5.6, 3.6], target: [0, 0.2, 0] },
      orbit: { pos: [3.2, 4.4, 5.2], target: [0.5, 1.5, -0.5] },
      devices: { pos: [0, 2.4, 5.8], target: [0, 0.35, 0.9] },
    };

    function scheduleNext() {
      if (disposed || !isVisible || !isTabVisible) {
        frameId = 0;
        return;
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    function resumeLoop() {
      if (disposed || !isVisible || !isTabVisible || frameId !== 0) return;
      clock.getDelta();
      scheduleNext();
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextVis = Boolean(entry?.isIntersecting);
        if (nextVis !== isVisible) {
          isVisible = nextVis;
          if (isVisible) resumeLoop();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) resumeLoop();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 90);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed || !isVisible || !isTabVisible) {
          gl.deleteSync(sync);
          frameId = 0;
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 90);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function tick(now = performance.now()) {
      if (disposed || !isVisible || !isTabVisible) {
        frameId = 0;
        return;
      }

      if (!isSoftwareGl && now - lastDrawMs < minFrameIntervalMs) {
        frameId = requestAnimationFrame(tick);
        return;
      }
      lastDrawMs = now;

      const delta = Math.min(clock.getDelta(), 0.1);
      if (isPlayingRef.current) {
        simTime += delta;
      }
      frameCounter++;

      // Handle dock zoom button delta
      if (zoomDeltaRef.current !== 0) {
        _vec3.copy(camera.position).sub(controls.target);
        const currentDist = _vec3.length();
        const nextDist = THREE.MathUtils.clamp(currentDist + zoomDeltaRef.current, controls.minDistance, controls.maxDistance);
        _vec3.setLength(nextDist);
        camera.position.copy(controls.target).add(_vec3);
        zoomDeltaRef.current = 0;
      }

      // Smooth camera preset interpolation
      if (presetTriggerRef.current.active) {
        const p = presetTargets[presetTriggerRef.current.preset];
        _camPosVec.set(...p.pos);
        _targetVec.set(...p.target);
        const alpha = 1 - Math.exp(-5 * delta);
        camera.position.lerp(_camPosVec, alpha);
        controls.target.lerp(_targetVec, alpha);
        if (camera.position.distanceTo(_camPosVec) < 0.04) {
          presetTriggerRef.current.active = false;
        }
      }

      // 1. Waving Bangladesh Flag cloth vertices (normals recomputed every 3rd frame to save CPU)
      if (isPlayingRef.current || frameCounter === 1) {
        for (let i = 0; i < flagPosAttr.count; i++) {
          const x = flagBaseZ[i];
          const y = flagPosAttr.getY(i);
          const amp = (x / 1.38) * 0.11;
          const wave = Math.sin(x * 4.5 - simTime * 4.2 + y * 1.4) * amp;
          flagPosAttr.setZ(i, wave);
        }
        flagPosAttr.needsUpdate = true;
        if (frameCounter % 3 === 0) {
          flagClothGeo.computeVertexNormals();
        }
      }

      // 2. Globe spin & orbital ring tilt
      globeMesh.rotation.y = simTime * 0.28;
      globeRing.rotation.z = simTime * 0.45;

      // 3. Satellite elliptical orbit & beam tracking Dhaka
      const satAngle = simTime * 0.42;
      const satX = Math.cos(satAngle) * 2.8;
      const satZ = Math.sin(satAngle) * 2.3 - 0.45;
      const satY = 2.95 + Math.sin(satAngle) * 0.35;
      satGroup.position.set(satX, satY, satZ);
      satGroup.lookAt(dhakaPos);

      const beamPos = satBeamGeo.attributes.position as THREE.BufferAttribute;
      beamPos.setXYZ(0, satX, satY - 0.2, satZ);
      beamPos.setXYZ(1, dhakaPos.x, dhakaPos.y, dhakaPos.z);
      beamPos.needsUpdate = true;

      // 4. Division Hub Beacon gentle bobbing & selected halo pulse
      const activeId = selectedIdRef.current;
      for (let i = 0; i < DISTRICT_ICT_HUBS.length; i++) {
        const hub = DISTRICT_ICT_HUBS[i];
        const m = hubMarkers[hub.id];
        m.beacon.rotation.y = simTime * 1.3 + i;
        m.beacon.position.y = 0.42 + Math.sin(simTime * 2.4 + i) * 0.025;
        if (hub.id === activeId) {
          const haloScale = 1 + 0.35 * (0.5 + 0.5 * Math.sin(simTime * 3.5));
          m.halo.scale.setScalar(haloScale);
        }
      }

      // 5. Animated Data Packets flowing along 3D network curves
      let idx = 0;
      for (let c = 0; c < networkCurves.length; c++) {
        const curve = networkCurves[c];
        for (let p = 0; p < packetsPerCurve; p++) {
          const t = (simTime * 0.36 + c * 0.13 + p * 0.5) % 1;
          curve.getPointAt(t, _vec3);
          _dummy.position.copy(_vec3);
          const s = 0.75 + 0.35 * Math.sin(t * Math.PI);
          _dummy.scale.setScalar(s);
          _dummy.updateMatrix();
          packetInstances.setMatrixAt(idx++, _dummy.matrix);
        }
      }
      packetInstances.instanceMatrix.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);

      scheduleNext();
    }

    renderer.render(scene, camera);
    scheduleNext();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      disposables.forEach((d) => {
        try {
          d.dispose();
        } catch {
          // ignore
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [dark]);

  return (
    <div className="relative w-full h-[320px] sm:h-[430px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#e9f3ee] dark:bg-[#071220]">
      {/* Dedicated WebGL Container */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label={
          bn
            ? 'বাংলাদেশ মানচিত্র, পতাকা, গ্লোব, স্যাটেলাইট, পিসি, ল্যাপটপ ও নেটওয়ার্ক ৩ডি অ্যানিমেশন'
            : 'Interactive 3D Bangladesh Map, Flag, Globe, Satellite, PC, Laptop and Network Scene'
        }
      />

      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/90 text-white text-xs p-4 text-center">
          {bn ? '৩ডি গ্রাফিক্স রিলোড হচ্ছে...' : 'Restoring 3D graphics context...'}
        </div>
      )}

      {/* Minimal Top-Left Scene Legend */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 max-w-[85%] rounded-lg bg-[#102A43]/85 text-white px-3 py-1.5 text-[11px] font-medium border border-white/10">
        {bn
          ? 'ড্র্যাগ করে ঘোরান · হাব পিনে ক্লিক করুন'
          : 'Drag to orbit · Click a hub pin'}
      </div>

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion, no backdrop-filter) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center max-w-[94%]">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="mb-1 inline-flex items-center gap-1 rounded-t-lg bg-[#102A43]/90 text-white px-2.5 py-0.5 text-[10px] font-medium border border-b-0 border-white/15 hover:bg-[#102A43]"
        >
          {dockCollapsed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          <span>{dockCollapsed ? (bn ? 'নিয়ন্ত্রণ' : 'Controls') : bn ? 'লুকান' : 'Hide'}</span>
        </button>

        {!dockCollapsed && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl bg-[#102A43]/92 text-white p-1.5 border border-white/15 shadow-lg">
            {(
              [
                { id: 'overview', bn: 'পূর্ণ দৃশ্য', en: 'Overview' },
                { id: 'map', bn: 'মানচিত্র', en: 'Map' },
                { id: 'orbit', bn: 'গ্লোব ও স্যাটেলাইট', en: 'Orbit' },
                { id: 'devices', bn: 'পিসি ও ল্যাপটপ', en: 'Devices' },
              ] as const
            ).map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => handlePresetClick(cam.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                  preset === cam.id
                    ? 'bg-[#006A4E] text-white'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {bn ? cam.bn : cam.en}
              </button>
            ))}

            <div className="h-4 w-px bg-white/20 mx-0.5" />

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white/10 hover:bg-white/20 whitespace-nowrap"
              title={isPlaying ? (bn ? 'বিরতি' : 'Pause') : bn ? 'চালু' : 'Play'}
            >
              {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{isPlaying ? (bn ? 'বিরতি' : 'Pause') : bn ? 'চালু' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                presetTriggerRef.current.active = false;
                zoomDeltaRef.current = -1.1;
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-slate-200 hover:bg-white/10"
              title={bn ? 'জুম ইন' : 'Zoom In'}
              aria-label={bn ? 'জুম ইন' : 'Zoom In'}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                presetTriggerRef.current.active = false;
                zoomDeltaRef.current = 1.1;
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-slate-200 hover:bg-white/10"
              title={bn ? 'জুম আউট' : 'Zoom Out'}
              aria-label={bn ? 'জুম আউট' : 'Zoom Out'}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => handlePresetClick('overview')}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-slate-200 hover:bg-white/10"
              title={bn ? 'রিসেট ক্যামেরা' : 'Reset View'}
              aria-label={bn ? 'রিসেট ক্যামেরা' : 'Reset View'}
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
