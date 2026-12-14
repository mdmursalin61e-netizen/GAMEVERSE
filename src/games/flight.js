import { background, rounded, text, drawProgress, clamp, rand } from "./draw.js";

const WIDTH = 960;
const HEIGHT = 540;
const FLIGHT_SECONDS = 45;
const JET_X = 238;
const MIN_ALTITUDE = 148;
const MAX_ALTITUDE = 446;

const bn = (value, decimals = 0) => {
  const fixed = Number(value).toFixed(decimals);
  return fixed.replace(/[0-9]/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)]);
};

function makeCloudLayer(count, minY, maxY, minScale, maxScale, alpha) {
  return Array.from({ length: count }, (_, index) => ({
    x: (index / count) * (WIDTH + 180) + rand(-60, 60),
    y: rand(minY, maxY),
    scale: rand(minScale, maxScale),
    alpha,
    drift: rand(0.84, 1.16),
  }));
}

function addBurst(target, x, y, count, color, speed = 170) {
  for (let index = 0; index < count; index += 1) {
    const angle = rand(0, Math.PI * 2);
    const velocity = rand(speed * 0.35, speed);
    target.push({
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      radius: rand(1.8, 4.2),
      life: rand(0.35, 0.85),
      maxLife: 0,
      color,
    });
    target[target.length - 1].maxLife = target[target.length - 1].life;
  }
}

export function createGame() {
  let elapsed = 0;
  let flightTime = 0;
  let y = 322;
  let targetY = 322;
  let previousY = y;
  let tilt = 0;
  let score = 0;
  let shields = 3;
  let distanceNm = 0;
  let waypoints = 0;
  let collectedStars = 0;
  let combo = 0;
  let invulnerable = 0;
  let impactFlash = 0;
  let waypointClock = 0;
  let stormClock = 0;
  let starClock = 0;
  let trailClock = 0;

  const stars = Array.from({ length: 54 }, () => ({
    x: rand(0, WIDTH),
    y: rand(100, HEIGHT - 45),
    radius: rand(0.7, 2.2),
    depth: rand(0.12, 0.72),
    phase: rand(0, Math.PI * 2),
  }));

  const farClouds = makeCloudLayer(7, 145, 410, 0.72, 1.24, 0.16);
  const midClouds = makeCloudLayer(6, 175, 435, 0.82, 1.34, 0.25);
  const nearClouds = makeCloudLayer(5, 225, 458, 0.86, 1.42, 0.36);

  const waypointsList = [];
  const storms = [];
  const pickups = [];
  const particles = [];

  const spawnWaypoint = () => {
    waypointsList.push({
      x: WIDTH + 80,
      y: rand(168, 430),
      phase: rand(0, Math.PI * 2),
      radius: rand(30, 38),
      collected: false,
    });
  };

  const spawnStorm = () => {
    storms.push({
      x: WIDTH + 110,
      y: rand(170, 420),
      radius: rand(38, 57),
      phase: rand(0, Math.PI * 2),
      hit: false,
    });
  };

  const spawnStar = () => {
    pickups.push({
      x: WIDTH + 70,
      y: rand(170, 430),
      phase: rand(0, Math.PI * 2),
      collected: false,
    });
  };

  const moveClouds = (clouds, dt, factor) => {
    clouds.forEach((cloud) => {
      cloud.x -= (208 + Math.min(115, flightTime * 2)) * dt * factor * cloud.drift;
      if (cloud.x < -190) {
        cloud.x = WIDTH + rand(40, 230);
        cloud.y = rand(145, 455);
        cloud.scale = rand(0.76, 1.4);
      }
    });
  };

  const updateParticles = (dt) => {
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= Math.max(0, 1 - dt * 1.8);
      particle.vy *= Math.max(0, 1 - dt * 1.8);
      particle.life -= dt;
      if (particle.life <= 0) particles.splice(index, 1);
    }
  };

  return {
    canvasSize: { width: WIDTH, height: HEIGHT },

    update(dt) {
      if (this.complete) return;

      const step = Math.min(0.05, Math.max(0, Number(dt) || 0));
      elapsed += step;

      invulnerable = Math.max(0, invulnerable - step);
      impactFlash = Math.max(0, impactFlash - step * 1.8);
      updateParticles(step);

      moveClouds(farClouds, step, 0.10);
      moveClouds(midClouds, step, 0.20);
      moveClouds(nearClouds, step, 0.34);

      stars.forEach((star) => {
        star.x -= (38 + star.depth * 70) * step;
        if (star.x < -4) {
          star.x = WIDTH + 4;
          star.y = rand(100, HEIGHT - 45);
        }
      });

      if (elapsed < 3) return;

      flightTime += step;
      const speed = 226 + Math.min(112, flightTime * 2.25);
      distanceNm += (speed * step) / 3600;
      score += step * 7.5;

      previousY = y;
      y += (targetY - y) * Math.min(1, step * 5.4);
      tilt = clamp((y - previousY) * 0.012, -0.28, 0.28);

      waypointClock += step;
      stormClock += step;
      starClock += step;
      trailClock += step;

      while (waypointClock >= 1.34) {
        waypointClock -= 1.34;
        spawnWaypoint();
      }
      while (stormClock >= 4.05) {
        stormClock -= 4.05;
        spawnStorm();
      }
      while (starClock >= 2.55) {
        starClock -= 2.55;
        spawnStar();
      }

      if (trailClock >= 0.055) {
        trailClock = 0;
        particles.push({
          x: JET_X - 77,
          y: y + rand(-5, 5),
          vx: rand(-125, -65),
          vy: rand(-17, 17),
          radius: rand(2, 5),
          life: rand(0.20, 0.48),
          maxLife: 0.48,
          color: rand(0, 1) > 0.45 ? "#fb923c" : "#7dd3fc",
        });
      }

      waypointsList.forEach((waypoint) => {
        waypoint.x -= speed * step;
        if (!waypoint.collected && Math.abs(waypoint.x - JET_X) < 31 && Math.abs(waypoint.y - y) < 43) {
          waypoint.collected = true;
          waypoints += 1;
          combo += 1;
          score += 135 + Math.min(combo - 1, 5) * 18;
          addBurst(particles, waypoint.x, waypoint.y, 18, "#fcd875", 205);
        }
      });
      while (waypointsList.length && waypointsList[0].x < -80) waypointsList.shift();

      pickups.forEach((pickup) => {
        pickup.x -= speed * step * 1.04;
        if (!pickup.collected && Math.hypot(pickup.x - JET_X, pickup.y - y) < 28) {
          pickup.collected = true;
          collectedStars += 1;
          score += 75;
          addBurst(particles, pickup.x, pickup.y, 13, "#7dd3fc", 170);
        }
      });
      while (pickups.length && (pickups[0].x < -40 || pickups[0].collected)) pickups.shift();

      storms.forEach((storm) => {
        storm.x -= speed * step * 0.94;
        const dx = Math.abs(storm.x - JET_X);
        const dy = Math.abs(storm.y - y);
        if (!storm.hit && invulnerable <= 0 && dx < storm.radius * 0.82 && dy < storm.radius * 0.62) {
          storm.hit = true;
          shields = Math.max(0, shields - 1);
          invulnerable = 1.25;
          impactFlash = 0.7;
          combo = 0;
          addBurst(particles, JET_X, y, 16, "#fb923c", 235);
        }
      });
      while (storms.length && (storms[0].x < -100 || storms[0].hit)) storms.shift();
    },

    pointer(x, y) {
      targetY = clamp(Number(y) || y, MIN_ALTITUDE, MAX_ALTITUDE);
    },

    move(x, y) {
      targetY = clamp(Number(y) || y, MIN_ALTITUDE, MAX_ALTITUDE);
    },

    action(command) {
      if (command === "up") targetY = clamp(targetY - 54, MIN_ALTITUDE, MAX_ALTITUDE);
      if (command === "down") targetY = clamp(targetY + 54, MIN_ALTITUDE, MAX_ALTITUDE);
      if (command === "center") targetY = 322;
    },

    key(key) {
      if (key === "ArrowUp" || key.toLowerCase?.() === "w") this.action("up");
      if (key === "ArrowDown" || key.toLowerCase?.() === "s") this.action("down");
      if (key === " " || key === "Enter") this.action("center");
    },

    draw(ctx) {
      ctx.clearRect(0, 0, WIDTH, HEIGHT);

      const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      sky.addColorStop(0, "#050816");
      sky.addColorStop(0.40, "#111638");
      sky.addColorStop(0.78, "#18324d");
      sky.addColorStop(1, "#071522");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      const aurora = ctx.createLinearGradient(0, 85, WIDTH, 365);
      aurora.addColorStop(0, "rgba(44, 190, 180, 0)");
      aurora.addColorStop(0.38, "rgba(42, 180, 190, 0.12)");
      aurora.addColorStop(0.68, "rgba(98, 100, 220, 0.14)");
      aurora.addColorStop(1, "rgba(44, 190, 180, 0)");
      ctx.fillStyle = aurora;
      ctx.beginPath();
      ctx.moveTo(0, 250);
      ctx.bezierCurveTo(220, 80, 420, 350, 650, 175);
      ctx.bezierCurveTo(780, 95, 850, 160, WIDTH, 110);
      ctx.lineTo(WIDTH, 335);
      ctx.bezierCurveTo(700, 410, 430, 240, 0, 370);
      ctx.closePath();
      ctx.fill();

      const moon = ctx.createRadialGradient(770, 168, 8, 770, 168, 92);
      moon.addColorStop(0, "rgba(255, 246, 214, 0.95)");
      moon.addColorStop(0.18, "rgba(255, 229, 176, 0.36)");
      moon.addColorStop(1, "rgba(255, 229, 176, 0)");
      ctx.fillStyle = moon;
      ctx.beginPath();
      ctx.arc(770, 168, 92, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff2ce";
      ctx.beginPath();
      ctx.arc(770, 168, 28, 0, Math.PI * 2);
      ctx.fill();

      stars.forEach((star) => {
        const glow = 0.42 + Math.sin(elapsed * 2.2 + star.phase) * 0.26;
        ctx.globalAlpha = glow;
        ctx.fillStyle = "#e6f5ff";
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      drawCloudLayer(ctx, farClouds, "#b9d0e2", 0.46);
      drawHorizon(ctx);
      drawCloudLayer(ctx, midClouds, "#bed9ec", 0.68);

      storms.forEach((storm) => drawStorm(ctx, storm, elapsed));
      waypointsList.forEach((waypoint) => drawWaypoint(ctx, waypoint, elapsed));
      pickups.forEach((pickup) => drawStarPickup(ctx, pickup, elapsed));
      drawCloudLayer(ctx, nearClouds, "#d7e4ef", 0.84);

      particles.forEach((particle) => {
        const alpha = clamp(particle.life / particle.maxLife, 0, 1);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = particle.color;
        ctx.shadowColor = particle.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;

      const planeBlink = invulnerable > 0 && Math.floor(elapsed * 13) % 2 === 0;
      if (!planeBlink) drawJet(ctx, JET_X, y, tilt, elapsed);

      drawFlightHud(ctx, {
        elapsed,
        flightTime,
        score,
        shields,
        distanceNm,
        waypoints,
        collectedStars,
        targetY,
        speed: 226 + Math.min(112, flightTime * 2.25),
        combo,
      });

      if (impactFlash > 0) {
        ctx.fillStyle = "rgba(255, 91, 71, " + (impactFlash * 0.16) + ")";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
      }

      if (elapsed < 3) {
        const count = Math.max(1, Math.ceil(3 - elapsed));
        rounded(ctx, 390, 224, 180, 118, 24, "rgba(5, 12, 27, 0.76)", "rgba(170, 218, 238, 0.52)", 2);
        text(ctx, "উড্ডয়ন শুরু", 480, 252, 17, "#c7eaff", "center", 700);
        text(ctx, bn(count), 480, 302, 49, "#fff0b8", "center", 900);
      }
    },

    get score() { return Math.max(0, Math.round(score)); },
    get complete() { return flightTime >= FLIGHT_SECONDS || shields <= 0; },
    get status() {
      if (elapsed < 3) return "উড্ডয়নের প্রস্তুতি";
      return bn(shields) + " শিল্ড বাকি";
    },
    get summary() {
      return bn(waypoints) + "টি ওয়েপয়েন্ট ও " + bn(collectedStars) + "টি স্টার সংগ্রহ করে " +
        distanceNm.toFixed(1) + " নটিক্যাল মাইল উড়েছ।";
    },
    get shields() { return shields; },
    get waypoints() { return waypoints; },
    get collectedStars() { return collectedStars; },
    get distanceNm() { return distanceNm; },
    get targetAltitude() { return targetY; },
  };
}

function drawCloudLayer(ctx, clouds, color, opacity) {
  clouds.forEach((cloud) => {
    const x = cloud.x;
    const y = cloud.y;
    const scale = cloud.scale;
    ctx.save();
    ctx.globalAlpha = cloud.alpha * opacity;
    ctx.shadowColor = color;
    ctx.shadowBlur = 19 * scale;
    const gradient = ctx.createLinearGradient(x, y - 32 * scale, x, y + 30 * scale);
    gradient.addColorStop(0, "rgba(248, 252, 255, 0.95)");
    gradient.addColorStop(0.42, color);
    gradient.addColorStop(1, "rgba(64, 94, 124, 0.08)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(x, y, 73 * scale, 22 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 37 * scale, y - 7 * scale, 37 * scale, 25 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 23 * scale, y - 13 * scale, 43 * scale, 31 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 57 * scale, y - 2 * scale, 31 * scale, 19 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function drawHorizon(ctx) {
  const glow = ctx.createLinearGradient(0, 358, 0, HEIGHT);
  glow.addColorStop(0, "rgba(58, 113, 148, 0)");
  glow.addColorStop(1, "rgba(4, 13, 25, 0.88)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 358, WIDTH, 182);

  ctx.fillStyle = "rgba(8, 23, 38, 0.8)";
  ctx.beginPath();
  ctx.moveTo(0, 442);
  ctx.lineTo(70, 410);
  ctx.lineTo(142, 433);
  ctx.lineTo(228, 392);
  ctx.lineTo(302, 424);
  ctx.lineTo(390, 387);
  ctx.lineTo(480, 431);
  ctx.lineTo(590, 395);
  ctx.lineTo(690, 429);
  ctx.lineTo(790, 391);
  ctx.lineTo(880, 425);
  ctx.lineTo(960, 397);
  ctx.lineTo(960, 540);
  ctx.lineTo(0, 540);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(6, 17, 30, 0.68)";
  for (let index = 0; index < 24; index += 1) {
    const x = index * 43;
    const height = 18 + ((index * 17) % 43);
    ctx.fillRect(x, 475 - height, 19, height + 65);
    ctx.fillRect(x + 22, 485 - height * 0.6, 9, height * 0.6 + 55);
  }
}

function drawStorm(ctx, storm, elapsed) {
  const pulse = 0.82 + Math.sin(elapsed * 2.3 + storm.phase) * 0.12;
  ctx.save();
  ctx.translate(storm.x, storm.y);
  ctx.scale(pulse, 1);
  const gradient = ctx.createRadialGradient(-8, -9, 5, 0, 0, storm.radius);
  gradient.addColorStop(0, "rgba(18, 25, 48, 0.98)");
  gradient.addColorStop(0.58, "rgba(40, 48, 76, 0.94)");
  gradient.addColorStop(1, "rgba(55, 74, 104, 0.08)");
  ctx.fillStyle = gradient;
  ctx.shadowColor = "rgba(116, 147, 205, 0.5)";
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.ellipse(0, 0, storm.radius * 1.18, storm.radius * 0.70, 0, 0, Math.PI * 2);
  ctx.ellipse(-storm.radius * 0.45, -storm.radius * 0.18, storm.radius * 0.55, storm.radius * 0.49, 0, 0, Math.PI * 2);
  ctx.ellipse(storm.radius * 0.45, -storm.radius * 0.14, storm.radius * 0.52, storm.radius * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(125, 177, 222, 0.48)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, storm.radius * 0.52, -0.8, 1.3);
  ctx.stroke();
  ctx.restore();
}

function drawWaypoint(ctx, waypoint, elapsed) {
  const pulse = 1 + Math.sin(elapsed * 4 + waypoint.phase) * 0.08;
  ctx.save();
  ctx.translate(waypoint.x, waypoint.y);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = "#f8ce69";
  ctx.shadowBlur = 22;
  ctx.strokeStyle = "#f6d98e";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 39, -0.12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-3, 0, 14, 33, -0.12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 235, 177, 0.95)";
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStarPickup(ctx, pickup, elapsed) {
  ctx.save();
  ctx.translate(pickup.x, pickup.y);
  ctx.rotate(elapsed * 1.7 + pickup.phase);
  ctx.shadowColor = "#7dd3fc";
  ctx.shadowBlur = 20;
  ctx.fillStyle = "#d9f5ff";
  ctx.beginPath();
  for (let point = 0; point < 10; point += 1) {
    const radius = point % 2 === 0 ? 13 : 5;
    const angle = (Math.PI * 2 * point) / 10 - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (point === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawJet(ctx, x, y, tilt, elapsed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  const flamePulse = 0.8 + Math.sin(elapsed * 24) * 0.2;
  const flame = ctx.createLinearGradient(-57, 0, -130 * flamePulse, 0);
  flame.addColorStop(0, "rgba(254, 240, 138, 0.96)");
  flame.addColorStop(0.34, "rgba(251, 146, 60, 0.88)");
  flame.addColorStop(0.72, "rgba(239, 68, 68, 0.32)");
  flame.addColorStop(1, "rgba(239, 68, 68, 0)");
  ctx.fillStyle = flame;
  ctx.shadowColor = "#fb923c";
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.moveTo(-56, -8);
  ctx.quadraticCurveTo(-94, -15, -132 * flamePulse, 0);
  ctx.quadraticCurveTo(-94, 15, -56, 8);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.shadowColor = "rgba(0,0,0,0.52)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 12;

  const wing = ctx.createLinearGradient(0, -100, 0, 100);
  wing.addColorStop(0, "#f3f7fa");
  wing.addColorStop(0.28, "#9eafb9");
  wing.addColorStop(0.58, "#e3eaed");
  wing.addColorStop(1, "#405a6c");
  ctx.fillStyle = wing;

  ctx.beginPath();
  ctx.moveTo(-15, -8);
  ctx.lineTo(-57, -91);
  ctx.quadraticCurveTo(-64, -101, -34, -96);
  ctx.lineTo(52, -10);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-15, 8);
  ctx.lineTo(-57, 91);
  ctx.quadraticCurveTo(-64, 101, -34, 96);
  ctx.lineTo(52, 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#d63a42";
  ctx.beginPath();
  ctx.moveTo(-38, -72);
  ctx.lineTo(-53, -91);
  ctx.lineTo(-34, -96);
  ctx.lineTo(-16, -78);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-38, 72);
  ctx.lineTo(-53, 91);
  ctx.lineTo(-34, 96);
  ctx.lineTo(-16, 78);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-57, -8);
  ctx.lineTo(-93, -50);
  ctx.lineTo(-73, -55);
  ctx.lineTo(-29, -10);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-57, 8);
  ctx.lineTo(-93, 50);
  ctx.lineTo(-73, 55);
  ctx.lineTo(-29, 10);
  ctx.closePath();
  ctx.fill();

  const body = ctx.createLinearGradient(0, -25, 0, 25);
  body.addColorStop(0, "#ffffff");
  body.addColorStop(0.20, "#b7c7d0");
  body.addColorStop(0.47, "#f7fafb");
  body.addColorStop(0.72, "#8499a7");
  body.addColorStop(1, "#354f61");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(99, 0);
  ctx.quadraticCurveTo(73, -15, 34, -17);
  ctx.lineTo(-62, -13);
  ctx.lineTo(-89, -7);
  ctx.lineTo(-99, 0);
  ctx.lineTo(-89, 7);
  ctx.lineTo(-62, 13);
  ctx.quadraticCurveTo(73, 15, 99, 0);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.strokeStyle = "rgba(255,255,255,0.82)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-72, -4);
  ctx.quadraticCurveTo(8, -8, 81, -2);
  ctx.stroke();

  const cockpit = ctx.createLinearGradient(30, -15, 69, 9);
  cockpit.addColorStop(0, "#d8f7ff");
  cockpit.addColorStop(0.35, "#4a91b6");
  cockpit.addColorStop(1, "#102d49");
  ctx.fillStyle = cockpit;
  ctx.strokeStyle = "rgba(236,249,255,0.92)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(33, -11);
  ctx.quadraticCurveTo(67, -14, 79, -2);
  ctx.quadraticCurveTo(58, 8, 34, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#263f50";
  for (let index = 0; index < 6; index += 1) {
    ctx.beginPath();
    ctx.ellipse(-20 + index * 14, -2, 3.1, 2.0, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#d63a42";
  ctx.beginPath();
  ctx.moveTo(4, -3);
  ctx.lineTo(16, -9);
  ctx.lineTo(29, -5);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.56)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-48, 0);
  ctx.lineTo(77, 0);
  ctx.stroke();

  ctx.restore();
}

function drawFlightHud(ctx, stats) {
  const remaining = Math.max(0, FLIGHT_SECONDS - stats.flightTime);
  rounded(ctx, 22, 108, 280, 88, 15, "rgba(3, 12, 27, 0.70)", "rgba(176, 218, 238, 0.30)", 1.4);
  text(ctx, "FLIGHT MISSION", 40, 130, 12, "#8bdcf4", "left", 800);
  text(ctx, "ওয়েপয়েন্ট " + bn(stats.waypoints), 40, 164, 23, "#ffffff", "left", 900);
  text(ctx, "সময় বাকি " + bn(remaining, 1) + " সেকেন্ড", 278, 164, 12, "#f8df9f", "right", 700);

  rounded(ctx, 670, 108, 268, 88, 15, "rgba(3, 12, 27, 0.70)", "rgba(176, 218, 238, 0.30)", 1.4);
  text(ctx, "ALTITUDE", 690, 130, 10, "#a8c8da", "left", 700);
  text(ctx, bn(Math.round(5200 + (430 - stats.targetY) * 11)) + " FT", 690, 160, 20, "#ffffff", "left", 900);
  text(ctx, "SPD " + bn(Math.round(stats.speed)) + " KT", 918, 130, 11, "#f6d98e", "right", 800);
  text(ctx, "DIST " + bn(stats.distanceNm, 1) + " NM", 918, 160, 11, "#d8e8f1", "right", 700);

  rounded(ctx, 22, 458, 916, 49, 13, "rgba(3, 12, 27, 0.72)", "rgba(176, 218, 238, 0.22)", 1);
  text(ctx, "SHIELD", 40, 477, 10, "#a8c8da", "left", 800);
  for (let index = 0; index < 3; index += 1) {
    drawShield(ctx, 103 + index * 31, 479, index < stats.shields);
  }
  text(ctx, "STAR " + bn(stats.collectedStars), 225, 479, 11, "#f5e4a9", "left", 800);
  text(ctx, "COMBO " + bn(stats.combo), 340, 479, 11, "#8eddf7", "left", 800);
  text(ctx, "MISSION PROGRESS", 920, 477, 10, "#c6dce8", "right", 700);
  drawProgress(ctx, 40, 492, 880, stats.flightTime / FLIGHT_SECONDS, "#49c7e7");
}

function drawShield(ctx, x, y, active) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = active ? 1 : 0.25;
  ctx.shadowColor = "#62d6f0";
  ctx.shadowBlur = active ? 10 : 0;
  ctx.fillStyle = active ? "#79d9ef" : "#64748b";
  ctx.strokeStyle = "#e4faff";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.lineTo(8, -5);
  ctx.lineTo(7, 3);
  ctx.quadraticCurveTo(5, 9, 0, 11);
  ctx.quadraticCurveTo(-5, 9, -7, 3);
  ctx.lineTo(-8, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
