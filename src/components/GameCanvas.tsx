import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Play, RotateCcw, Home, Award, Heart, ShieldAlert, Sparkles, HelpCircle, Gamepad2, Ghost, Pause } from 'lucide-react';
import { GameSettings, GameStats } from '../types';
import { playClick, playJump, playCollect, playHit, playDash } from '../utils/audio';

const dialogs = [
  {
    speaker: 'ผู้ใหญ่วิชัย',
    text: 'โอ้โฮ! ข้าไม่เชื่อสายตาตัวเองเลย! เจ้าปราบพญาอสูรผีตาโขนลงได้แล้วรึนี่!',
    side: 'right',
    avatarUrl: 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/npc1_pdraha.png',
    bgSize: '400% 200%',
    bgPos: '0% 0%'
  },
  {
    speaker: 'ผู้กล้าผีตาโขน',
    text: 'มันเกือบจะสายเกินไปแล้วครับผู้ใหญ่ ลูกไฟของมันรุนแรงมาก แต่พลังของหน้ากากนำทางผมมา',
    side: 'left',
    avatarUrl: 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439981/player_mask_fmn9yv.png',
    bgSize: '400% 400%',
    bgPos: '0% 0%'
  },
  {
    speaker: 'ผู้ใหญ่วิชัย',
    text: 'สุดยอดจริงๆ! ตำนานเล่าว่าผู้มีจิตวิญญาณอันบริสุทธิ์เท่านั้นที่จะเต้นรำสะกดอสูรตนนี้ได้',
    side: 'right',
    avatarUrl: 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/npc1_pdraha.png',
    bgSize: '400% 200%',
    bgPos: '0% 0%'
  },
  {
    speaker: 'ผู้กล้าผีตาโขน',
    text: 'ผมเพียงแค่ต้องการปกป้องพี่น้องและสืบทอดประเพณีด่านซ้ายอันทรงคุณค่าครับ',
    side: 'left',
    avatarUrl: 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439981/player_mask_fmn9yv.png',
    bgSize: '400% 400%',
    bgPos: '0% 0%'
  },
  {
    speaker: 'ผู้ใหญ่วิชัย',
    text: 'ประเพณีผีตาโขนจะถูกสืบสานต่อไป และชื่อของเจ้าจะได้รับการสดุดีตราบนานเท่านาน!',
    side: 'right',
    avatarUrl: 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/npc1_pdraha.png',
    bgSize: '400% 200%',
    bgPos: '0% 0%'
  },
  {
    speaker: 'ผู้กล้าผีตาโขน',
    text: 'ขอบคุณครับผู้ใหญ่ ตอนนี้ประตูมิติชำระล้างเปิดแล้ว มิติป่าแห่งด่านซ้ายกลับมาร่มเย็นดังเดิม',
    side: 'left',
    avatarUrl: 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439981/player_mask_fmn9yv.png',
    bgSize: '400% 400%',
    bgPos: '0% 0%'
  },
  {
    speaker: 'ผู้ใหญ่วิชัย',
    text: 'ชาวบ้านทุกคนต่างซาบซึ้งใจยิ่งนัก! ชัยชนะครั้งนี้ยิ่งใหญ่อย่างแท้จริง!',
    side: 'right',
    avatarUrl: 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/npc1_pdraha.png',
    bgSize: '400% 200%',
    bgPos: '0% 0%'
  },
  {
    speaker: 'ผู้กล้าผีตาโขน',
    text: 'พวกเรามาร่วมใจดูแลป่าไม้และประเพณีนี้ให้คงอยู่ต่อไปชั่วลูกชั่วหลานเถอะครับ!',
    side: 'left',
    avatarUrl: 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439981/player_mask_fmn9yv.png',
    bgSize: '400% 400%',
    bgPos: '0% 0%'
  }
];

interface GameCanvasProps {
  settings: GameSettings;
  stats: GameStats;
  onUpdateStats: (stats: GameStats) => void;
  onExit: () => void;
}

export default function GameCanvas({ settings, stats, onUpdateStats, onExit }: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // React-controlled overlays & scoring
  const [gameState, setGameState] = useState<'READY' | 'PLAYING' | 'GAMEOVER' | 'ENDING'>('READY');
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(stats.highScore);
  const [lives, setLives] = useState(5); // Start with 5 lives as requested
  const [showGuide, setShowGuide] = useState(true);
  const [skillCooldown, setSkillCooldown] = useState(0); // in seconds
  const [isLoaded, setIsLoaded] = useState(false);
  const [bossHp, setBossHp] = useState<number | null>(null);
  const [bossMaxHp, setBossMaxHp] = useState<number>(15);
  const [defeatedEnemies, setDefeatedEnemies] = useState(0);
  const [endingDialogIndex, setEndingDialogIndex] = useState<number>(0);

  // Shared state references for high frequency 3D game loop
  const stateRef = useRef({
    gameState: 'READY' as 'READY' | 'PLAYING' | 'GAMEOVER' | 'ENDING',
    isPaused: false,
    score: 0,
    lives: 5,
    skillCooldown: 0,
    defeatedCount: 0,
    spawnEnemyTimer: 0,
    spawnEnemyInterval: 1.5,
    keys: {
      w: false,
      a: false,
      s: false,
      d: false,
      p: false, // attack
      o: false, // dance skill
      ArrowUp: false,
      ArrowDown: false,
      ArrowLeft: false,
      ArrowRight: false,
    },
    player: {
      x: 0,
      z: 0,
      y: 0,
      radius: 0.8,
      speed: 12,
      action: 'IDLE' as 'IDLE' | 'WALK' | 'ATTACK' | 'DANCE',
      frame: 0,
      animTimer: 0,
      facingRight: true,
      invulnTimer: 0,
      danceActive: false,
      attackActive: false,
      actionLockTimer: 0,
    },
    ghosts: [] as Array<{
      mesh: THREE.Mesh;
      tex: THREE.Texture;
      x: number;
      z: number;
      speed: number;
      radius: 0.7;
      hp: number; // HP starts at 2
      angle: number;
      active: boolean;
      animTimer: number;
      frame: number;
      action: 'IDLE' | 'WALK' | 'HIT' | 'DYING';
      flashTimer: number;
      dyingTimer: number;
      kbX: number;
      kbZ: number;
    }>,
    boss: null as null | {
      mesh: THREE.Mesh;
      tex: THREE.Texture;
      x: number;
      z: number;
      radius: 2.2;
      hp: number;
      maxHp: number;
      active: boolean;
      state: 'SPAWNING' | 'IDLE' | 'DASHING' | 'TELEGRAPH' | 'ATTACKING' | 'DYING';
      stateTimer: number;
      targetX: number;
      targetZ: number;
      scalePulse: number;
      animTimer: number;
      frame: number;
      flashTimer: number;
      dyingTimer: number;
    },
    bossFireballs: [] as Array<{
      mesh: THREE.Mesh;
      targetX: number;
      targetZ: number;
      startX: number;
      startZ: number;
      startY: number;
      x: number;
      z: number;
      y: number;
      progress: number;
      duration: number;
      warningMesh: THREE.Mesh;
      active: boolean;
    }>,
    warpPortal: null as null | {
      mesh: THREE.Mesh;
      x: number;
      z: number;
      radius: number;
      active: boolean;
    },
    npc: null as null | {
      mesh: THREE.Mesh;
      tex: THREE.Texture;
      x: number;
      z: number;
      targetX: number;
      targetZ: number;
      radius: number;
      frame: number;
      animTimer: number;
      walkSpeed: number;
      isWalking: boolean;
    },
    redMasks: [] as Array<{
      mesh: THREE.Mesh;
      x: number;
      z: number;
      radius: 0.7;
      collected: boolean;
      rotSpeed: number;
    }>,
    grasses: [] as Array<{
      mesh: THREE.Mesh;
      x: number;
      z: number;
      radius: number;
    }>,
    skillCircles: [] as Array<{
      mesh: THREE.Mesh;
      scale: number;
      maxScale: number;
      opacity: number;
      life: number;
    }>,
    particles: [] as Array<{
      mesh: THREE.Points;
      positions: Float32Array;
      velocities: number[];
      life: number;
      maxLife: number;
      color: THREE.Color;
    }>,
  });

  // Keep ref up to date with state
  useEffect(() => {
    stateRef.current.isPaused = isPaused;
  }, [isPaused]);

  // Handle keyboard interaction listeners & Escape Pause trigger
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle Pause with Escape key
      if (e.key === 'Escape') {
        e.preventDefault();
        playClick();
        if (stateRef.current.gameState === 'PLAYING') {
          setIsPaused(prev => !prev);
        }
        return;
      }

      const keys = stateRef.current.keys;
      const k = e.key.toLowerCase();
      
      if (k === 'w' || e.key === 'ArrowUp') keys.w = true;
      if (k === 's' || e.key === 'ArrowDown') keys.s = true;
      if (k === 'a' || e.key === 'ArrowLeft') keys.a = true;
      if (k === 'd' || e.key === 'ArrowRight') keys.d = true;
      if (k === 'p') keys.p = true;
      if (k === 'o') keys.o = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const keys = stateRef.current.keys;
      const k = e.key.toLowerCase();
      
      if (k === 'w' || e.key === 'ArrowUp') keys.w = false;
      if (k === 's' || e.key === 'ArrowDown') keys.s = false;
      if (k === 'a' || e.key === 'ArrowLeft') keys.a = false;
      if (k === 'd' || e.key === 'ArrowRight') keys.d = false;
      if (k === 'p') keys.p = false;
      if (k === 'o') keys.o = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Handle ResizeObserver on canvas container
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        canvas.width = Math.max(width, 400);
        canvas.height = Math.max(height, 350);
      }
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, []);

  // Main 3D Canvas Game Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    // --- 1. INITIALIZE THREEJS SCENE & RENDERER ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020204');
    scene.fog = new THREE.FogExp2('#020204', 0.045);

    const aspect = container.clientWidth / container.clientHeight;
    const camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
    camera.position.set(0, 15, 18); // overhead camera angle

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // --- 2. LIGHTING SCHEME ---
    const ambientLight = new THREE.AmbientLight('#12121e', 2.2);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight('#dc2626', 1.8);
    sunLight.position.set(15, 30, 15);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 80;
    sunLight.shadow.camera.left = -30;
    sunLight.shadow.camera.right = 30;
    sunLight.shadow.camera.top = 30;
    sunLight.shadow.camera.bottom = -30;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    // Glowy dynamic light following player
    const playerLight = new THREE.PointLight('#facc15', 4.5, 18);
    playerLight.position.set(0, 2, 0);
    playerLight.castShadow = true;
    scene.add(playerLight);

    // --- 3. LOADING TEXTURES ---
    const textureLoader = new THREE.TextureLoader();
    const sheetUrl = 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439981/player_mask_fmn9yv.png';
    const itemUrl = 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439981/item_a371ol.png';
    const enemyUrl = 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439979/enemy_mp1zhh.png';
    const grassUrl = 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/grass_2_kjkske.png';
    const bossUrl = 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/boss_pblkge.png';
    const npcUrl = 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/npc1_pdraha.png';

    // Player sprite sheet configurations
    const spriteTexture = textureLoader.load(sheetUrl, () => {
      setIsLoaded(true);
    });
    spriteTexture.magFilter = THREE.NearestFilter;
    spriteTexture.minFilter = THREE.NearestFilter;
    spriteTexture.wrapS = THREE.RepeatWrapping;
    spriteTexture.wrapT = THREE.RepeatWrapping;
    spriteTexture.repeat.set(0.25, 0.25); // Show 1 frame at a time

    // Enemy texture configuration
    const enemyBaseTexture = textureLoader.load(enemyUrl);
    enemyBaseTexture.magFilter = THREE.NearestFilter;
    enemyBaseTexture.minFilter = THREE.NearestFilter;

    // Boss texture configuration
    const bossBaseTexture = textureLoader.load(bossUrl);
    bossBaseTexture.magFilter = THREE.NearestFilter;
    bossBaseTexture.minFilter = THREE.NearestFilter;

    // NPC texture configuration
    const npcBaseTexture = textureLoader.load(npcUrl);
    npcBaseTexture.magFilter = THREE.NearestFilter;
    npcBaseTexture.minFilter = THREE.NearestFilter;

    // Grass texture
    const grassTexture = textureLoader.load(grassUrl);
    grassTexture.magFilter = THREE.NearestFilter;
    grassTexture.minFilter = THREE.NearestFilter;

    // Item red mask texture
    const itemTexture = textureLoader.load(itemUrl);
    itemTexture.magFilter = THREE.NearestFilter;
    itemTexture.minFilter = THREE.NearestFilter;

    // Ground Plane 50 with tiled player mask texture
    const groundTexture = textureLoader.load(sheetUrl);
    groundTexture.wrapS = THREE.RepeatWrapping;
    groundTexture.wrapT = THREE.RepeatWrapping;
    groundTexture.repeat.set(16, 16); // small tiling as requested

    const groundMaterial = new THREE.MeshStandardMaterial({
      map: groundTexture,
      roughness: 0.9,
      metalness: 0.1,
      color: '#0f172a' // dark slate
    });

    const groundGeo = new THREE.PlaneGeometry(50, 50);
    const groundMesh = new THREE.Mesh(groundGeo, groundMaterial);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    // Neon boundaries
    const boundaryGeo = new THREE.BoxGeometry(50, 0.5, 0.2);
    const boundaryMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 1.2 });
    
    const boundaryTop = new THREE.Mesh(boundaryGeo, boundaryMat);
    boundaryTop.position.set(0, 0.25, -25);
    scene.add(boundaryTop);

    const boundaryBottom = new THREE.Mesh(boundaryGeo, boundaryMat);
    boundaryBottom.position.set(0, 0.25, 25);
    scene.add(boundaryBottom);

    const boundaryLeft = new THREE.Mesh(boundaryGeo, boundaryMat);
    boundaryLeft.rotation.y = Math.PI / 2;
    boundaryLeft.position.set(-25, 0.25, 0);
    scene.add(boundaryLeft);

    const boundaryRight = new THREE.Mesh(boundaryGeo, boundaryMat);
    boundaryRight.rotation.y = Math.PI / 2;
    boundaryRight.position.set(25, 0.25, 0);
    scene.add(boundaryRight);

    // --- 4. PLAYER CHARACTER ASSEMBLY ---
    const playerMat = new THREE.MeshBasicMaterial({
      map: spriteTexture,
      transparent: true,
      side: THREE.DoubleSide
    });

    const playerGeo = new THREE.PlaneGeometry(2.5, 2.5);
    const playerMesh = new THREE.Mesh(playerGeo, playerMat);
    playerMesh.position.set(0, 1.25, 0);
    playerMesh.castShadow = true;
    scene.add(playerMesh);

    // --- 5. INITIALIZE SCENE GAMEPLAY ENTITIES ---
    const entities = stateRef.current;
    
    // Clean up previous runs
    entities.ghosts.forEach(g => scene.remove(g.mesh));
    entities.redMasks.forEach(a => scene.remove(a.mesh));
    entities.grasses.forEach(gr => scene.remove(gr.mesh));
    if (entities.boss && entities.boss.mesh) {
      scene.remove(entities.boss.mesh);
    }
    entities.bossFireballs.forEach(fb => {
      scene.remove(fb.mesh);
      scene.remove(fb.warningMesh);
    });
    if (entities.warpPortal && entities.warpPortal.mesh) {
      scene.remove(entities.warpPortal.mesh);
    }
    if (entities.npc && entities.npc.mesh) {
      scene.remove(entities.npc.mesh);
    }

    entities.ghosts = [];
    entities.redMasks = [];
    entities.grasses = [];
    entities.skillCircles = [];
    entities.particles = [];
    entities.boss = null;
    entities.bossFireballs = [];
    entities.warpPortal = null;
    entities.npc = null;
    entities.defeatedCount = 0;
    entities.spawnEnemyTimer = 0;
    entities.spawnEnemyInterval = 1.5;
    setBossHp(null);
    setDefeatedEnemies(0);

    // Outer edge columns
    const pillarGeo = new THREE.CylinderGeometry(0.2, 0.4, 4, 6);
    const pillarMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.95 });
    for (let i = 0; i < 20; i++) {
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      const angle = (i / 20) * Math.PI * 2;
      const dist = 23 + Math.random() * 2;
      pillar.position.set(Math.cos(angle) * dist, 2, Math.sin(angle) * dist);
      pillar.castShadow = true;
      scene.add(pillar);

      const lampGeo = new THREE.SphereGeometry(0.15, 8, 8);
      const lampMat = new THREE.MeshBasicMaterial({ color: '#f43f5e' });
      const lamp = new THREE.Mesh(lampGeo, lampMat);
      lamp.position.set(Math.cos(angle) * dist, 4.1, Math.sin(angle) * dist);
      scene.add(lamp);
    }

    // Spawn 40 random Grasses scattered across the 50x50 map
    const grassGeo = new THREE.PlaneGeometry(1.5, 1.5);
    for (let i = 0; i < 40; i++) {
      const grassMat = new THREE.MeshBasicMaterial({
        map: grassTexture,
        transparent: true,
        side: THREE.DoubleSide
      });
      const gMesh = new THREE.Mesh(grassGeo, grassMat);
      const gx = (Math.random() - 0.5) * 44;
      const gz = (Math.random() - 0.5) * 44;
      gMesh.position.set(gx, 0.75, gz);
      scene.add(gMesh);

      entities.grasses.push({
        mesh: gMesh,
        x: gx,
        z: gz,
        radius: 1.1
      });
    }

    // Helper: spawn Red Mask collectable items
    const spawnRedMaskItem = (initialX?: number, initialZ?: number) => {
      const maskMat = new THREE.MeshBasicMaterial({
        map: itemTexture,
        transparent: true,
        side: THREE.DoubleSide
      });
      const maskGeo = new THREE.PlaneGeometry(1.5, 1.5);
      const maskMesh = new THREE.Mesh(maskGeo, maskMat);

      const rx = initialX !== undefined ? initialX : (Math.random() - 0.5) * 42;
      const rz = initialZ !== undefined ? initialZ : (Math.random() - 0.5) * 42;
      
      maskMesh.position.set(rx, 0.75, rz);
      scene.add(maskMesh);

      entities.redMasks.push({
        mesh: maskMesh,
        x: rx,
        z: rz,
        radius: 0.7,
        collected: false,
        rotSpeed: 0.8 + Math.random() * 0.5
      });
    };

    // Populate initial 12 Red Mask items randomly as requested
    for (let i = 0; i < 12; i++) {
      spawnRedMaskItem();
    }

    // Spawn 3D Ghost Enemies (enemy.png)
    const spawnGhostEnemy = (fromOutside = false) => {
      // Create cloned texture for individual frame mapping
      const ghostTex = enemyBaseTexture.clone();
      ghostTex.wrapS = THREE.RepeatWrapping;
      ghostTex.wrapT = THREE.RepeatWrapping;
      ghostTex.repeat.set(0.25, 0.5); // 4 horizontal frames, 2 vertical rows

      const ghostMat = new THREE.MeshBasicMaterial({
        map: ghostTex,
        transparent: true,
        side: THREE.DoubleSide
      });

      const ghostGeo = new THREE.PlaneGeometry(2.4, 2.4);
      const ghostMesh = new THREE.Mesh(ghostGeo, ghostMat);

      let gx = 0;
      let gz = 0;

      if (fromOutside) {
        // Spawn from any direction along the outer edges of the 50x50 arena (radius ~24)
        const angle = Math.random() * Math.PI * 2;
        gx = Math.cos(angle) * 24.0;
        gz = Math.sin(angle) * 24.0;
      } else {
        gx = (Math.random() - 0.5) * 38;
        gz = (Math.random() - 0.5) * 38;
        // ensure spawned reasonably far from player
        while (Math.hypot(gx, gz) < 8) {
          gx = (Math.random() - 0.5) * 38;
          gz = (Math.random() - 0.5) * 38;
        }
      }

      ghostMesh.position.set(gx, 1.2, gz);
      scene.add(ghostMesh);

      entities.ghosts.push({
        mesh: ghostMesh,
        tex: ghostTex,
        x: gx,
        z: gz,
        speed: 3.5 + Math.random() * 2.0,
        radius: 0.7,
        hp: 2, // 2 hits required as requested
        angle: Math.random() * Math.PI * 2,
        active: true,
        animTimer: 0,
        frame: 0,
        action: 'IDLE',
        flashTimer: 0,
        dyingTimer: 0,
        kbX: 0,
        kbZ: 0
      });
    };

    // Spawn 3D Boss Enemy (boss.png)
    const spawnBoss = () => {
      if (entities.boss) return;
      const bossTex = bossBaseTexture.clone();
      bossTex.wrapS = THREE.RepeatWrapping;
      bossTex.wrapT = THREE.RepeatWrapping;
      bossTex.repeat.set(0.5, 0.5); // 2 frames horizontally, 2 rows vertically (2x2 grid)

      const bossMat = new THREE.MeshBasicMaterial({
        map: bossTex,
        transparent: true,
        side: THREE.DoubleSide
      });

      const bossGeo = new THREE.PlaneGeometry(5.0, 5.0);
      const bossMesh = new THREE.Mesh(bossGeo, bossMat);
      
      const bx = 0;
      const bz = -12;
      bossMesh.position.set(bx, 2.5, bz);
      scene.add(bossMesh);

      entities.boss = {
        mesh: bossMesh,
        tex: bossTex,
        x: bx,
        z: bz,
        radius: 2.2,
        hp: 15, // Boss has 15 HP for an epic showdown
        maxHp: 15,
        active: true,
        state: 'SPAWNING',
        stateTimer: 1.5,
        targetX: bx,
        targetZ: bz,
        scalePulse: 1.0,
        animTimer: 0,
        frame: 0,
        flashTimer: 0,
        dyingTimer: 0
      };

      setBossHp(15);
      setBossMaxHp(15);

      if (settings.enableSFX) playDash(); // Swoosh on spawn
      spawnParticleBurst(bx, 2.5, bz, '#ef4444');
      spawnParticleBurst(bx, 1.5, bz, '#fbbf24');
    };

    for (let i = 0; i < 8; i++) {
      spawnGhostEnemy();
    }

    // Particles explosion burst effect
    const spawnParticleBurst = (x: number, y: number, z: number, colorStr: string) => {
      const count = 25;
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const vels: number[] = [];

      for (let i = 0; i < count; i++) {
        pos[i * 3] = x;
        pos[i * 3 + 1] = y;
        pos[i * 3 + 2] = z;

        vels.push(
          (Math.random() - 0.5) * 6, // vx
          (Math.random() - 0.5) * 6 + 2, // vy
          (Math.random() - 0.5) * 6 // vz
        );
      }

      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color: new THREE.Color(colorStr),
        size: 0.35,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending
      });

      const points = new THREE.Points(geo, mat);
      scene.add(points);

      entities.particles.push({
        mesh: points,
        positions: pos,
        velocities: vels,
        life: 0,
        maxLife: 35,
        color: new THREE.Color(colorStr)
      });
    };

    // --- 6. HIGH PERFORMANCE INTERACTIVE GAME LOOP ---
    let animId: number;
    let lastTime = performance.now();

    const gameLoop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // Handle pause bypass cleanly
      if (entities.isPaused) {
        renderer.render(scene, camera);
        animId = requestAnimationFrame(gameLoop);
        return;
      }

      if (entities.skillCooldown > 0) {
        entities.skillCooldown = Math.max(0, entities.skillCooldown - dt);
        setSkillCooldown(Math.ceil(entities.skillCooldown));
      }

      if (entities.gameState === 'PLAYING') {
        const p = entities.player;
        const keys = entities.keys;

        // Player invulnerability update
        if (p.invulnTimer > 0) {
          p.invulnTimer -= dt;
        }

        // Action Lock Timer (prevents movement interrupts during attacks)
        if (p.actionLockTimer > 0) {
          p.actionLockTimer -= dt;
          if (p.actionLockTimer <= 0) {
            p.action = 'IDLE';
            p.danceActive = false;
            p.attackActive = false;
          }
        }

        // 8-directional input vector aggregation
        let dx = 0;
        let dz = 0;

        if (p.actionLockTimer <= 0) {
          if (keys.w || keys.ArrowUp) dz -= 1;
          if (keys.s || keys.ArrowDown) dz += 1;
          if (keys.a || keys.ArrowLeft) dx -= 1;
          if (keys.d || keys.ArrowRight) dx += 1;
        }

        // Attack or Action trigger states
        if (keys.p && p.actionLockTimer <= 0) {
          p.action = 'ATTACK';
          p.attackActive = true;
          p.actionLockTimer = 0.4; // action lock
          p.frame = 0;
          if (settings.enableSFX) playJump(); // Play attack sound

          // Attack logic: hit ghosts nearby
          entities.ghosts.forEach((ghost) => {
            if (!ghost.active || ghost.action === 'DYING') return;
            const dist = Math.hypot(ghost.x - p.x, ghost.z - p.z);
            if (dist < 2.8) {
              // Hit target!
              if (ghost.hp === 2) {
                // First hit: knockback in opposite direction of player and flash red
                ghost.hp = 1;
                ghost.action = 'HIT';
                ghost.flashTimer = 0.5; // Flashing duration
                
                // Calculate pushback direction from player to enemy
                const kDirX = ghost.x - p.x;
                const kDirZ = ghost.z - p.z;
                const kLen = Math.hypot(kDirX, kDirZ) || 1;
                ghost.kbX = (kDirX / kLen) * 22; // strong knockback push
                ghost.kbZ = (kDirZ / kLen) * 22;

                if (settings.enableSFX) playHit();
                spawnParticleBurst(ghost.x, 1.2, ghost.z, '#dc2626');
              } else if (ghost.hp === 1) {
                // Second hit: rapid white blinking and flying off the arena or disappearing
                ghost.hp = 0;
                ghost.action = 'DYING';
                ghost.dyingTimer = 0.8; // death timer
                ghost.flashTimer = 0.8;

                // Massive kickback away
                const kDirX = ghost.x - p.x;
                const kDirZ = ghost.z - p.z;
                const kLen = Math.hypot(kDirX, kDirZ) || 1;
                ghost.kbX = (kDirX / kLen) * 38; // extreme push
                ghost.kbZ = (kDirZ / kLen) * 38;

                if (settings.enableSFX) playCollect();
                spawnParticleBurst(ghost.x, 1.2, ghost.z, '#ffffff');
                entities.score += 100;
                setScore(entities.score);

                // Increment defeated enemies counter
                entities.defeatedCount += 1;
                if (entities.defeatedCount >= 10 && !entities.boss) {
                  spawnBoss();
                }
              }
            }
          });
        } else if (keys.o && p.actionLockTimer <= 0 && entities.skillCooldown <= 0) {
          // Sacred Dance (O): protective golden circle
          p.action = 'DANCE';
          p.danceActive = true;
          p.actionLockTimer = 0.8;
          p.frame = 0;
          entities.skillCooldown = 5.0; // 5-second cooldown
          setSkillCooldown(5);
          if (settings.enableSFX) playDash();

          const ringGeo = new THREE.RingGeometry(0.1, 1.2, 32);
          const ringMat = new THREE.MeshBasicMaterial({
            color: '#ca8a04',
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85
          });
          const ringMesh = new THREE.Mesh(ringGeo, ringMat);
          ringMesh.rotation.x = -Math.PI / 2;
          ringMesh.position.set(p.x, 0.1, p.z);
          scene.add(ringMesh);

          entities.skillCircles.push({
            mesh: ringMesh,
            scale: 1,
            maxScale: 7.0,
            opacity: 0.85,
            life: 0
          });

          // Defeat ghosts in sacred zone
          entities.ghosts.forEach((ghost) => {
            if (!ghost.active || ghost.action === 'DYING') return;
            const dist = Math.hypot(ghost.x - p.x, ghost.z - p.z);
            if (dist < 7.0) {
              ghost.hp = 0;
              ghost.action = 'DYING';
              ghost.dyingTimer = 0.8;
              ghost.flashTimer = 0.8;

              const kDirX = ghost.x - p.x;
              const kDirZ = ghost.z - p.z;
              const kLen = Math.hypot(kDirX, kDirZ) || 1;
              ghost.kbX = (kDirX / kLen) * 40;
              ghost.kbZ = (kDirZ / kLen) * 40;

              spawnParticleBurst(ghost.x, 1.2, ghost.z, '#fbbf24');
              entities.score += 75;
              setScore(entities.score);

              // Increment defeated enemies counter
              entities.defeatedCount += 1;
              if (entities.defeatedCount >= 10 && !entities.boss) {
                spawnBoss();
              }
            }
          });
        }

        // Normalize direction vector for consistent diagonal speed
        if (dx !== 0 || dz !== 0) {
          const length = Math.hypot(dx, dz);
          dx /= length;
          dz /= length;

          p.x += dx * p.speed * dt;
          p.z += dz * p.speed * dt;

          p.x = Math.max(-24, Math.min(24, p.x));
          p.z = Math.max(-24, Math.min(24, p.z));

          if (dx < 0) p.facingRight = false;
          if (dx > 0) p.facingRight = true;

          if (p.actionLockTimer <= 0) p.action = 'WALK';
        } else {
          if (p.actionLockTimer <= 0) p.action = 'IDLE';
        }

        // Sync player position
        playerMesh.position.set(p.x, 1.25, p.z);
        // Look towards camera (billboard)
        playerMesh.scale.x = p.facingRight ? 1 : -1;
        playerLight.position.set(p.x, 2.2, p.z);

        // --- SPRITE SHEET FRAME MATRIX MANAGER ---
        // Rows mapping:
        // - IDLE: row 3 (0.75 offset)
        // - WALK: row 2 (0.50 offset)
        // - ATTACK: row 1 (0.25 offset)
        // - DANCE: row 0 (0.00 offset)
        p.animTimer += dt;
        const frameSpeed = p.action === 'DANCE' ? 0.15 : 0.1;
        if (p.animTimer > frameSpeed) {
          p.frame = (p.frame + 1) % 4;
          p.animTimer = 0;
        }

        let uOffset = p.frame * 0.25;
        let vOffset = 0.75; // default IDLE

        if (p.action === 'WALK') vOffset = 0.50;
        if (p.action === 'ATTACK') vOffset = 0.25;
        if (p.action === 'DANCE') vOffset = 0.00;

        spriteTexture.offset.set(uOffset, vOffset);

        // --- 7. RED MASK ITEMS (item.png) ROTATION & COLLECTIONS ---
        entities.redMasks.forEach((mask) => {
          if (mask.collected) return;

          // Bobbing float style rotation facing the camera
          mask.mesh.rotation.y += mask.rotSpeed * dt;
          mask.mesh.position.y = 0.75 + Math.sin(now * 0.005 + mask.x) * 0.12;

          // Collision check
          const dist = Math.hypot(mask.x - p.x, mask.z - p.z);
          if (dist < p.radius + mask.radius) {
            mask.collected = true;
            scene.remove(mask.mesh);
            spawnParticleBurst(mask.x, 1, mask.z, '#fbbf24');
            if (settings.enableSFX) playCollect();

            // HEAL EFFECT: Restore 1 health up to max 5 lives!
            const newLives = Math.min(5, entities.lives + 1);
            entities.lives = newLives;
            setLives(newLives);

            entities.score += 35; // score boost
            setScore(entities.score);
          }
        });

        // Respawn collected masks
        const activeMasks = entities.redMasks.filter(m => !m.collected);
        if (activeMasks.length < 5) {
          spawnRedMaskItem();
        }

        // --- 8. GRASSES INTERACTIVE DYNAMICS ---
        entities.grasses.forEach((g) => {
          // Align facing camera like a billboard
          g.mesh.quaternion.copy(camera.quaternion);

          // Calculate distance to Player
          const dToPlayer = Math.hypot(g.x - p.x, g.z - p.z);
          let targetScaleY = 1.0;
          let targetScaleX = 1.0;
          let targetY = 0.75;

          if (dToPlayer < 1.1) {
            // Player kicks/stands on grass → scale y goes flat, scale x widens slightly
            targetScaleY = 0.15;
            targetScaleX = 1.35;
            targetY = 0.15; // Move down close to floor level
          }

          // Smoothly interpolate scales & positions
          g.mesh.scale.y += (targetScaleY - g.mesh.scale.y) * 12 * dt;
          g.mesh.scale.x += (targetScaleX - g.mesh.scale.x) * 12 * dt;
          g.mesh.position.y += (targetY - g.mesh.position.y) * 12 * dt;
        });

        // --- 9. GHOSTS AI INTELLIGENT ROUTINES & RE-BUILT ENEMY (enemy.png) ---
        entities.ghosts.forEach((ghost) => {
          if (!ghost.active) return;

          // Align facing the camera
          ghost.mesh.quaternion.copy(camera.quaternion);

          // Handle flash visual colorations
          const mat = ghost.mesh.material as THREE.MeshBasicMaterial;
          if (ghost.flashTimer > 0) {
            ghost.flashTimer -= dt;
            if (ghost.action === 'DYING') {
              // Rapid blinking white before vanishing
              const isBlink = Math.floor(now / 50) % 2 === 0;
              mat.color.set(isBlink ? '#ffffff' : '#333333');
            } else if (ghost.action === 'HIT') {
              // Flash red when hit
              mat.color.set('#dc2626');
            } else {
              // Flash red when attacking player
              mat.color.set('#f43f5e');
            }
          } else {
            // normal color, flashing ended, restore standard
            mat.color.set('#ffffff');
          }

          // Knockback force damping over time
          ghost.x += ghost.kbX * dt;
          ghost.z += ghost.kbZ * dt;
          ghost.kbX *= Math.exp(-6 * dt);
          ghost.kbZ *= Math.exp(-6 * dt);

          if (ghost.action === 'DYING') {
            ghost.dyingTimer -= dt;
            // Float up and shrink out of map
            ghost.mesh.scale.y += (0 - ghost.mesh.scale.y) * 4 * dt;
            ghost.mesh.scale.x += (0 - ghost.mesh.scale.x) * 4 * dt;
            ghost.mesh.position.y += 12 * dt; // fly out!

            ghost.mesh.position.set(ghost.x, ghost.mesh.position.y, ghost.z);

            if (ghost.dyingTimer <= 0) {
              ghost.active = false;
              scene.remove(ghost.mesh);
            }
            return; // skip further actions if dying
          }

          // Chase Player
          const dx = p.x - ghost.x;
          const dz = p.z - ghost.z;
          const dist = Math.hypot(dx, dz);

          // Enemy sprite animation speed
          ghost.animTimer += dt;
          if (ghost.animTimer > 0.12) {
            ghost.frame = (ghost.frame + 1) % 4;
            ghost.animTimer = 0;
          }

          // Calculate enemy sprite sheet offset (2 rows, 4 columns)
          // Row 0 (top, Standing) vs Row 1 (bottom, Walking)
          const isWalking = dist > 0.5 && Math.abs(ghost.kbX) < 1.5;
          let uOffset = ghost.frame * 0.25;
          let vOffset = isWalking ? 0.0 : 0.5; // 0.0 bottom, 0.5 top

          ghost.tex.offset.set(uOffset, vOffset);

          // Flip sprite according to chase direction (naturally faces Left)
          const isHeadingRight = dx > 0;
          ghost.mesh.scale.x = isHeadingRight ? -1.5 : 1.5; // negative flips left to face right

          // Apply chase velocity if not heavily stunned or locked
          if (dist > 0.1 && Math.abs(ghost.kbX) < 2) {
            ghost.x += (dx / dist) * ghost.speed * dt;
            ghost.z += (dz / dist) * ghost.speed * dt;
          }

          // Float bobbing effect
          ghost.mesh.position.y = 1.2 + Math.sin(now * 0.006 + ghost.x) * 0.15;
          ghost.mesh.position.set(ghost.x, ghost.mesh.position.y, ghost.z);

          // Damage collision
          if (dist < p.radius + ghost.radius && p.invulnTimer <= 0) {
            p.invulnTimer = 1.5; // 1.5s invulnerability shielding
            const nextLives = entities.lives - 1;
            entities.lives = nextLives;
            setLives(nextLives);
            spawnParticleBurst(p.x, 1.2, p.z, '#ef4444');
            
            // Set enemy flash to red for aggressive style
            ghost.action = 'IDLE';
            ghost.flashTimer = 0.5;

            if (settings.enableSFX) playHit();

            // Check Game Over (0 lives)
            if (nextLives <= 0) {
              entities.gameState = 'GAMEOVER';
              setGameState('GAMEOVER');
              
              onUpdateStats({
                highScore: Math.max(stats.highScore, entities.score),
                amuletsCollected: stats.amuletsCollected + Math.floor(entities.score / 10),
                totalGames: stats.totalGames + 1
              });
            }
          }
        });

        // Enemy spawning timer: "ระบบสุ่ม enemy ออกมาจากทุกทิศทางทุกๆ 1-3 วินาที"
        entities.spawnEnemyTimer += dt;
        if (entities.spawnEnemyTimer >= entities.spawnEnemyInterval) {
          entities.spawnEnemyTimer = 0;
          entities.spawnEnemyInterval = 1.0 + Math.random() * 2.0; // random between 1 to 3 seconds
          spawnGhostEnemy(true); // Spawn from outside direction
        }

        // Maintain basic ghost population (fallback to ensure there's always at least some basic ghosts)
        const activeGhosts = entities.ghosts.filter(g => g.active);
        if (activeGhosts.length < 3) {
          spawnGhostEnemy(true);
        }

        // Update React states for Boss HP and Defeated enemies count cleanly
        if (entities.boss && entities.boss.active) {
          if (bossHp !== entities.boss.hp) {
            setBossHp(entities.boss.hp);
            setBossMaxHp(entities.boss.maxHp);
          }
        } else if (bossHp !== null) {
          setBossHp(null);
        }

        if (defeatedEnemies !== entities.defeatedCount) {
          setDefeatedEnemies(entities.defeatedCount);
        }

        // --- 9.5 BOSS AI & BEHAVIOR SYSTEM ---
        if (entities.boss && entities.boss.active) {
          const b = entities.boss;
          b.mesh.quaternion.copy(camera.quaternion);

          // Flash visual colors on hit/damage/dying
          const bossMat = b.mesh.material as THREE.MeshBasicMaterial;
          if (b.flashTimer > 0) {
            b.flashTimer -= dt;
            if (b.state === 'DYING') {
              const isBlink = Math.floor(now / 50) % 2 === 0;
              bossMat.color.set(isBlink ? '#ef4444' : '#333333');
            } else {
              bossMat.color.set('#ef4444'); // Flash red on hit
            }
          } else {
            bossMat.color.set('#ffffff'); // Normal white
          }

          // Sprite animation (2 frames per row, 2 rows)
          b.animTimer += dt;
          if (b.animTimer > 0.15) {
            b.frame = (b.frame + 1) % 2; // Each action row has 2 frames
            b.animTimer = 0;
          }

          let uOffset = b.frame * 0.5;
          let vOffset = 0.5; // Top row for IDLE/TELEGRAPH / SPAWNING

          if (b.state === 'DASHING' || b.state === 'ATTACKING') {
            vOffset = 0.0; // Bottom row for aggressive actions
          }
          b.tex.offset.set(uOffset, vOffset);

          b.stateTimer -= dt;

          if (b.state === 'SPAWNING') {
            b.mesh.position.y = 2.5 + Math.sin(now * 0.005) * 0.3;
            b.mesh.scale.set(b.scalePulse, b.scalePulse, 1);
            if (b.stateTimer <= 0) {
              b.state = 'IDLE';
              b.stateTimer = 1.5 + Math.random() * 1.5;
            }
          } 
          else if (b.state === 'IDLE') {
            // "Pattern นิ่ง พุ่งไกล-ใกล้"
            b.mesh.position.y = 2.5 + Math.sin(now * 0.005) * 0.35;
            b.x += (b.targetX - b.x) * 2 * dt;
            b.z += (b.targetZ - b.z) * 2 * dt;
            b.mesh.position.set(b.x, b.mesh.position.y, b.z);
            
            // Face player
            const dx = p.x - b.x;
            b.mesh.scale.x = dx > 0 ? -1 : 1;

            if (b.stateTimer <= 0) {
              const rand = Math.random();
              if (rand < 0.5) {
                // "พุ่งไกล-ใกล้"
                b.state = 'DASHING';
                b.stateTimer = 0.6 + Math.random() * 0.4;
                const nearPlayer = Math.random() < 0.6;
                if (nearPlayer) {
                  // Dash close to player
                  const angle = Math.random() * Math.PI * 2;
                  const dist = 3.0 + Math.random() * 3.0;
                  b.targetX = Math.max(-23, Math.min(23, p.x + Math.cos(angle) * dist));
                  b.targetZ = Math.max(-23, Math.min(23, p.z + Math.sin(angle) * dist));
                } else {
                  // Dash far away
                  b.targetX = (Math.random() - 0.5) * 40;
                  b.targetZ = (Math.random() - 0.5) * 40;
                }
                if (settings.enableSFX) playDash();
              } else {
                // "ก่อนโยนลูกไฟจะขยายย่อ เป็น step บอก"
                b.state = 'TELEGRAPH';
                b.stateTimer = 1.5;
                b.scalePulse = 1.0;
              }
            }
          } 
          else if (b.state === 'DASHING') {
            b.mesh.position.y = 2.5 + Math.sin(now * 0.008) * 0.2;
            b.x += (b.targetX - b.x) * 6 * dt;
            b.z += (b.targetZ - b.z) * 6 * dt;
            b.mesh.position.set(b.x, b.mesh.position.y, b.z);

            const dx = b.targetX - b.x;
            b.mesh.scale.x = dx > 0 ? -1 : 1;

            if (b.stateTimer <= 0) {
              b.state = 'IDLE';
              b.stateTimer = 1.0 + Math.random() * 1.0;
              b.targetX = b.x;
              b.targetZ = b.z;
            }
          } 
          else if (b.state === 'TELEGRAPH') {
            // "ขยายย่อ เป็น step บอก" before shooting fireballs
            b.mesh.position.y = 2.5 + Math.sin(now * 0.005) * 0.2;
            
            // Pulsate scaling step warning
            const pulseFactor = Math.floor(now / 180) % 2 === 0 ? 1.4 : 0.9;
            b.scalePulse += (pulseFactor - b.scalePulse) * 15 * dt;
            
            const isHeadingRight = p.x > b.x;
            b.mesh.scale.set(b.scalePulse * (isHeadingRight ? -1 : 1), b.scalePulse, 1);

            if (b.stateTimer <= 0) {
              b.state = 'ATTACKING';
              b.stateTimer = 0.8;
              
              // "ยิงลูกไฟกลม ขึ้นฟ้า สุ่มตกลงมาใส่ Player จังหวะพอให้หลบได้"
              const fireballCount = 3 + Math.floor(Math.random() * 2);
              for (let i = 0; i < fireballCount; i++) {
                const angle = Math.random() * Math.PI * 2;
                const dist = Math.random() * 6.5; // fall around player area
                const fTargetX = Math.max(-24, Math.min(24, p.x + Math.cos(angle) * dist));
                const fTargetZ = Math.max(-24, Math.min(24, p.z + Math.sin(angle) * dist));

                // Warning circle indicator on the floor (enough time to escape)
                const warnGeo = new THREE.RingGeometry(0.1, 2.0, 32);
                const warnMat = new THREE.MeshBasicMaterial({
                  color: '#ef4444',
                  transparent: true,
                  opacity: 0.5,
                  side: THREE.DoubleSide
                });
                const warnMesh = new THREE.Mesh(warnGeo, warnMat);
                warnMesh.rotation.x = -Math.PI / 2;
                warnMesh.position.set(fTargetX, 0.05, fTargetZ);
                scene.add(warnMesh);

                // Orange circular fireball mesh
                const fGeo = new THREE.SphereGeometry(0.7, 16, 16);
                const fMat = new THREE.MeshBasicMaterial({ color: '#ea580c' });
                const fMesh = new THREE.Mesh(fGeo, fMat);
                fMesh.position.set(b.x, 15, b.z); // start in the sky high above boss
                scene.add(fMesh);

                entities.bossFireballs.push({
                  mesh: fMesh,
                  targetX: fTargetX,
                  targetZ: fTargetZ,
                  startX: b.x,
                  startZ: b.z,
                  startY: 12,
                  x: b.x,
                  z: b.z,
                  y: 12,
                  progress: 0,
                  duration: 1.8 + Math.random() * 0.5, // 1.8 - 2.3 seconds warning, perfect to dodge
                  warningMesh: warnMesh,
                  active: true
                });
              }

              if (settings.enableSFX) playJump(); // shoot sound
              spawnParticleBurst(b.x, 3.5, b.z, '#ea580c');
            }
          } 
          else if (b.state === 'ATTACKING') {
            b.mesh.position.y = 2.5 + Math.sin(now * 0.005) * 0.2;
            b.scalePulse += (1.0 - b.scalePulse) * 10 * dt;
            const isHeadingRight = p.x > b.x;
            b.mesh.scale.set(b.scalePulse * (isHeadingRight ? -1 : 1), b.scalePulse, 1);

            if (b.stateTimer <= 0) {
              b.state = 'IDLE';
              b.stateTimer = 1.5;
              b.targetX = b.x;
              b.targetZ = b.z;
            }
          } 
          else if (b.state === 'DYING') {
            b.dyingTimer -= dt;
            b.mesh.rotation.z += 8 * dt;
            b.mesh.position.y += 4 * dt;
            b.scalePulse += (0 - b.scalePulse) * 4 * dt;
            b.mesh.scale.set(b.scalePulse, b.scalePulse, 1);

            if (Math.random() < 0.2) {
              spawnParticleBurst(b.mesh.position.x, b.mesh.position.y, b.mesh.position.z, '#ea580c');
            }

            if (b.dyingTimer <= 0) {
              b.active = false;
              scene.remove(b.mesh);
              entities.boss = null;

              // Spawn glowing cyan portal at map center
              const portalGeo = new THREE.CylinderGeometry(1.6, 1.6, 0.2, 32);
              const portalMat = new THREE.MeshStandardMaterial({
                color: '#06b6d4',
                emissive: '#06b6d4',
                emissiveIntensity: 1.8,
                roughness: 0.1,
                metalness: 0.9
              });
              const portalMesh = new THREE.Mesh(portalGeo, portalMat);
              portalMesh.position.set(0, 0.1, 0);
              scene.add(portalMesh);

              entities.warpPortal = {
                mesh: portalMesh,
                x: 0,
                z: 0,
                radius: 1.6,
                active: true
              };

              if (settings.enableSFX) playCollect();
              spawnParticleBurst(0, 1.0, 0, '#06b6d4');
            }
          }

          // Check direct player melee hits on Boss
          if (b.state !== 'DYING' && b.state !== 'SPAWNING') {
            const distToPlayer = Math.hypot(b.x - p.x, b.z - p.z);
            if (distToPlayer < 3.2 && b.flashTimer <= 0) {
              if (p.attackActive || p.danceActive) {
                const damage = p.danceActive ? 3 : 1;
                b.hp = Math.max(0, b.hp - damage);
                b.flashTimer = 0.4;
                if (settings.enableSFX) playHit();
                spawnParticleBurst(b.x, 2.5, b.z, '#ef4444');

                if (b.hp <= 0) {
                  b.state = 'DYING';
                  b.dyingTimer = 2.5;
                  b.flashTimer = 2.5;
                  if (settings.enableSFX) playCollect();
                  spawnParticleBurst(b.x, 2.5, b.z, '#ffffff');
                  entities.score += 1500; // Big boss reward
                  setScore(entities.score);
                }
              }
            }
          }
        }

        // --- 9.6 FIREBALL SIMULATION ---
        entities.bossFireballs.forEach((fb, index) => {
          if (!fb.active) return;
          fb.progress += dt / fb.duration;

          const progress = Math.min(1.0, fb.progress);
          fb.x = fb.startX + (fb.targetX - fb.startX) * progress;
          fb.z = fb.startZ + (fb.targetZ - fb.startZ) * progress;

          const heightOffset = Math.sin(progress * Math.PI) * 10;
          fb.y = 15 * (1 - progress) + heightOffset;
          fb.mesh.position.set(fb.x, fb.y, fb.z);

          // Intensify ground warning ring
          const warnMat = fb.warningMesh.material as THREE.MeshBasicMaterial;
          warnMat.opacity = 0.15 + progress * 0.75;
          fb.warningMesh.scale.set(progress, progress, 1);

          if (progress >= 1.0) {
            fb.active = false;
            scene.remove(fb.mesh);
            scene.remove(fb.warningMesh);
            entities.bossFireballs.splice(index, 1);

            spawnParticleBurst(fb.targetX, 0.5, fb.targetZ, '#ea580c');
            if (settings.enableSFX) playHit();

            // Collision check with Player
            const distToPlayer = Math.hypot(p.x - fb.targetX, p.z - fb.targetZ);
            if (distToPlayer < 2.0 && p.invulnTimer <= 0) {
              p.invulnTimer = 1.5;
              const nextLives = entities.lives - 1;
              entities.lives = nextLives;
              setLives(nextLives);
              spawnParticleBurst(p.x, 1.2, p.z, '#ef4444');

              if (nextLives <= 0) {
                entities.gameState = 'GAMEOVER';
                setGameState('GAMEOVER');
                onUpdateStats({
                  highScore: Math.max(stats.highScore, entities.score),
                  amuletsCollected: stats.amuletsCollected + Math.floor(entities.score / 10),
                  totalGames: stats.totalGames + 1
                });
              }
            }
          }
        });

        // --- 9.7 WARP PORTAL DETECTION ---
        if (entities.warpPortal && entities.warpPortal.active) {
          const portal = entities.warpPortal;
          portal.mesh.rotation.y += 2.5 * dt;

          if (Math.random() < 0.15) {
            spawnParticleBurst(0, 0.2, 0, '#06b6d4');
          }

          // Walk into portal -> Ending screen
          const distToPlayer = Math.hypot(p.x - portal.x, p.z - portal.z);
          if (distToPlayer < portal.radius) {
            entities.gameState = 'ENDING';
            setGameState('ENDING');
            
            onUpdateStats({
              highScore: Math.max(stats.highScore, entities.score),
              amuletsCollected: stats.amuletsCollected + Math.floor(entities.score / 10) + 150, // Extra bonus for beating the Boss!
              totalGames: stats.totalGames + 1
            });

            if (settings.enableSFX) playCollect();
            spawnParticleBurst(0, 1.0, 0, '#06b6d4');
          }
        }
      } else if (entities.gameState === 'ENDING') {
        const p = entities.player;
        
        // 1. Force player position for the cutscene
        p.x = -3.0;
        p.z = -2.0;
        p.facingRight = true;
        p.action = 'IDLE';

        // Update player mesh positioning
        playerMesh.position.set(p.x, 1.25, p.z);
        playerMesh.scale.x = 1.2; // slight scale up for cinematic feel
        playerMesh.quaternion.copy(camera.quaternion);

        // Animate player idle
        p.animTimer += dt;
        if (p.animTimer > 0.15) {
          p.frame = (p.frame + 1) % 4;
          p.animTimer = 0;
        }
        spriteTexture.offset.set(p.frame * 0.25, 0.75); // Idle row

        // 2. Spawn and animate NPC
        if (!entities.npc) {
          // Clean up any remaining ghosts or bosses
          entities.ghosts.forEach(g => scene.remove(g.mesh));
          entities.ghosts = [];
          if (entities.boss && entities.boss.mesh) {
            scene.remove(entities.boss.mesh);
            entities.boss = null;
          }
          entities.bossFireballs.forEach(fb => {
            scene.remove(fb.mesh);
            scene.remove(fb.warningMesh);
          });
          entities.bossFireballs = [];

          // Create cloned texture for individual frame mapping of NPC
          const npcTex = npcBaseTexture.clone();
          npcTex.wrapS = THREE.RepeatWrapping;
          npcTex.wrapT = THREE.RepeatWrapping;
          npcTex.repeat.set(0.25, 0.5); // 4 frames horizontal, 2 rows vertical

          const npcMat = new THREE.MeshBasicMaterial({
            map: npcTex,
            transparent: true,
            side: THREE.DoubleSide
          });

          const npcGeo = new THREE.PlaneGeometry(2.4, 2.4);
          const npcMesh = new THREE.Mesh(npcGeo, npcMat);
          
          const nX = 9.0;
          const nZ = -2.0;
          npcMesh.position.set(nX, 1.2, nZ);
          scene.add(npcMesh);

          entities.npc = {
            mesh: npcMesh,
            tex: npcTex,
            x: nX,
            z: nZ,
            targetX: 1.5, // Walks in to stand near player
            targetZ: -2.0,
            radius: 0.8,
            frame: 0,
            animTimer: 0,
            walkSpeed: 3.5,
            isWalking: true
          };

          if (settings.enableSFX) playCollect();
          spawnParticleBurst(nX, 1.2, nZ, '#06b6d4');
        } else {
          const npc = entities.npc;
          npc.mesh.quaternion.copy(camera.quaternion);

          // Animate walking towards target
          if (npc.isWalking) {
            const dist = Math.abs(npc.x - npc.targetX);
            if (dist > 0.1) {
              npc.x -= npc.walkSpeed * dt; // walk left
              npc.mesh.position.set(npc.x, 1.2, npc.z);
              
              npc.animTimer += dt;
              if (npc.animTimer > 0.12) {
                npc.frame = (npc.frame + 1) % 4;
                npc.animTimer = 0;
              }
              npc.tex.offset.set(npc.frame * 0.25, 0.0); // walk row (bottom row)
            } else {
              npc.isWalking = false;
              npc.x = npc.targetX;
              npc.mesh.position.set(npc.x, 1.2, npc.z);
              spawnParticleBurst(npc.x, 1.0, npc.z, '#fbbf24');
            }
          } else {
            // Idle state animation for NPC
            npc.animTimer += dt;
            if (npc.animTimer > 0.2) {
              npc.frame = (npc.frame + 1) % 4;
              npc.animTimer = 0;
            }
            npc.tex.offset.set(npc.frame * 0.25, 0.5); // Idle row (top row)
          }

          npc.mesh.scale.x = 1.0; 
        }

        // Keep camera focused nicely between Player and NPC
        const centerCamX = (p.x + (entities.npc ? entities.npc.x : p.x)) / 2;
        const targetCamX = centerCamX;
        const targetCamZ = p.z + 10;
        camera.position.x += (targetCamX - camera.position.x) * 4.5 * dt;
        camera.position.z += (targetCamZ - camera.position.z) * 4.5 * dt;
        camera.lookAt(centerCamX, 0.8, p.z);
      } else {
        // IDLE CAM SHADOW LOGO DRAW
        const cy = 1.25;
        playerMesh.position.set(0, cy + Math.sin(now * 0.003) * 0.15, 0);
        playerLight.position.set(0, cy + 1, 0);
      }

      // --- 10. ANIMATE SKILL CIRCLES ---
      entities.skillCircles.forEach((circle, index) => {
        circle.life += dt;
        circle.scale += (circle.maxScale - circle.scale) * 6.0 * dt;
        circle.mesh.scale.set(circle.scale, circle.scale, 1);
        
        const mat = circle.mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, 1.0 - circle.scale / circle.maxScale);

        if (circle.scale >= circle.maxScale - 0.1 || circle.life > 1.2) {
          scene.remove(circle.mesh);
          entities.skillCircles.splice(index, 1);
        }
      });

      // --- 11. ANIMATE PARTICLES ---
      entities.particles.forEach((part, index) => {
        part.life++;
        const posAttr = part.mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;

        for (let i = 0; i < arr.length / 3; i++) {
          arr[i * 3] += part.velocities[i * 3] * dt;
          arr[i * 3 + 1] += part.velocities[i * 3 + 1] * dt;
          arr[i * 3 + 1] -= 2.0 * dt; // gravity
          arr[i * 3 + 2] += part.velocities[i * 3 + 2] * dt;
        }
        posAttr.needsUpdate = true;

        const mat = part.mesh.material as THREE.PointsMaterial;
        mat.opacity = 1.0 - part.life / part.maxLife;

        if (part.life >= part.maxLife) {
          scene.remove(part.mesh);
          entities.particles.splice(index, 1);
        }
      });

      // --- 12. SMOOTH OVERHEAD CAMERA tracking ---
      const targetCamX = playerMesh.position.x;
      const targetCamZ = playerMesh.position.z + 14;
      camera.position.x += (targetCamX - camera.position.x) * 4.5 * dt;
      camera.position.z += (targetCamZ - camera.position.z) * 4.5 * dt;
      camera.lookAt(playerMesh.position.x, 0.5, playerMesh.position.z);

      renderer.render(scene, camera);
      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);

    // --- 13. CONTAINER RE-SIZING WATCHER ---
    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Cleanups on unmount
    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      
      scene.remove(groundMesh);
      scene.remove(playerMesh);
      entities.ghosts.forEach(g => scene.remove(g.mesh));
      entities.redMasks.forEach(a => scene.remove(a.mesh));
      entities.grasses.forEach(gr => scene.remove(gr.mesh));
      entities.skillCircles.forEach(c => scene.remove(c.mesh));
      entities.particles.forEach(p => scene.remove(p.mesh));
      
      groundGeo.dispose();
      groundMaterial.dispose();
      playerGeo.dispose();
      playerMat.dispose();
      renderer.dispose();
    };
  }, [gameState]);

  const handleStartGame = () => {
    playClick();
    const state = stateRef.current;
    state.gameState = 'PLAYING';
    setGameState('PLAYING');
    setIsPaused(false);
    state.isPaused = false;
    state.score = 0;
    state.lives = 5; // Start with 5 lives
    state.player.x = 0;
    state.player.z = 0;
    state.player.invulnTimer = 0;
    setScore(0);
    setLives(5);
    setEndingDialogIndex(0);
  };

  const handleRestart = () => {
    playClick();
    const state = stateRef.current;
    state.gameState = 'PLAYING';
    setGameState('PLAYING');
    setIsPaused(false);
    state.isPaused = false;
    state.score = 0;
    state.lives = 5; // Start with 5 lives
    state.player.x = 0;
    state.player.z = 0;
    state.player.invulnTimer = 0;
    setScore(0);
    setLives(5);
    setEndingDialogIndex(0);
  };

  const handleResume = () => {
    playClick();
    setIsPaused(false);
  };

  // Virtual buttons / touch controller handlers
  const handleVirtualKeyDown = (key: 'w' | 'a' | 's' | 'd' | 'p' | 'o') => {
    stateRef.current.keys[key] = true;
  };

  const handleVirtualKeyUp = (key: 'w' | 'a' | 's' | 'd' | 'p' | 'o') => {
    stateRef.current.keys[key] = false;
  };

  return (
    <div className="w-full flex flex-col h-full bg-[#050505] relative rounded-2xl overflow-hidden border border-zinc-800 shadow-[0_0_50px_rgba(239,68,68,0.05)]">
      
      {/* Header Panel */}
      <div className="bg-zinc-950 p-4 border-b border-zinc-800 flex items-center justify-between z-20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-300 font-sans tracking-wide">
            <Gamepad2 className="w-4 h-4 text-red-500 animate-pulse" />
            <span>มิติด่านซ้าย (3D Adventure Arena)</span>
          </div>
          
          {/* Active stats display */}
          {gameState === 'PLAYING' && (
            <div className="flex items-center gap-5">
              <div className="text-xs text-zinc-400 font-sans">
                คะแนน: <span className="text-yellow-400 font-bold font-mono text-lg">{score}</span>
              </div>
              
              {/* Hearts Lives (up to 5) */}
              <div className="flex items-center gap-1.5 bg-zinc-900/60 px-2.5 py-1 rounded-lg border border-zinc-800">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Heart
                    key={i}
                    className={`w-3.5 h-3.5 transition-all duration-300 ${
                      i < lives ? 'text-red-500 fill-red-500 scale-110 drop-shadow-[0_0_4px_rgba(239,68,68,0.5)]' : 'text-zinc-800'
                    }`}
                  />
                ))}
                <span className="text-[10px] text-zinc-500 font-mono ml-1">{lives}/5 HP</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {gameState === 'PLAYING' && (
            <button
              id="pause-game-btn"
              onClick={() => { playClick(); setIsPaused(prev => !prev); }}
              className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-850 transition flex items-center gap-1 text-xs"
              title="Pause Game (ESC)"
            >
              <Pause className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Pause (ESC)</span>
            </button>
          )}

          <button
            id="toggle-guide-btn"
            onClick={() => { playClick(); setShowGuide(!showGuide); }}
            className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            title="คู่มือปุ่มบังคับ"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
          
          <button
            id="exit-game-canvas-btn"
            onClick={() => { playClick(); onExit(); }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-red-950/40 border border-zinc-800 hover:border-red-800/60 text-xs text-zinc-300 hover:text-red-400 transition"
          >
            <Home className="w-3.5 h-3.5" /> ย้อนกลับ
          </button>
        </div>
      </div>

      {/* Main Interactive ThreeJS Viewport Container */}
      <div ref={containerRef} className="flex-1 relative bg-black overflow-hidden flex flex-col justify-center">
        
        {/* Real canvas viewport */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block z-0" />

        {/* Boss HP bar Overlay */}
        {gameState === 'PLAYING' && bossHp !== null && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 w-full max-w-sm px-4">
            <div className="bg-zinc-950/90 border border-red-900/60 p-3 rounded-2xl shadow-2xl backdrop-blur-md">
              <div className="flex justify-between items-center mb-1.5 px-1">
                <span className="text-red-500 font-extrabold text-xs font-sans tracking-wider animate-pulse flex items-center gap-1">
                  💀 พญาอสูรผีตาโขน (BOSS GHOST)
                </span>
                <span className="text-zinc-400 text-[10px] font-mono">
                  HP: {bossHp} / {bossMaxHp || 15}
                </span>
              </div>
              <div className="h-3 bg-zinc-900 rounded-full p-[2px] overflow-hidden border border-zinc-800">
                <div 
                  className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-red-500 rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(239,68,68,0.6)]"
                  style={{ width: `${(bossHp / (bossMaxHp || 15)) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Loading Spinner */}
        {!isLoaded && (
          <div className="absolute inset-0 z-40 bg-zinc-950 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-12 h-12 border-4 border-t-red-500 border-r-transparent border-zinc-800 rounded-full animate-spin"></div>
            <p className="text-sm text-zinc-400 font-sans">กำลังอัญเชิญมิติด่านซ้าย ThreeJS...</p>
          </div>
        )}

        {/* READY / START OVERLAY */}
        {gameState === 'READY' && isLoaded && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/85 backdrop-blur-md p-6 text-center">
            <div className="w-20 h-20 bg-red-600/10 border border-red-500/30 rounded-full flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(239,68,68,0.2)] animate-pulse">
              <Ghost className="w-10 h-10 text-red-500" />
            </div>
            
            <h3 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-yellow-400 to-orange-500 mb-2 font-sans">
              มิติมนต์ตราผีตาโขน 3D
            </h3>
            
            <p className="text-sm text-zinc-300 max-w-md mb-8 leading-relaxed font-sans">
              ก้าวเข้าสู่สนามประลองมนตรา ขนาด 50x50 ชำระล้างวิญญาณป่าด้วยรอยยิ้มและการร่ายรำสุดระทึก!
              <br />สุ่มเก็บ <span className="text-red-400 font-semibold">"หน้ากากนำโชค"</span> เพื่อฟื้นฟูพลังชีวิตได้ตลอดเวลา
            </p>

            <button
              id="start-adventure-action-btn"
              onClick={handleStartGame}
              className="px-10 py-4 rounded-2xl bg-gradient-to-r from-red-600 to-yellow-600 hover:from-red-500 hover:to-yellow-500 text-white font-bold shadow-lg shadow-red-900/40 hover:shadow-yellow-800/40 transition transform hover:scale-105 duration-200 flex items-center gap-2.5"
            >
              <Play className="w-5 h-5 fill-white" /> เริ่มต้นผจญภัย
            </button>
          </div>
        )}

        {/* GAMEOVER OVERLAY */}
        {gameState === 'GAMEOVER' && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/95 backdrop-blur-md p-6 text-center">
            <div className="w-16 h-16 bg-red-600/10 border border-red-500/30 rounded-full flex items-center justify-center mb-4">
              <ShieldAlert className="w-8 h-8 text-red-500 animate-bounce" />
            </div>
            
            <h3 className="text-3xl font-bold text-red-500 mb-1 font-sans">
              พ่ายแพ้ต่อพลังวิญญาณป่า!
            </h3>
            <p className="text-sm text-zinc-400 mb-6 font-sans">
              คุณรวบรวมคะแนนความดีงามได้ <span className="text-yellow-400 font-bold text-lg font-mono">{score}</span> คะแนน
            </p>

            <div className="flex gap-4">
              <button
                id="replay-game-btn"
                onClick={handleRestart}
                className="px-6 py-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-white font-semibold transition flex items-center gap-2 text-sm"
              >
                <RotateCcw className="w-4 h-4 text-zinc-400" /> เล่นอีกครั้ง (Retry)
              </button>
              
              <button
                id="back-home-gameover-btn"
                onClick={() => { playClick(); onExit(); }}
                className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold transition text-sm"
              >
                กลับเมนูหลัก
              </button>
            </div>
          </div>
        )}

        {/* ENDING/VICTORY OVERLAY WITH RPG DIALOGUE */}
        {gameState === 'ENDING' && (
          <div className="absolute inset-0 z-10 flex flex-col justify-between p-6 bg-black/30 backdrop-blur-sm">
            {endingDialogIndex < 8 ? (
              // RPG Dialogue State
              <div className="flex flex-col justify-between h-full w-full pointer-events-none">
                {/* Top Spacer / Scenic Title */}
                <div className="text-center pt-4 select-none">
                  <span className="px-4 py-2 rounded-full bg-zinc-950/90 border border-amber-500/30 text-amber-400 text-xs font-bold tracking-wider uppercase animate-pulse shadow-lg backdrop-blur-md">
                    ✨ มิติป่าแห่งด่านซ้ายได้รับการชำระล้าง ✨
                  </span>
                </div>

                {/* RPG Dialogue UI Container (Interactions allowed) */}
                <div 
                  className="pointer-events-auto w-full max-w-2xl mx-auto bg-zinc-950/95 border-2 border-amber-500/50 rounded-3xl p-5 shadow-2xl backdrop-blur-lg flex flex-col sm:flex-row items-center gap-5 relative transform hover:scale-[1.01] transition-transform duration-200"
                  onClick={() => {
                    if (settings.enableSFX) playClick();
                    setEndingDialogIndex(prev => prev + 1);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Left Portrait: Player (ผู้กล้าผีตาโขน) */}
                  <div className={`flex flex-col items-center gap-1.5 transition-all duration-300 shrink-0 ${
                    dialogs[endingDialogIndex].side === 'left' 
                      ? 'scale-110 opacity-100' 
                      : 'scale-90 opacity-40 grayscale'
                  }`}>
                    <div 
                      className={`w-16 h-16 rounded-2xl border-2 ${
                        dialogs[endingDialogIndex].side === 'left' ? 'border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 'border-zinc-800'
                      } bg-zinc-900 overflow-hidden`}
                      style={{
                        backgroundImage: "url('https://res.cloudinary.com/dsucg33fv/image/upload/v1782439981/player_mask_fmn9yv.png')",
                        backgroundSize: '400% 400%',
                        backgroundPosition: '0% 0%', // Default idle frame
                      }}
                    />
                    <span className="text-[10px] text-amber-400 font-extrabold tracking-wide">ผู้กล้าตาโขน</span>
                  </div>

                  {/* Dialogue Bubble Text */}
                  <div className="flex-1 flex flex-col justify-center min-h-[70px] px-2 text-center sm:text-left">
                    <span className="text-xs font-black tracking-wider text-amber-500 mb-1 font-sans uppercase">
                      🗣️ {dialogs[endingDialogIndex].speaker}
                    </span>
                    <p className="text-sm text-zinc-100 font-medium leading-relaxed font-sans">
                      "{dialogs[endingDialogIndex].text}"
                    </p>
                  </div>

                  {/* Right Portrait: NPC (ผู้ใหญ่วิชัย) */}
                  <div className={`flex flex-col items-center gap-1.5 transition-all duration-300 shrink-0 ${
                    dialogs[endingDialogIndex].side === 'right' 
                      ? 'scale-110 opacity-100' 
                      : 'scale-90 opacity-40 grayscale'
                  }`}>
                    <div 
                      className={`w-16 h-16 rounded-2xl border-2 ${
                        dialogs[endingDialogIndex].side === 'right' ? 'border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.5)]' : 'border-zinc-800'
                      } bg-zinc-900 overflow-hidden`}
                      style={{
                        backgroundImage: "url('https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/npc1_pdraha.png')",
                        backgroundSize: '400% 200%',
                        backgroundPosition: '0% 0%', // First idle frame
                      }}
                    />
                    <span className="text-[10px] text-cyan-400 font-extrabold tracking-wide">ผู้ใหญ่วิชัย</span>
                  </div>

                  {/* Blinking Proceed Indicator */}
                  <div className="absolute bottom-2 right-4 text-[9px] text-zinc-500 animate-pulse font-mono">
                    คลิกเพื่ออ่านต่อ ({endingDialogIndex + 1}/8) ➔
                  </div>
                </div>
              </div>
            ) : (
              // Grand Finish / Final Screen State
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-zinc-950/95 backdrop-blur-lg p-6 text-center animate-fade-in">
                <div className="w-20 h-20 bg-cyan-500/10 border border-cyan-400/30 rounded-full flex items-center justify-center mb-5 shadow-[0_0_35px_rgba(6,182,212,0.35)] animate-pulse">
                  <Sparkles className="w-10 h-10 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
                </div>
                
                <h3 className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-yellow-300 to-emerald-400 mb-2 font-sans tracking-tight">
                  FINISH!
                </h3>
                
                <p className="text-sm text-zinc-300 max-w-md mb-8 leading-relaxed font-sans">
                  ท่านกอบกู้ความสงบสุขกลับคืนสู่ดินแดนศิลปะวัฒนธรรมด่านซ้ายได้อย่างบริบูรณ์! หน้ากากศักดิ์สิทธิ์จะคุ้มครองดินแดนนี้สืบไป
                </p>

                <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5 mb-8 w-full max-w-xs space-y-3 font-sans shadow-xl">
                  <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                    <span className="text-zinc-400 text-xs">คะแนนที่ทำได้:</span>
                    <span className="text-yellow-400 font-extrabold text-xl font-mono">{score}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-400 text-xs">โบนัสผู้ชนะพญาอสูร:</span>
                    <span className="text-cyan-400 font-bold text-sm font-mono">+150 หน้ากากแดง</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    id="victory-replay-btn"
                    onClick={handleRestart}
                    className="px-8 py-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-white font-bold transition flex items-center justify-center gap-2 text-sm transform hover:scale-105 duration-200"
                  >
                    <RotateCcw className="w-4 h-4 text-zinc-400" /> ผจญภัยอีกรอบ
                  </button>
                  
                  <button
                    id="victory-back-home-btn"
                    onClick={() => { playClick(); onExit(); }}
                    className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-zinc-950 font-black shadow-lg shadow-cyan-950/40 hover:shadow-cyan-400/20 transition transform hover:scale-105 duration-200 text-sm"
                  >
                    กลับเมนูหลักด่านซ้าย
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PAUSE OVERLAY */}
        {isPaused && gameState === 'PLAYING' && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md p-6 text-center">
            <div className="w-16 h-16 bg-yellow-500/10 border border-yellow-500/30 rounded-full flex items-center justify-center mb-4">
              <Pause className="w-8 h-8 text-yellow-500 animate-pulse" />
            </div>
            
            <h3 className="text-3xl font-bold text-yellow-500 mb-2 font-sans">
              หยุดเกมชั่วคราว (GAME PAUSED)
            </h3>
            <p className="text-sm text-zinc-400 mb-8 font-sans">
              กดปุ่มด้านล่าง หรือกด <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-white font-mono text-xs">ESC</kbd> เพื่อเล่นต่อ
            </p>

            <div className="flex gap-4">
              <button
                id="resume-paused-btn"
                onClick={handleResume}
                className="px-6 py-3 rounded-xl bg-yellow-500 hover:bg-yellow-600 text-black font-bold transition text-sm"
              >
                ดำเนินการต่อ (Resume)
              </button>
              
              <button
                id="back-home-paused-btn"
                onClick={() => { playClick(); onExit(); }}
                className="px-6 py-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-white font-semibold transition text-sm"
              >
                ย้อนกลับเมนูหลัก
              </button>
            </div>
          </div>
        )}

        {/* Control bindings Guide banner */}
        {showGuide && gameState === 'PLAYING' && (
          <div className="absolute top-4 left-4 bg-zinc-950/95 border border-zinc-800/85 rounded-2xl p-4 max-w-xs text-xs text-zinc-300 space-y-3 shadow-2xl backdrop-blur-md z-10 font-sans">
            <div className="font-bold text-yellow-500 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                คู่มือการบังคับ 3D Arena
              </span>
              <button onClick={() => setShowGuide(false)} className="text-zinc-500 hover:text-white px-1">ปิด</button>
            </div>
            <div className="space-y-2 font-mono">
              <div className="flex justify-between">
                <span>เคลื่อนที่ (8 ทิศ):</span>
                <span className="text-white font-bold bg-zinc-800 px-1.5 py-0.5 rounded text-[11px]">WASD / Arrow Keys</span>
              </div>
              <div className="flex justify-between">
                <span>โจมตี / ต่อย (P):</span>
                <span className="text-red-400 font-bold bg-zinc-800 px-1.5 py-0.5 rounded text-[11px]">ปุ่ม P</span>
              </div>
              <div className="flex justify-between">
                <span>ร่ายรำสร้างสกิล (O):</span>
                <span className="text-yellow-400 font-bold bg-zinc-800 px-1.5 py-0.5 rounded text-[11px]">ปุ่ม O</span>
              </div>
              <div className="flex justify-between">
                <span>หยุดเกมชั่วคราว:</span>
                <span className="text-zinc-400 font-bold bg-zinc-800 px-1.5 py-0.5 rounded text-[11px]">ปุ่ม ESC</span>
              </div>
            </div>
            <div className="border-t border-zinc-900 pt-2 text-[10px] text-zinc-500 leading-tight space-y-1">
              <p>• สกิลร่ายรำ (O) จะชำระล้างวิญญาณรอบตัวเป็นวงกว้าง (คูลดาวน์ 5s)</p>
              <p>• วิ่งเหยียบ <span className="text-emerald-400 font-semibold">"ต้นหญ้า"</span> เพื่อสร้างความยืดหยุ่นให้แผ่นดิน</p>
              <p>• วิ่งเก็บ <span className="text-red-400 font-semibold">"หน้ากากนำโชค"</span> สีแดงบนพื้นเพื่อฟื้นพลังชีวิต!</p>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM ON-SCREEN BLACK VIRTUAL PANEL (ปุ่มตัวละครหน้าจอสีดำ) */}
      {settings.showOnScreenButtons && gameState === 'PLAYING' && (
        <div 
          id="virtual-controls-panel"
          className="bg-black border-t border-zinc-900 p-4 md:p-6 flex items-center justify-between z-20"
        >
          {/* 8-directional D-PAD touch emulator */}
          <div className="flex gap-2">
            <div className="grid grid-cols-3 gap-1 bg-zinc-950 p-2.5 rounded-2xl border border-zinc-900 shadow-inner">
              <div></div>
              <button
                id="touch-btn-up"
                onMouseDown={() => handleVirtualKeyDown('w')}
                onMouseUp={() => handleVirtualKeyUp('w')}
                onTouchStart={(e) => { e.preventDefault(); handleVirtualKeyDown('w'); }}
                onTouchEnd={(e) => { e.preventDefault(); handleVirtualKeyUp('w'); }}
                className="w-12 h-12 rounded-xl bg-zinc-900 active:bg-zinc-800 border border-zinc-800 active:border-zinc-700 text-zinc-300 active:text-white flex items-center justify-center transition font-bold select-none text-sm"
              >
                ▲
              </button>
              <div></div>

              <button
                id="touch-btn-left"
                onMouseDown={() => handleVirtualKeyDown('a')}
                onMouseUp={() => handleVirtualKeyUp('a')}
                onTouchStart={(e) => { e.preventDefault(); handleVirtualKeyDown('a'); }}
                onTouchEnd={(e) => { e.preventDefault(); handleVirtualKeyUp('a'); }}
                className="w-12 h-12 rounded-xl bg-zinc-900 active:bg-zinc-800 border border-zinc-800 active:border-zinc-700 text-zinc-300 active:text-white flex items-center justify-center transition font-bold select-none text-sm"
              >
                ◀
              </button>
              <div className="w-12 h-12 flex items-center justify-center text-zinc-700 font-mono text-[9px] select-none">8-DIR</div>
              <button
                id="touch-btn-right"
                onMouseDown={() => handleVirtualKeyDown('d')}
                onMouseUp={() => handleVirtualKeyUp('d')}
                onTouchStart={(e) => { e.preventDefault(); handleVirtualKeyDown('d'); }}
                onTouchEnd={(e) => { e.preventDefault(); handleVirtualKeyUp('d'); }}
                className="w-12 h-12 rounded-xl bg-zinc-900 active:bg-zinc-800 border border-zinc-800 active:border-zinc-700 text-zinc-300 active:text-white flex items-center justify-center transition font-bold select-none text-sm"
              >
                ▶
              </button>

              <div></div>
              <button
                id="touch-btn-down"
                onMouseDown={() => handleVirtualKeyDown('s')}
                onMouseUp={() => handleVirtualKeyUp('s')}
                onTouchStart={(e) => { e.preventDefault(); handleVirtualKeyDown('s'); }}
                onTouchEnd={(e) => { e.preventDefault(); handleVirtualKeyUp('s'); }}
                className="w-12 h-12 rounded-xl bg-zinc-900 active:bg-zinc-800 border border-zinc-800 active:border-zinc-700 text-zinc-300 active:text-white flex items-center justify-center transition font-bold select-none text-sm"
              >
                ▼
              </button>
              <div></div>
            </div>
          </div>

          {/* Core Cooldown meter indicator */}
          <div className="hidden sm:flex flex-col items-center gap-1">
            <span className="text-[10px] text-zinc-500 font-sans uppercase tracking-widest font-semibold">สกิลร่ายรำศักดิ์สิทธิ์</span>
            <div className="h-2 w-32 bg-zinc-950 rounded-full overflow-hidden border border-zinc-900 p-[1px]">
              <div 
                className={`h-full rounded-full transition-all duration-300 ${skillCooldown > 0 ? 'bg-orange-500' : 'bg-yellow-400 animate-pulse'}`}
                style={{ width: `${skillCooldown > 0 ? ((5 - skillCooldown) / 5) * 100 : 100}%` }}
              />
            </div>
            <span className="text-[10px] text-zinc-500 font-mono">
              {skillCooldown > 0 ? `ติดคูลดาวน์ ${skillCooldown}s` : 'สกิลร่ายรำพร้อมร่าย!'}
            </span>
          </div>

          {/* Action button triggers for P and O keys */}
          <div className="flex gap-3">
            {/* Action P: Attack / Punch */}
            <button
              id="touch-btn-attack"
              onMouseDown={() => handleVirtualKeyDown('p')}
              onMouseUp={() => handleVirtualKeyUp('p')}
              onTouchStart={(e) => { e.preventDefault(); handleVirtualKeyDown('p'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleVirtualKeyUp('p'); }}
              className="w-16 h-16 rounded-2xl bg-zinc-950 border border-red-800 active:bg-red-900/60 text-red-500 active:text-white flex flex-col items-center justify-center transition font-semibold select-none shadow-lg shadow-red-950/10"
            >
              <span className="text-xs font-sans">ต่อย/ตี</span>
              <span className="text-[10px] font-mono text-zinc-400 mt-0.5">P</span>
            </button>

            {/* Action O: Dance skill */}
            <button
              id="touch-btn-dance"
              onMouseDown={() => handleVirtualKeyDown('o')}
              onMouseUp={() => handleVirtualKeyUp('o')}
              onTouchStart={(e) => { e.preventDefault(); handleVirtualKeyDown('o'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleVirtualKeyUp('o'); }}
              className={`w-16 h-16 rounded-2xl border active:bg-yellow-900/40 flex flex-col items-center justify-center transition font-semibold select-none shadow-lg ${
                skillCooldown > 0
                  ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed'
                  : 'bg-zinc-950 border-yellow-700 text-yellow-500 active:text-white'
              }`}
              disabled={skillCooldown > 0}
            >
              <span className="text-xs font-sans">เต้น/สกิล</span>
              <span className="text-[10px] font-mono text-zinc-400 mt-0.5">{skillCooldown > 0 ? `${skillCooldown}s` : 'O'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
