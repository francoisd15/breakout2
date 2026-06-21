const FIELD_WIDTH = 16;
const FIELD_HEIGHT = 20;
const PADDLE_SPEED = 0.4;
const BALL_BASE_SPEED = 0.18;
const MAX_LEVEL = 5;

class Game {
  constructor() {
    this.state = GameState.START;
    this.score = 0;
    this.lives = 3;
    this.level = 1;

    this.balls = [];
    this.bricks = [];
    this.particles = [];
    this.powerUps = [];
    this.powerUpTimerIds = [];

    this.mouseX = 0;
    this.keys = { left: false, right: false };

    this.ballSpeed = BALL_BASE_SPEED;
    this.ballOnPaddle = true;

    this.init();
    this.setupEventListeners();
    this.animate();
  }

  init() {
    const { scene, camera, renderer } = createScene();
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;

    setupLighting(this.scene);
    createPlayField(this.scene);

    const { paddle, paddleGlow } = createPaddle(this.scene);
    this.paddle = paddle;
    this.paddleGlow = paddleGlow;

    const ball = createBall(this.scene, this.ballSpeed);
    this.balls = [ball];

    this.bricks = createBricks(this.scene);

    showOverlay();
  }

  setupEventListeners() {
    document.addEventListener("mousemove", (e) => {
      const normalizedX = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseX = normalizedX * (FIELD_WIDTH / 2 - 1.5);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") this.keys.left = true;
      if (e.key === "ArrowRight" || e.key === "d") this.keys.right = true;
      if (e.key === "Escape") this.togglePause();
    });

    document.addEventListener("keyup", (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") this.keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d") this.keys.right = false;
    });

    document.addEventListener("click", () => {
      if (this.state === GameState.START) {
        this.startGame();
      } else if (this.state === GameState.PLAYING && this.ballOnPaddle) {
        this.launchBall();
      } else if (
        this.state === GameState.GAME_OVER ||
        this.state === GameState.VICTORY
      ) {
        this.restartGame();
      }
    });

    window.addEventListener("resize", () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    document.getElementById("startBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      if (this.state === GameState.START) {
        this.startGame();
      }
    });
  }

  startGame() {
    this.state = GameState.PLAYING;
    this.score = 0;
    this.lives = 3;
    this.level = 1;
    this.ballSpeed = BALL_BASE_SPEED;
    AudioManager.init();

    hideOverlay();
    showTopBar();
    showControlsHint();

    this.updateUI();
    showLevelIndicator(this.level);
  }

  restartGame() {
    this.balls.forEach((ball) => this.scene.remove(ball));
    this.balls = [];
    this.particles.forEach((p) => this.scene.remove(p));
    this.particles = [];
    this.powerUps.forEach((p) => this.scene.remove(p));
    this.powerUps = [];

    this.powerUpTimerIds.forEach((id) => {
      clearTimeout(id);
      clearInterval(id);
    });
    this.powerUpTimerIds = [];

    if (this.paddle) {
      this.scene.remove(this.paddle);
    }

    const { paddle, paddleGlow } = createPaddle(this.scene);
    this.paddle = paddle;
    this.paddleGlow = paddleGlow;

    const ball = createBall(this.scene, this.ballSpeed);
    this.balls = [ball];

    this.bricks = createBricks(this.scene);

    hidePowerUpIndicator();
    this.startGame();
  }

  launchBall() {
    if (this.balls.length === 0) return;

    const ball = this.balls[0];
    const angle = ((Math.random() - 0.5) * Math.PI) / 3;
    ball.userData.velocity.set(
      Math.sin(angle) * this.ballSpeed,
      Math.cos(angle) * this.ballSpeed,
      0,
    );
    this.ballOnPaddle = false;
  }

  togglePause() {
    if (this.state === GameState.PLAYING) {
      this.state = GameState.PAUSED;
      showPauseOverlay();
    } else if (this.state === GameState.PAUSED) {
      this.state = GameState.PLAYING;
      hidePauseOverlay();
    }
  }

  update() {
    if (this.state !== GameState.PLAYING) return;

    this.updatePaddle();
    this.updateBalls();
    updatePowerUps(this.powerUps, this.scene);
    updateParticles(this.particles, this.scene);
    this.checkBrickCollisions();
    this.checkPowerUpCollisions();
  }

  updatePaddle() {
    let targetX = this.mouseX;

    if (this.keys.left) {
      targetX = this.paddle.position.x - PADDLE_SPEED;
    } else if (this.keys.right) {
      targetX = this.paddle.position.x + PADDLE_SPEED;
    }

    this.paddle.position.x += (targetX - this.paddle.position.x) * 0.15;

    const maxX = FIELD_WIDTH / 2 - 1.5;
    this.paddle.position.x = Math.max(
      -maxX,
      Math.min(maxX, this.paddle.position.x),
    );

    if (this.ballOnPaddle && this.balls.length > 0) {
      this.balls[0].position.x = this.paddle.position.x;
    }
  }

  updateBalls() {
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const ball = this.balls[i];

      if (ball.userData.velocity.length() === 0) continue;

      ball.position.add(ball.userData.velocity);

      checkWallCollisions(ball, FIELD_WIDTH, 10);

      if (
        ball.userData.velocity.y < 0 &&
        checkPaddleCollision(ball, this.paddle)
      ) {
        this.flashPaddle();
      }

      if (ball.position.y < -12) {
        this.scene.remove(ball);
        this.balls.splice(i, 1);

        if (this.balls.length === 0) {
          this.loseLife();
        }
      }

      updateBallTrail(ball);
    }
  }

  flashPaddle() {
    AudioManager.playHit();
    this.paddle.material.emissiveIntensity = 0.8;
    setTimeout(() => {
      this.paddle.material.emissiveIntensity = 0.2;
    }, 100);
  }

  checkBrickCollisions() {
    for (let i = this.bricks.length - 1; i >= 0; i--) {
      const brick = this.bricks[i];

      for (const ball of this.balls) {
        if (ball.userData.velocity.length() === 0) continue;

        if (ballBrickCollision(ball, brick)) {
          AudioManager.playBreak();
          this.scene.remove(brick);
          this.bricks.splice(i, 1);

          this.score += brick.userData.points;
          this.updateUI();

          const newParticles = spawnParticles(
            this.scene,
            brick.position,
            brick.userData.color,
          );
          this.particles.push(...newParticles);

          if (Math.random() < 0.15) {
            const pu = spawnPowerUp(this.scene, brick.position);
            this.powerUps.push(pu);
          }

          if (this.bricks.length === 0) {
            this.nextLevel();
          }

          break;
        }
      }
    }
  }

  checkPowerUpCollisions() {
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const powerUp = this.powerUps[i];

      if (checkPowerUpCollision(powerUp, this.paddle)) {
        this.applyPowerUp(powerUp.userData.type);
        this.scene.remove(powerUp);
        this.powerUps.splice(i, 1);
      }
    }
  }

  applyPowerUp(type) {
    AudioManager.playPowerUp();
    switch (type) {
      case "multi":
        this.multiBall();
        break;
      case "expand":
        this.expandPaddle();
        break;
      case "slow":
        this.slowBall();
        break;
    }
  }

  multiBall() {
    if (this.balls.length === 0) return;

    const originalBall = this.balls[0];
    for (let i = 0; i < 2; i++) {
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * this.ballSpeed * 2,
        originalBall.userData.velocity.y > 0 ? this.ballSpeed : -this.ballSpeed,
        0,
      );
      const ball = createMultiBallMesh(
        this.scene,
        originalBall.position,
        this.ballSpeed,
        vel,
      );
      this.balls.push(ball);
    }
  }

  expandPaddle() {
    this.paddle.scale.x = 1.5;
    const timerId = showPowerUpIndicator("EXPAND PADDLE", COLORS.green, 10);
    this.powerUpTimerIds.push(timerId);

    const timer = setTimeout(() => {
      this.paddle.scale.x = 1;
    }, 10000);
    this.powerUpTimerIds.push(timer);
  }

  slowBall() {
    this.balls.forEach((ball) => {
      ball.userData.velocity.multiplyScalar(0.7);
    });
    const timerId = showPowerUpIndicator("SLOW BALL", COLORS.orange, 8);
    this.powerUpTimerIds.push(timerId);

    const timer = setTimeout(() => {
      this.balls.forEach((ball) => {
        ball.userData.velocity.divideScalar(0.7);
      });
    }, 8000);
    this.powerUpTimerIds.push(timer);
  }

  loseLife() {
    this.lives--;
    this.updateUI();

    if (this.lives <= 0) {
      this.gameOver();
    } else {
      this.state = GameState.LIFE_LOST;
      showFlashMessage("LIFE LOST");

      setTimeout(() => {
        const ball = createBall(this.scene, this.ballSpeed);
        this.balls = [ball];
        this.ballOnPaddle = true;
        this.state = GameState.PLAYING;
      }, 1500);
    }
  }

  gameOver() {
    this.state = GameState.GAME_OVER;
    AudioManager.playGameOver();
    hideTopBar();
    hideControlsHint();
    hidePowerUpIndicator();

    this.powerUpTimerIds.forEach((id) => {
      clearTimeout(id);
      clearInterval(id);
    });
    this.powerUpTimerIds = [];

    setModalContent(`
            <div class="modal-title">GAME OVER</div>
            <div class="modal-score-label">Final Score</div>
            <div class="modal-score">${this.score}</div>
            <button class="btn" id="restartBtn">Play Again</button>
        `);
    showOverlay();

    document
      .getElementById("restartBtn")
      .addEventListener("click", () => this.restartGame());
  }

  nextLevel() {
    this.level++;

    if (this.level > MAX_LEVEL) {
      this.victory();
      return;
    }

    showLevelIndicator(this.level);
    this.ballSpeed = BALL_BASE_SPEED * (1 + (this.level - 1) * 0.15);

    this.balls.forEach((ball) => this.scene.remove(ball));
    this.balls = [];

    const ball = createBall(this.scene, this.ballSpeed);
    this.balls = [ball];
    this.ballOnPaddle = true;

    clearBricks(this.scene, this.bricks);
    this.bricks = createBricks(this.scene);

    this.updateUI();
  }

  victory() {
    this.state = GameState.VICTORY;
    hideTopBar();
    hideControlsHint();
    hidePowerUpIndicator();

    this.powerUpTimerIds.forEach((id) => {
      clearTimeout(id);
      clearInterval(id);
    });
    this.powerUpTimerIds = [];

    setModalContent(`
            <div class="modal-title">VICTORY</div>
            <div class="modal-subtitle">You conquered all levels!</div>
            <div class="modal-score-label">Final Score</div>
            <div class="modal-score">${this.score}</div>
            <button class="btn" id="restartBtn">Play Again</button>
        `);
    showOverlay();

    document
      .getElementById("restartBtn")
      .addEventListener("click", () => this.restartGame());
  }

  updateUI() {
    updateScore(this.score);
    updateLevel(this.level);
    updateLives(this.lives);
  }

  render() {
    this.paddleGlow.material.opacity =
      0.1 + Math.sin(Date.now() * 0.003) * 0.05;

    this.bricks.forEach((brick, i) => {
      brick.material.emissiveIntensity =
        0.1 + Math.sin(Date.now() * 0.003 + i * 0.5) * 0.08;
    });

    this.renderer.render(this.scene, this.camera);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.update();
    this.render();
  }
}

// Entry point
const game = new Game();
window.game = game; // expose for dev console
