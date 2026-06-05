function checkWallCollisions(ball, fieldWidth, topY) {
  const halfWidth = fieldWidth / 2 - 0.3;

  // Left/Right walls
  if (ball.position.x < -halfWidth) {
    ball.position.x = -halfWidth;
    ball.userData.velocity.x *= -1;
  } else if (ball.position.x > halfWidth) {
    ball.position.x = halfWidth;
    ball.userData.velocity.x *= -1;
  }

  // Top wall
  if (ball.position.y > topY) {
    ball.position.y = topY;
    ball.userData.velocity.y *= -1;
  }
}

function checkPaddleCollision(ball, paddle) {
  if (ball.userData.velocity.y >= 0) return false;

  const paddleTop = paddle.position.y + 0.25;
  const paddleBottom = paddle.position.y - 0.25;

  if (ball.position.y > paddleTop || ball.position.y < paddleBottom)
    return false;
  if (Math.abs(ball.position.x - paddle.position.x) >= 1.6) return false;

  // Calculate bounce angle based on hit position
  const hitPos = (ball.position.x - paddle.position.x) / 1.5;
  const angle = hitPos * (Math.PI / 3); // Max 60 degrees
  const speed = ball.userData.velocity.length();

  ball.userData.velocity.x = Math.sin(angle) * speed;
  ball.userData.velocity.y = Math.cos(angle) * speed;
  ball.position.y = paddleTop;

  return true;
}

function ballBrickCollision(ball, brick) {
  const brickPos = brick.position;
  const brickSize = new THREE.Vector3(1.4, 0.6, 0.8).multiplyScalar(0.5);
  const ballRadius = 0.3;

  const closestX = Math.max(
    brickPos.x - brickSize.x,
    Math.min(ball.position.x, brickPos.x + brickSize.x),
  );
  const closestY = Math.max(
    brickPos.y - brickSize.y,
    Math.min(ball.position.y, brickPos.y + brickSize.y),
  );
  const closestZ = Math.max(
    brickPos.z - brickSize.z,
    Math.min(ball.position.z, brickPos.z + brickSize.z),
  );

  const distX = ball.position.x - closestX;
  const distY = ball.position.y - closestY;
  const distZ = ball.position.z - closestZ;

  const distSq = distX * distX + distY * distY + distZ * distZ;

  if (distSq < ballRadius * ballRadius) {
    const overlapX = ballRadius - Math.abs(distX);
    const overlapY = ballRadius - Math.abs(distY);

    if (overlapX < overlapY) {
      ball.userData.velocity.x *= -1;
      ball.position.x += (distX > 0 ? 1 : -1) * overlapX;
    } else {
      ball.userData.velocity.y *= -1;
      ball.position.y += (distY > 0 ? 1 : -1) * overlapY;
    }

    return true;
  }
  return false;
}

function updateParticles(particles, scene) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const particle = particles[i];
    particle.position.add(particle.userData.velocity);
    particle.userData.velocity.y -= 0.01;
    particle.userData.life -= 0.03;
    particle.material.opacity = particle.userData.life;
    particle.rotation.x += 0.1;
    particle.rotation.y += 0.1;

    if (particle.userData.life <= 0) {
      scene.remove(particle);
      particles.splice(i, 1);
    }
  }
}

function updatePowerUps(powerUps, scene) {
  for (let i = powerUps.length - 1; i >= 0; i--) {
    const powerUp = powerUps[i];
    powerUp.position.add(powerUp.userData.velocity);
    powerUp.rotation.y += 0.05;

    if (powerUp.position.y < -12) {
      scene.remove(powerUp);
      powerUps.splice(i, 1);
    }
  }
}

function checkPowerUpCollision(powerUp, paddle) {
  return (
    powerUp.position.y < paddle.position.y + 0.3 &&
    powerUp.position.y > paddle.position.y - 0.5 &&
    Math.abs(powerUp.position.x - paddle.position.x) < 2
  );
}

function updateBallTrail(ball) {
  ball.userData.trail.unshift(ball.position.clone());
  if (ball.userData.trail.length > 8) {
    ball.userData.trail.pop();
  }
}
