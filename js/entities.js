function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.background);

  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000,
  );
  camera.position.set(0, 6, 18);
  camera.lookAt(0, -2, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas: document.getElementById("gameCanvas"),
    antialias: true,
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  return { scene, camera, renderer };
}

function setupLighting(scene) {
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(5, 10, 7);
  scene.add(directionalLight);

  const pointLight1 = new THREE.PointLight(0x00ffff, 0.5, 50);
  pointLight1.position.set(-8, 5, 5);
  scene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(0xff00aa, 0.5, 50);
  pointLight2.position.set(8, 5, 5);
  scene.add(pointLight2);
}

function createPlayField(scene) {
  const gridHelper = new THREE.GridHelper(20, 20, 0x333355, 0x222244);
  gridHelper.position.y = -10;
  scene.add(gridHelper);

  const boundaryMaterial = new THREE.LineBasicMaterial({
    color: 0x00ffff,
    transparent: true,
    opacity: 0.3,
  });

  const leftWallGeom = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-8, -10, 0),
    new THREE.Vector3(-8, 10, 0),
  ]);
  scene.add(new THREE.Line(leftWallGeom, boundaryMaterial));

  const rightWallGeom = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(8, -10, 0),
    new THREE.Vector3(8, 10, 0),
  ]);
  scene.add(new THREE.Line(rightWallGeom, boundaryMaterial));

  const topWallGeom = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-8, 10, 0),
    new THREE.Vector3(8, 10, 0),
  ]);
  scene.add(new THREE.Line(topWallGeom, boundaryMaterial));
}

function createPaddle(scene) {
  const geometry = new THREE.BoxGeometry(3, 0.5, 1);
  const material = new THREE.MeshPhysicalMaterial({
    color: COLORS.primary,
    metalness: 0.8,
    roughness: 0.2,
    emissive: COLORS.primary,
    emissiveIntensity: 0.2,
  });

  const paddle = new THREE.Mesh(geometry, material);
  paddle.position.set(0, -8, 0);
  scene.add(paddle);

  const glowGeom = new THREE.BoxGeometry(3.2, 0.7, 1.2);
  const glowMat = new THREE.MeshBasicMaterial({
    color: COLORS.primary,
    transparent: true,
    opacity: 0.15,
  });
  const paddleGlow = new THREE.Mesh(glowGeom, glowMat);
  paddle.add(paddleGlow);

  return { paddle, paddleGlow };
}

function createBall(scene, ballSpeed) {
  const geometry = new THREE.SphereGeometry(0.3, 32, 32);
  const material = new THREE.MeshPhysicalMaterial({
    color: COLORS.white,
    metalness: 0.1,
    roughness: 0.1,
    emissive: COLORS.cyan,
    emissiveIntensity: 0.5,
  });

  const ball = new THREE.Mesh(geometry, material);
  ball.position.set(0, -7, 0);
  ball.userData = {
    velocity: new THREE.Vector3(0, 0, 0),
    speed: ballSpeed,
    trail: [],
  };

  scene.add(ball);

  const glowGeom = new THREE.SphereGeometry(0.4, 16, 16);
  const glowMat = new THREE.MeshBasicMaterial({
    color: COLORS.cyan,
    transparent: true,
    opacity: 0.3,
  });
  const glow = new THREE.Mesh(glowGeom, glowMat);
  ball.add(glow);

  return ball;
}

function createBricks(scene) {
  const bricks = [];

  const cols = 10;
  const rows = 6;
  const brickWidth = 1.4;
  const brickHeight = 0.6;
  const brickDepth = 0.8;
  const gap = 0.15;

  const startX = -(cols * (brickWidth + gap)) / 2 + brickWidth / 2;
  const startY = 6;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const geometry = new THREE.BoxGeometry(
        brickWidth,
        brickHeight,
        brickDepth,
      );
      const color = BRICK_COLORS[row % BRICK_COLORS.length];

      const material = new THREE.MeshPhysicalMaterial({
        color: color,
        metalness: 0.5,
        roughness: 0.3,
        emissive: color,
        emissiveIntensity: 0.15,
      });

      const brick = new THREE.Mesh(geometry, material);
      brick.position.set(
        startX + col * (brickWidth + gap),
        startY - row * (brickHeight + gap),
        0,
      );
      brick.userData = {
        row: row,
        col: col,
        color: color,
        points: (rows - row) * 10,
      };

      bricks.push(brick);
      scene.add(brick);
    }
  }

  return bricks;
}

function clearBricks(scene, bricks) {
  bricks.forEach((brick) => scene.remove(brick));
}

function spawnParticles(scene, position, color) {
  const count = 12;
  const particles = [];
  for (let i = 0; i < count; i++) {
    const geometry = new THREE.BoxGeometry(0.15, 0.15, 0.15);
    const material = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 1,
    });
    const particle = new THREE.Mesh(geometry, material);
    particle.position.copy(position);
    particle.userData = {
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.4,
        (Math.random() - 0.5) * 0.4,
        (Math.random() - 0.5) * 0.2,
      ),
      life: 1,
    };
    particles.push(particle);
    scene.add(particle);
  }
  return particles;
}

function spawnPowerUp(scene, position) {
  const types = ["multi", "expand", "slow"];
  const type = types[Math.floor(Math.random() * types.length)];

  let color;
  switch (type) {
    case "multi":
      color = COLORS.cyan;
      break;
    case "expand":
      color = COLORS.green;
      break;
    case "slow":
      color = COLORS.orange;
      break;
  }

  const geometry = new THREE.SphereGeometry(0.3, 16, 16);
  const material = new THREE.MeshBasicMaterial({
    color: color,
    transparent: true,
    opacity: 0.8,
  });
  const powerUp = new THREE.Mesh(geometry, material);
  powerUp.position.copy(position);
  powerUp.userData = {
    type: type,
    velocity: new THREE.Vector3(0, -0.05, 0),
  };

  scene.add(powerUp);
  return powerUp;
}

function createMultiBallMesh(scene, position, ballSpeed, velocity) {
  const geometry = new THREE.SphereGeometry(0.3, 32, 32);
  const material = new THREE.MeshPhysicalMaterial({
    color: COLORS.white,
    metalness: 0.1,
    roughness: 0.1,
    emissive: COLORS.cyan,
    emissiveIntensity: 0.5,
  });
  const ball = new THREE.Mesh(geometry, material);
  ball.position.copy(position);
  ball.userData = {
    velocity: velocity.clone(),
    speed: ballSpeed,
    trail: [],
  };

  const glowGeom = new THREE.SphereGeometry(0.4, 16, 16);
  const glowMat = new THREE.MeshBasicMaterial({
    color: COLORS.cyan,
    transparent: true,
    opacity: 0.3,
  });
  ball.add(new THREE.Mesh(glowGeom, glowMat));

  scene.add(ball);
  return ball;
}
