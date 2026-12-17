import {
  Player,
  Companion,
  WorldEvent,
  LevelData,
  Memory,
  CaptionStyle
} from "./types";

export class GameRenderer {
  private width = 960;
  private height = 540;
  private groundY = 440;

  constructor() {}

  public renderBackground(
    ctx: CanvasRenderingContext2D,
    level: LevelData,
    cameraX: number,
    pressure: number,
    time: number
  ) {
    // 1. Sky layer
    const skyGrad = ctx.createLinearGradient(0, 0, 0, this.groundY);
    skyGrad.addColorStop(0, level.palette.skyTop);
    skyGrad.addColorStop(1, level.palette.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle sun or moon in sky
    ctx.save();
    if (level.id === "march") {
      // Warm golden sunset sun
      ctx.fillStyle = "rgba(254, 240, 138, 0.4)";
      ctx.beginPath();
      ctx.arc(760 - (cameraX * 0.02) % 960, 180, 90, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(253, 224, 71, 0.85)";
      ctx.beginPath();
      ctx.arc(760 - (cameraX * 0.02) % 960, 180, 55, 0, Math.PI * 2);
      ctx.fill();
    } else if (level.id === "school" && cameraX > 3600) {
      // Bedroom night moon
      ctx.fillStyle = "rgba(244, 244, 245, 0.85)";
      ctx.beginPath();
      ctx.arc(800, 120, 36, 0, Math.PI * 2);
      ctx.fill();
      // Moon crescent shadow
      ctx.fillStyle = "#18181b";
      ctx.beginPath();
      ctx.arc(812, 114, 30, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Far Background (Layer 2 - 0.15x camera)
    ctx.save();
    this.renderFarBackground(ctx, level, cameraX, time);
    ctx.restore();

    // 3. Midground (Layer 3 - 0.40x camera)
    ctx.save();
    this.renderMidground(ctx, level, cameraX, time);
    ctx.restore();

    // 4. Ground (Layer 4 - 1.0x)
    this.renderGround(ctx, level, cameraX);

    // 5. Vertical compression ceiling (Act 3 Work)
    if (level.verticalCompression > 0) {
      const ceilingH = this.height * level.verticalCompression;
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, this.width, ceilingH);
      // Fluorescent tube lights on ceiling
      ctx.fillStyle = "rgba(241, 245, 249, 0.9)";
      const lightSpacing = 160;
      const lightOffset = (-cameraX * 0.8) % lightSpacing;
      for (let x = lightOffset; x < this.width + lightSpacing; x += lightSpacing) {
        ctx.fillRect(x, ceilingH - 6, 80, 4);
        ctx.fillStyle = "rgba(226, 232, 240, 0.15)";
        ctx.beginPath();
        ctx.moveTo(x - 10, ceilingH);
        ctx.lineTo(x + 90, ceilingH);
        ctx.lineTo(x + 130, this.groundY);
        ctx.lineTo(x - 50, this.groundY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(241, 245, 249, 0.9)";
      }
    }
  }

  private renderFarBackground(
    ctx: CanvasRenderingContext2D,
    level: LevelData,
    cameraX: number,
    time: number
  ) {
    const farX = cameraX * 0.15;

    if (level.id === "school") {
      // Rolling green hills & distant trees
      ctx.fillStyle = "rgba(101, 163, 13, 0.25)";
      ctx.beginPath();
      ctx.moveTo(0, this.groundY);
      for (let x = 0; x <= this.width; x += 40) {
        const hillY = 320 + Math.sin((x + farX) * 0.005) * 35;
        ctx.lineTo(x, hillY);
      }
      ctx.lineTo(this.width, this.groundY);
      ctx.closePath();
      ctx.fill();
    } else if (level.id === "college") {
      // Classical university spires and brick towers
      ctx.fillStyle = "rgba(148, 163, 184, 0.3)";
      const bWidth = 140;
      const bOffset = -farX % bWidth;
      for (let x = bOffset - bWidth; x < this.width + bWidth; x += bWidth) {
        const bHeight = 120 + ((Math.abs(x) * 17) % 60);
        ctx.fillRect(x, this.groundY - bHeight, bWidth - 16, bHeight);
        // Spire roof
        ctx.beginPath();
        ctx.moveTo(x, this.groundY - bHeight);
        ctx.lineTo(x + (bWidth - 16) / 2, this.groundY - bHeight - 45);
        ctx.lineTo(x + bWidth - 16, this.groundY - bHeight);
        ctx.closePath();
        ctx.fill();
      }
    } else if (level.id === "work") {
      // Modern cubical office towers
      ctx.fillStyle = "rgba(51, 65, 85, 0.4)";
      const bWidth = 90;
      const bOffset = -farX % bWidth;
      for (let x = bOffset - bWidth; x < this.width + bWidth; x += bWidth) {
        const bHeight = 180 + ((Math.abs(x) * 23) % 100);
        ctx.fillRect(x, this.groundY - bHeight, bWidth - 8, bHeight);
      }
    } else if (level.id === "march") {
      // Grand celebratory sunset skyline with streamers
      ctx.fillStyle = "rgba(180, 83, 9, 0.28)";
      const bWidth = 110;
      const bOffset = -farX % bWidth;
      for (let x = bOffset - bWidth; x < this.width + bWidth; x += bWidth) {
        const bHeight = 140 + ((Math.abs(x) * 31) % 90);
        ctx.fillRect(x, this.groundY - bHeight, bWidth - 12, bHeight);
      }
    }
  }

  private renderMidground(
    ctx: CanvasRenderingContext2D,
    level: LevelData,
    cameraX: number,
    time: number
  ) {
    const midX = cameraX * 0.4;

    if (level.id === "school") {
      // Brick school walls, windows, trees
      const segmentW = 240;
      const offset = -midX % segmentW;
      for (let x = offset - segmentW; x < this.width + segmentW; x += segmentW) {
        // Red brick building block
        ctx.fillStyle = "#b91c1c";
        ctx.fillRect(x, this.groundY - 140, 200, 140);
        // Roof trim
        ctx.fillStyle = "#991b1b";
        ctx.fillRect(x - 5, this.groundY - 148, 210, 8);
        // School windows
        ctx.fillStyle = "#fef08a";
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 4; col++) {
            ctx.fillRect(x + 18 + col * 44, this.groundY - 125 + row * 60, 26, 38);
            ctx.fillStyle = "#7f1d1d";
            ctx.fillRect(x + 18 + col * 44 + 11, this.groundY - 125 + row * 60, 4, 38);
            ctx.fillRect(x + 18 + col * 44, this.groundY - 125 + row * 60 + 17, 26, 4);
            ctx.fillStyle = "#fef08a";
          }
        }
        // Schoolyard tree between buildings
        ctx.fillStyle = "#78350f";
        ctx.fillRect(x + 210, this.groundY - 110, 12, 110);
        ctx.fillStyle = "#15803d";
        ctx.beginPath();
        ctx.arc(x + 216, this.groundY - 120, 28, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (level.id === "college") {
      // Grand stone colonnades, arched windows, bulletin boards
      const segW = 260;
      const offset = -midX % segW;
      for (let x = offset - segW; x < this.width + segW; x += segW) {
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(x, this.groundY - 180, 240, 180);
        // Pillars
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(x + 15, this.groundY - 170, 16, 170);
        ctx.fillRect(x + 85, this.groundY - 170, 16, 170);
        ctx.fillRect(x + 155, this.groundY - 170, 16, 170);
        ctx.fillRect(x + 215, this.groundY - 170, 16, 170);
        // Noticeboard / poster on wall
        ctx.fillStyle = "#d97706";
        ctx.fillRect(x + 112, this.groundY - 120, 36, 46);
        ctx.fillStyle = "#fef3c7";
        ctx.fillRect(x + 115, this.groundY - 117, 30, 40);
        ctx.fillStyle = "#3b82f6";
        ctx.fillRect(x + 120, this.groundY - 110, 20, 4);
      }
    } else if (level.id === "work") {
      // Cubicle dividers, glass office partitions, water coolers
      const segW = 200;
      const offset = -midX % segW;
      for (let x = offset - segW; x < this.width + segW; x += segW) {
        // Grey cubicle fabric partitions
        ctx.fillStyle = "#475569";
        ctx.fillRect(x, this.groundY - 120, 180, 120);
        ctx.fillStyle = "#334155";
        ctx.fillRect(x + 5, this.groundY - 115, 170, 115);
        // Desk silhouette
        ctx.fillStyle = "#64748b";
        ctx.fillRect(x + 20, this.groundY - 60, 80, 10);
        ctx.fillRect(x + 30, this.groundY - 50, 6, 50);
        // Monitor glow
        ctx.fillStyle = "rgba(186, 230, 253, 0.4)";
        ctx.fillRect(x + 40, this.groundY - 86, 32, 24);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(x + 52, this.groundY - 62, 8, 4);
      }
    } else if (level.id === "march") {
      // Lamp posts with Pride flags & crowd silhouettes cheering
      const segW = 220;
      const offset = -midX % segW;
      for (let x = offset - segW; x < this.width + segW; x += segW) {
        // Lamp post
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(x + 40, this.groundY - 190, 8, 190);
        ctx.fillRect(x + 28, this.groundY - 192, 32, 6);
        // Glowing lantern
        ctx.fillStyle = "#fde047";
        ctx.fillRect(x + 36, this.groundY - 186, 16, 18);

        // Rainbow Pride banner hanging from post
        const flagColors = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#a855f7"];
        flagColors.forEach((color, i) => {
          ctx.fillStyle = color;
          ctx.fillRect(x + 48, this.groundY - 180 + i * 8, 42, 8);
        });

        // Alternating: some segments have sidewalk police barricades with counter-protesters blocked by marchers
        const segIndex = Math.floor((x + midX) / segW);
        const hasCounterProtest = Math.abs(segIndex) % 3 === 1;

        if (hasCounterProtest) {
          // Metal police barricade
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 95, this.groundY - 45, 90, 45);
          for (let b = x + 105; b < x + 180; b += 14) {
            ctx.beginPath();
            ctx.moveTo(b, this.groundY - 45);
            ctx.lineTo(b, this.groundY);
            ctx.stroke();
          }

          // 2 Dark rigid protester silhouettes behind barrier
          ctx.fillStyle = "rgba(15, 23, 42, 0.6)";
          ctx.beginPath();
          ctx.arc(x + 118, this.groundY - 60, 8, 0, Math.PI * 2);
          ctx.arc(x + 155, this.groundY - 62, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(x + 112, this.groundY - 52, 12, 35);
          ctx.fillRect(x + 149, this.groundY - 54, 12, 35);

          // Picket sign held up
          ctx.fillStyle = "#334155";
          ctx.fillRect(x + 120, this.groundY - 95, 3, 40);
          ctx.fillStyle = "#f8fafc";
          ctx.fillRect(x + 108, this.groundY - 95, 26, 16);
          ctx.fillStyle = "#dc2626";
          ctx.fillRect(x + 112, this.groundY - 88, 18, 2);

          // Marcher holding wide waving rainbow flag in front of them, blocking them!
          ctx.fillStyle = "rgba(30, 41, 59, 0.7)";
          ctx.beginPath();
          ctx.arc(x + 175, this.groundY - 68, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(x + 170, this.groundY - 59, 10, 59);

          // Big flowing flag in front of the signs
          const wave = Math.sin(time * 5 + x) * 4;
          flagColors.forEach((color, i) => {
            ctx.fillStyle = color;
            ctx.fillRect(x + 125, this.groundY - 86 + i * 6 + wave, 55, 6);
          });
        } else {
          // Cheering midground crowd silhouettes
          ctx.fillStyle = "rgba(30, 41, 59, 0.45)";
          for (let c = 0; c < 3; c++) {
            const cx = x + 100 + c * 35;
            const bounce = Math.sin(time * 6 + cx) * 5;
            ctx.beginPath();
            ctx.arc(cx, this.groundY - 70 + bounce, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(cx - 7, this.groundY - 60 + bounce, 14, 60);
            // Hand holding small flag up
            ctx.fillRect(cx + 8, this.groundY - 95 + bounce, 4, 35);
            ctx.fillStyle = "#ec4899";
            ctx.fillRect(cx + 12, this.groundY - 95 + bounce, 18, 12);
            ctx.fillStyle = "rgba(30, 41, 59, 0.45)";
          }
        }
      }
    }
  }

  private renderGround(ctx: CanvasRenderingContext2D, level: LevelData, cameraX: number) {
    // Primary ground slab
    ctx.fillStyle = level.palette.ground;
    ctx.fillRect(0, this.groundY, this.width, this.height - this.groundY);

    // Accent line along ground edge
    ctx.fillStyle = level.palette.groundAccent;
    ctx.fillRect(0, this.groundY, this.width, 6);

    // Pavement / turf grid ticks
    const tickSpacing = 60;
    const tickOffset = -cameraX % tickSpacing;
    ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
    for (let x = tickOffset; x < this.width + tickSpacing; x += tickSpacing) {
      ctx.fillRect(x, this.groundY + 12, 18, 3);
      ctx.fillRect(x + 30, this.groundY + 28, 22, 3);
    }
  }

  public renderPlayer(ctx: CanvasRenderingContext2D, player: Player, cameraX: number) {
    const screenX = player.x - cameraX;
    const isDucking = player.ducking;
    const isJumping = !player.grounded;
    const isStumbling = player.stumbleTimer > 0;
    const isInvulnerable = player.invulnerableTimer > 0;

    if (isInvulnerable && Math.floor(player.invulnerableTimer * 20) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    ctx.save();
    ctx.translate(screenX, player.y);

    // Hunched posture shift if pressured
    const postureY = player.posture * 6;

    // Palette & era clothing
    const skinColor = "#e0a96d";
    const hairColor = "#2d1e18";

    let shirtColor = "#dc2626"; // red jumper for school
    let pantsColor = "#1e293b";
    let shoeColor = "#0f172a";

    if (player.age === "HERO_TEEN") {
      shirtColor = "#8b5cf6"; // purple hoodie
      pantsColor = "#374151";
    } else if (player.age === "HERO_COLLEGE") {
      shirtColor = "#0284c7"; // blue denim jacket
      pantsColor = "#475569";
      shoeColor = "#92400e";
    } else if (player.age === "HERO_WORK") {
      shirtColor = "#475569"; // slate work blazer
      pantsColor = "#1e293b";
      shoeColor = "#111827";
    } else if (player.age === "HERO_MARCH") {
      shirtColor = "#f43f5e"; // vibrant coral jacket
      pantsColor = "#0f172a";
      shoeColor = "#f59e0b";
    }

    if (isDucking) {
      // Compressed duck sprite (24 x 27)
      // Shoes
      ctx.fillStyle = shoeColor;
      ctx.fillRect(-12, -6, 12, 6);
      ctx.fillRect(2, -6, 12, 6);

      // Trousers
      ctx.fillStyle = pantsColor;
      ctx.fillRect(-12, -14, 24, 8);

      // Torso
      ctx.fillStyle = shirtColor;
      ctx.fillRect(-10, -22, 20, 9);

      // Head
      ctx.fillStyle = skinColor;
      ctx.fillRect(-8, -28, 16, 7);

      // Hair
      ctx.fillStyle = hairColor;
      ctx.fillRect(-9, -29, 18, 5);
      ctx.fillRect(-9, -26, 4, 6);
    } else {
      // Normal standing/running sprite (24 x 48)
      // Leg movement calculation with sine wave
      const cycle = player.runCycle;
      const legAngle1 = isJumping ? 0.3 : Math.sin(cycle) * 0.7;
      const legAngle2 = isJumping ? -0.4 : Math.sin(cycle + Math.PI) * 0.7;

      // Back leg
      ctx.save();
      ctx.translate(-2, -18 + postureY);
      ctx.rotate(legAngle2);
      ctx.fillStyle = pantsColor;
      ctx.fillRect(-4, 0, 8, 14);
      ctx.fillStyle = shoeColor;
      ctx.fillRect(-4, 14, 10, 4);
      ctx.restore();

      // Front leg
      ctx.save();
      ctx.translate(4, -18 + postureY);
      ctx.rotate(legAngle1);
      ctx.fillStyle = pantsColor;
      ctx.fillRect(-4, 0, 8, 14);
      ctx.fillStyle = shoeColor;
      ctx.fillRect(-4, 14, 10, 4);
      ctx.restore();

      // Torso / Shirt
      ctx.fillStyle = shirtColor;
      ctx.fillRect(-10, -36 + postureY, 20, 18);

      // March rainbow scarf / pin
      if (player.age === "HERO_MARCH") {
        ctx.fillStyle = "#ec4899";
        ctx.fillRect(-4, -32 + postureY, 8, 4);
      }

      // Back arm
      const armAngle2 = isJumping ? -0.4 : Math.sin(cycle) * 0.6;
      ctx.save();
      ctx.translate(-8, -34 + postureY);
      ctx.rotate(armAngle2);
      ctx.fillStyle = shirtColor;
      ctx.fillRect(-3, 0, 6, 12);
      ctx.fillStyle = skinColor;
      ctx.fillRect(-3, 12, 6, 4);
      ctx.restore();

      // Neck & Head
      ctx.fillStyle = skinColor;
      ctx.fillRect(-6, -42 + postureY, 12, 7); // neck
      ctx.fillRect(-8, -48 + postureY, 16, 10); // face

      // Eye
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(4, -45 + postureY, 2, 3);

      // Hair
      ctx.fillStyle = hairColor;
      ctx.fillRect(-9, -49 + postureY, 17, 5); // top
      ctx.fillRect(-9, -46 + postureY, 4, 14); // back hair
      ctx.fillRect(-2, -49 + postureY, 11, 3); // bangs

      // Front arm
      const armAngle1 = isJumping ? 0.5 : Math.sin(cycle + Math.PI) * 0.6;
      ctx.save();
      ctx.translate(8, -34 + postureY);
      if (player.animState === "HOLD_HAND") {
        ctx.rotate(0.35); // Extended reaching hand
      } else {
        ctx.rotate(armAngle1);
      }
      ctx.fillStyle = shirtColor;
      ctx.fillRect(-3, 0, 6, 12);
      ctx.fillStyle = skinColor;
      ctx.fillRect(-3, 12, 6, 4);
      ctx.restore();

      // Stumble sweat drops / spark
      if (isStumbling) {
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(10, -52, 3, 5);
        ctx.fillRect(15, -48, 2, 4);
      }
    }

    ctx.restore();
    ctx.globalAlpha = 1.0;
  }

  public renderCompanion(
    ctx: CanvasRenderingContext2D,
    companion: Companion,
    player: Player,
    cameraX: number,
    time: number
  ) {
    if (!companion.active) return;
    const screenX = companion.x - cameraX;

    ctx.save();
    ctx.translate(screenX, companion.y);

    const skinColor = "#f5d0b5";
    const hairColor = "#b45309"; // auburn hair
    const cycle = companion.runCycle;

    // Outfits across eras
    let shirtColor = "#fef08a"; // warm yellow school sweater
    let pantsColor = "#334155";
    let shoeColor = "#1e293b";

    if (player.age === "HERO_COLLEGE") {
      shirtColor = "#ec4899"; // pink knit sweater
      pantsColor = "#475569";
    } else if (player.age === "HERO_WORK") {
      shirtColor = "#0d9488"; // teal blouse
      pantsColor = "#1e293b";
    } else if (player.age === "HERO_MARCH") {
      shirtColor = "#fbbf24"; // golden festive top
      pantsColor = "#0f172a";
    }

    // Check companion airborne state
    const isJumping = !companion.grounded || (companion.jumping ?? false);

    // Legs
    const legAngle1 = isJumping ? 0.3 : Math.sin(cycle) * 0.65;
    const legAngle2 = isJumping ? -0.4 : Math.sin(cycle + Math.PI) * 0.65;

    ctx.save();
    ctx.translate(-2, -18);
    ctx.rotate(legAngle2);
    ctx.fillStyle = pantsColor;
    ctx.fillRect(-4, 0, 8, 14);
    ctx.fillStyle = shoeColor;
    ctx.fillRect(-4, 14, 10, 4);
    ctx.restore();

    ctx.save();
    ctx.translate(4, -18);
    ctx.rotate(legAngle1);
    ctx.fillStyle = pantsColor;
    ctx.fillRect(-4, 0, 8, 14);
    ctx.fillStyle = shoeColor;
    ctx.fillRect(-4, 14, 10, 4);
    ctx.restore();

    // Torso
    ctx.fillStyle = shirtColor;
    ctx.fillRect(-10, -36, 20, 18);

    // Head & face
    ctx.fillStyle = skinColor;
    ctx.fillRect(-8, -48, 16, 10);

    // Eye & mouth / expression
    ctx.fillStyle = "#1e293b";
    if (companion.expression === "disappointed") {
      // Downcast eyes looking away / sad
      ctx.fillRect(-1, -44, 3, 2);
      ctx.fillStyle = "#64748b"; // small downtuned mouth
      ctx.fillRect(-2, -40, 4, 1);
    } else {
      ctx.fillRect(companion.expression === "smile" ? -2 : 2, -45, 2, 3);
      if (companion.expression === "smile") {
        ctx.fillStyle = "#e11d48";
        ctx.fillRect(-2, -41, 4, 2);
      }
    }

    // Hair - long auburn hair flowing
    ctx.fillStyle = hairColor;
    ctx.fillRect(-10, -50, 18, 5);
    ctx.fillRect(-11, -47, 5, 18);
    ctx.fillRect(-4, -50, 12, 3);

    // Front arm (reaching toward player or pulled down when disappointed)
    ctx.save();
    ctx.translate(-6, -34);
    if (companion.expression === "disappointed") {
      ctx.rotate(0.25); // arm hanging limp by side
    } else if (companion.holdingHand || companion.expression === "reach") {
      ctx.rotate(-0.4); // reach left toward player
    } else {
      ctx.rotate(Math.sin(cycle) * 0.5);
    }
    ctx.fillStyle = shirtColor;
    ctx.fillRect(-3, 0, 6, 12);
    ctx.fillStyle = skinColor;
    ctx.fillRect(-3, 12, 6, 4);
    ctx.restore();

    ctx.restore();

    // Luminous thread connecting hands if held or holding!
    if (companion.holdingHand) {
      const playerScreenX = player.x - cameraX;
      ctx.save();
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 3;
      ctx.shadowColor = "#fde047";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(playerScreenX + 12, player.y - 20);
      const midPointX = (playerScreenX + screenX) / 2;
      const sag = Math.sin(time * 4) * 4;
      ctx.quadraticCurveTo(midPointX, player.y - 14 + sag, screenX - 10, companion.y - 20);
      ctx.stroke();

      // Warm heart sparkle between hands
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(midPointX, player.y - 22 + sag, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  public renderObstacle(
    ctx: CanvasRenderingContext2D,
    event: WorldEvent,
    cameraX: number,
    groundY: number
  ) {
    const screenX = event.x - cameraX;
    if (screenX < -100 || screenX > this.width + 100) return;

    const width = event.width || 40;
    const height = event.height || 40;
    const yOffset = event.yOffset || 0;
    const y = groundY - yOffset - height;

    ctx.save();

    if (event.type === "FORM_BARRIER") {
      // Institutional solid form barrier (PRD Scene 3.6 & 3.7)
      // Large impassable legal paperwork clipboard
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(screenX, y, width + 50, height);
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 3;
      ctx.strokeRect(screenX, y, width + 50, height);

      // Clipboard clip
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(screenX + (width + 50) / 2 - 20, y - 8, 40, 12);

      // Form header
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 13px 'DotGothic16', monospace";
      ctx.fillText(event.label || "FORM", screenX + 8, y + 26);

      // Form lines and checkboxes
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const lineY = y + 50 + i * 28;
        ctx.strokeRect(screenX + 10, lineY - 10, 12, 12);
        ctx.beginPath();
        ctx.moveTo(screenX + 30, lineY - 4);
        ctx.lineTo(screenX + width + 38, lineY - 4);
        ctx.stroke();
      }

      // Red STAMP: "REQUIRED / SPOUSE ONLY"
      ctx.save();
      ctx.translate(screenX + 45, y + 90);
      ctx.rotate(-0.2);
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.strokeRect(-40, -14, 80, 26);
      ctx.fillStyle = "#ef4444";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("LEGAL ONLY", 0, 4);
      ctx.restore();
    } else if (event.type === "TITLE_SHATTER") {
      // Huge monumental "TOO MUCH" title in the March (Scene 4.3)
      if (!event.triggered) {
        ctx.fillStyle = "rgba(244, 63, 94, 0.95)";
        ctx.font = "bold 64px 'Cinzel', serif";
        ctx.shadowColor = "#f43f5e";
        ctx.shadowBlur = 16;
        ctx.fillText("TOO MUCH", screenX, groundY - 60);
        ctx.shadowBlur = 0;
      }
    } else {
      // Normal obstacles
      if (event.label === "SCHOOL BAG") {
        // Pixel school backpack
        ctx.fillStyle = "#1e40af";
        ctx.fillRect(screenX, y, width, height);
        ctx.fillStyle = "#3b82f6";
        ctx.fillRect(screenX + 4, y + 8, width - 8, height - 14);
        ctx.fillStyle = "#f59e0b"; // buckle
        ctx.fillRect(screenX + width / 2 - 4, y + 16, 8, 6);
      } else if (event.label === "WATTPAD" || event.label === "FANFIC" || event.label === "TAGS") {
        // Glowing smartphone / tablet screen with orange Wattpad 'W' branding & story lines
        const isWattpad = event.label === "WATTPAD";
        // Phone device body
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(screenX, y, width, height);
        ctx.strokeStyle = isWattpad ? "#ea580c" : "#a855f7";
        ctx.lineWidth = 2;
        ctx.strokeRect(screenX, y, width, height);

        // Screen glow (warm orange / purple reading light)
        ctx.fillStyle = isWattpad ? "#ffedd5" : "#faf5ff";
        ctx.fillRect(screenX + 3, y + 3, width - 6, height - 6);

        // Story text lines on phone screen
        ctx.fillStyle = isWattpad ? "#c2410c" : "#7e22ce";
        ctx.fillRect(screenX + 6, y + 7, width - 12, 3);
        ctx.fillStyle = "#64748b";
        ctx.fillRect(screenX + 6, y + 13, width - 16, 2);
        ctx.fillRect(screenX + 6, y + 18, width - 14, 2);

        // Distinct icon badge
        if (isWattpad) {
          ctx.fillStyle = "#ea580c";
          ctx.font = "bold 9px 'Plus Jakarta Sans', sans-serif";
          ctx.textAlign = "right";
          ctx.fillText("W", screenX + width - 5, y + height - 5);
        } else {
          // Heart or bookmark
          ctx.fillStyle = "#ec4899";
          ctx.font = "bold 9px sans-serif";
          ctx.textAlign = "right";
          ctx.fillText("♥", screenX + width - 5, y + height - 5);
        }
      } else if (event.label === "SPORTS BANNER") {
        // Low hanging sports banner
        ctx.fillStyle = "#facc15";
        ctx.fillRect(screenX, y, width, height);
        ctx.fillStyle = "#854d0e";
        ctx.font = "bold 11px sans-serif";
        ctx.fillText("SPORTS DAY", screenX + 4, y + 26);
      } else if (event.label === "SEC 377" || event.label === "COURT RULING" || event.label === "JUDGEMENT") {
        // Indian Supreme Court judgment parchment / legal seal (Favourable Ruling)
        ctx.fillStyle = "#fefce8";
        ctx.fillRect(screenX, y, width, height);
        ctx.strokeStyle = "#ca8a04";
        ctx.lineWidth = 2;
        ctx.strokeRect(screenX, y, width, height);

        // Golden Ashok Chakra / scale icon
        ctx.fillStyle = "#ca8a04";
        ctx.beginPath();
        ctx.arc(screenX + width / 2, y + 12, 7, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#1e293b";
        ctx.font = "bold 10px 'DotGothic16', monospace";
        ctx.textAlign = "center";
        ctx.fillText("SEC 377", screenX + width / 2, y + height - 8);
      } else if (event.label === "LARRY SHIPPER" || event.label === "FELLOW QUEER") {
        // Warm affirming friend badge / two connected figures with friendship bracelet
        ctx.fillStyle = "#fdf2f8";
        ctx.fillRect(screenX, y, width, height);
        ctx.strokeStyle = "#ec4899";
        ctx.lineWidth = 2;
        ctx.strokeRect(screenX, y, width, height);

        ctx.fillStyle = "#db2777";
        ctx.font = "bold 14px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("✦", screenX + width / 2, y + 16);

        ctx.fillStyle = "#831843";
        ctx.font = "bold 9px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("ALLY", screenX + width / 2, y + height - 6);
      } else if (event.label === "QUEER BOOKSHOP") {
        // Cozy queer bookstore sign with warm bookshelf texture
        ctx.fillStyle = "#78350f";
        ctx.fillRect(screenX, y, width, height);
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 2;
        ctx.strokeRect(screenX, y, width, height);

        ctx.fillStyle = "#fef08a";
        ctx.font = "bold 10px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("BOOKS", screenX + width / 2, y + 18);
        ctx.fillStyle = "#fde047";
        ctx.font = "italic 9px sans-serif";
        ctx.fillText("COMMUNITY", screenX + width / 2, y + height - 6);
      } else if (event.label === "PROTEST_BARRIER") {
        // Sidewalk counter-protest barrier muted by surrounding marchers
        const bW = width;

        // 1. Metal police barricade along sidewalk
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(screenX, groundY - 45, bW, 45);
        for (let bx = screenX + 12; bx < screenX + bW; bx += 14) {
          ctx.beginPath();
          ctx.moveTo(bx, groundY - 45);
          ctx.lineTo(bx, groundY);
          ctx.stroke();
        }

        // 2. Silhouetted figures of protesters behind the fence
        ctx.fillStyle = "#1e293b";
        // Protester 1
        ctx.beginPath();
        ctx.arc(screenX + 28, groundY - 58, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(screenX + 22, groundY - 50, 12, 30);

        // Protester 2
        ctx.beginPath();
        ctx.arc(screenX + 68, groundY - 62, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(screenX + 62, groundY - 54, 12, 32);

        // 3. Picket signs on wooden sticks
        ctx.fillStyle = "#78350f";
        ctx.fillRect(screenX + 26, groundY - 100, 4, 50);
        ctx.fillRect(screenX + 66, groundY - 105, 4, 52);

        // Cardboard signs
        ctx.fillStyle = "#f8fafc";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1;
        ctx.fillRect(screenX + 10, groundY - 100, 36, 22);
        ctx.strokeRect(screenX + 10, groundY - 100, 36, 22);
        ctx.fillStyle = "#dc2626";
        ctx.font = "bold 9px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("REPENT", screenX + 28, groundY - 86);

        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(screenX + 50, groundY - 105, 38, 22);
        ctx.strokeRect(screenX + 50, groundY - 105, 38, 22);
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 8px sans-serif";
        ctx.fillText("NOT IN PUBLIC", screenX + 69, groundY - 91);

        // 4. Muted speech indicator bubble above them
        ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
        ctx.beginPath();
        ctx.roundRect(screenX + 18, groundY - 128, 70, 18, 6);
        ctx.fill();
        ctx.fillStyle = "#94a3b8";
        ctx.font = "italic 9px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("...shouting...", screenX + 53, groundY - 116);
        // Red line indicating muffled/muted
        ctx.strokeStyle = "rgba(239, 68, 68, 0.7)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(screenX + 22, groundY - 119);
        ctx.lineTo(screenX + 84, groundY - 119);
        ctx.stroke();

        // 5. In front on the street: Vibrant community banner & marcher blocking the hostile signs
        const flagColors = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#a855f7"];
        // Marcher standing proud in front
        ctx.fillStyle = "#0284c7";
        ctx.beginPath();
        ctx.arc(screenX + bW - 25, groundY - 55, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(screenX + bW - 30, groundY - 46, 12, 46);

        // Flowing Pride banner held in front
        flagColors.forEach((color, i) => {
          ctx.fillStyle = color;
          ctx.fillRect(screenX + 38, groundY - 80 + i * 8, bW - 40, 8);
        });

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 10px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("LOVE IS LOVE", screenX + 38 + (bW - 40) / 2, groundY - 56);
      } else if (event.label === "BYSTANDER_BARRIER") {
        // Sidewalk café / street corner with whispering onlookers
        const bW = width;
        ctx.fillStyle = "#64748b";
        // Curb edge
        ctx.fillRect(screenX, groundY - 12, bW, 12);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(screenX, groundY - 14, bW, 2);

        // 2 bystanders with arms crossed looking sideways
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.arc(screenX + 30, groundY - 45, 8, 0, Math.PI * 2);
        ctx.arc(screenX + 55, groundY - 47, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(screenX + 24, groundY - 37, 12, 25);
        ctx.fillRect(screenX + 49, groundY - 39, 12, 27);

        // Faint whisper cloud
        ctx.fillStyle = "rgba(100, 116, 139, 0.4)";
        ctx.beginPath();
        ctx.roundRect(screenX + 15, groundY - 72, 60, 16, 4);
        ctx.fill();
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "italic 9px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("...whispers...", screenX + 45, groundY - 61);

        // Surrounding marcher with tambourine and confetti
        ctx.fillStyle = "#ec4899";
        ctx.beginPath();
        ctx.arc(screenX + 88, groundY - 52, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(screenX + 83, groundY - 43, 11, 43);
        // Tambourine
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(screenX + 96, groundY - 60, 7, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Social pressure obstacles ("TOO LOUD", "TOO MUCH", "PROBLEMATIC")
        const isPhantom = event.collision === "none";
        ctx.fillStyle = isPhantom ? "rgba(244, 63, 94, 0.5)" : "#0f172a";
        ctx.fillRect(screenX, y, width, height);
        ctx.strokeStyle = isPhantom ? "#fb7185" : "#ef4444";
        ctx.lineWidth = 2;
        ctx.strokeRect(screenX, y, width, height);

        ctx.fillStyle = isPhantom ? "#fff" : "#fef08a";
        ctx.font = "bold 11px 'DotGothic16', monospace";
        ctx.textAlign = "center";
        ctx.fillText(event.label || "", screenX + width / 2, y + height / 2 + 4);
      }
    }

    ctx.restore();
  }

  public renderCaption(
    ctx: CanvasRenderingContext2D,
    text: string,
    subText: string | undefined,
    style: CaptionStyle,
    alpha: number
  ) {
    if (!text || alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0, alpha));

    const cx = this.width / 2;
    // Positioned neatly in the upper-mid sky (cy = 58) leaving the entire player lane uncluttered
    const cy = 58;

    if (style === "chalk") {
      // School chalk style: crisp high-contrast dark slate pill with clean borders
      ctx.fillStyle = "rgba(10, 15, 29, 0.88)";
      ctx.beginPath();
      ctx.roundRect(cx - 320, cy - 30, 640, subText ? 66 : 46, 10);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Top subtle chalk accent line
      ctx.fillStyle = "rgba(56, 189, 248, 0.8)";
      ctx.fillRect(cx - 320, cy - 30, 640, 2);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 17px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(text, cx, cy - (subText ? 6 : 0));

      if (subText) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "14px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(subText, cx, cy + 18);
      }
    } else if (style === "sticky") {
      // College note style: Warm high-contrast card with crisp typography
      ctx.fillStyle = "rgba(254, 249, 195, 0.96)";
      ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
      ctx.shadowBlur = 12;
      ctx.fillRect(cx - 280, cy - 30, 560, subText ? 66 : 46);
      ctx.shadowBlur = 0;

      // Tape at top center
      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.fillRect(cx - 28, cy - 36, 56, 10);

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 16px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(text, cx, cy - (subText ? 6 : 0));

      if (subText) {
        ctx.fillStyle = "#334155";
        ctx.font = "500 14px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(subText, cx, cy + 18);
      }
    } else if (style === "office") {
      // Work office notification toast: High contrast dark card with cyan accent bar
      ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
      ctx.fillRect(cx - 300, cy - 30, 600, subText ? 66 : 46);
      ctx.fillStyle = "#38bdf8"; // accent left strip
      ctx.fillRect(cx - 300, cy - 30, 5, subText ? 66 : 46);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - 300, cy - 30, 600, subText ? 66 : 46);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(text, cx + 4, cy - (subText ? 6 : 0));

      if (subText) {
        ctx.fillStyle = "#94a3b8";
        ctx.font = "14px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(subText, cx + 4, cy + 18);
      }
    } else if (style === "banner") {
      // March celebratory banner
      ctx.fillStyle = "rgba(225, 29, 72, 0.94)";
      ctx.beginPath();
      ctx.roundRect(cx - 300, cy - 30, 600, subText ? 66 : 46, 16);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 18px 'Cinzel', serif";
      ctx.textAlign = "center";
      ctx.fillText(text, cx, cy - (subText ? 5 : 0));

      if (subText) {
        ctx.font = "500 14px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(subText, cx, cy + 18);
      }
    } else if (style === "muted") {
      // Muted hostile comment buffered and cushioned by surrounding community
      const cardW = 680;
      const cardH = subText ? 70 : 48;
      ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
      ctx.beginPath();
      ctx.roundRect(cx - cardW / 2, cy - 30, cardW, cardH, 12);
      ctx.fill();
      ctx.strokeStyle = "rgba(244, 63, 94, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Top subtle rainbow line
      const rainbow = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#a855f7"];
      const segLen = cardW / rainbow.length;
      rainbow.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(cx - cardW / 2 + i * segLen, cy - 30, segLen, 3);
      });

      // Left tag: MUTED MURMUR
      ctx.fillStyle = "rgba(244, 63, 94, 0.25)";
      ctx.beginPath();
      ctx.roundRect(cx - cardW / 2 + 12, cy - 23, 110, 18, 4);
      ctx.fill();
      ctx.fillStyle = "#fb7185";
      ctx.font = "bold 9px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("SIDEWALK NOISE", cx - cardW / 2 + 67, cy - 10);

      // The hostile comment in quotation marks
      ctx.fillStyle = "#f1f5f9";
      ctx.font = "italic 600 15px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(text, cx + 45, cy - (subText ? 8 : 1));

      // The buffering crowd subtext in warm glowing amber
      if (subText) {
        ctx.fillStyle = "#fde047";
        ctx.font = "500 13px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("✦ " + subText, cx, cy + 18);
      }
    } else {
      // Plain
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.beginPath();
      ctx.roundRect(cx - 260, cy - 28, 520, 42, 8);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(text, cx, cy);
    }

    ctx.restore();
  }

  public renderHoldGauge(
    ctx: CanvasRenderingContext2D,
    progress: number,
    label: string,
    instruction: string = "HOLD SPACE / TOUCH"
  ) {
    const cx = this.width / 2;
    const cy = 270;

    ctx.save();
    // Backdrop
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.beginPath();
    ctx.roundRect(cx - 160, cy - 80, 320, 160, 16);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Label
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 17px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, cx, cy - 40);

    // Circular ring track
    const radius = 32;
    ctx.beginPath();
    ctx.arc(cx, cy + 10, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Progress arc (clockwise)
    const endAngle = -Math.PI / 2 + Math.PI * 2 * Math.min(1, Math.max(0, progress));
    ctx.beginPath();
    ctx.arc(cx, cy + 10, radius, -Math.PI / 2, endAngle, false);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Inner icon / percentage
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px 'DotGothic16', monospace";
    ctx.fillText(`${Math.floor(progress * 100)}%`, cx, cy + 15);

    // Sub-instruction
    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(instruction, cx, cy + 62);

    ctx.restore();
  }

  public renderPressureEffects(ctx: CanvasRenderingContext2D, pressure: number) {
    if (pressure <= 8) return;

    ctx.save();
    // Normalized pressure from 0.08 to 1.0
    const intensity = Math.min(1, Math.max(0, (pressure - 8) / 92));

    // 1. Dynamic Desaturation: Blends a grey filter overlay with saturation reduction
    // When hitting obstacles and building pressure, colors visibly drain from the world
    if (intensity > 0.05) {
      ctx.save();
      // Draw grayscale blending layer across the canvas
      ctx.globalCompositeOperation = "color";
      const desatAlpha = Math.min(0.85, intensity * 0.95);
      ctx.fillStyle = `rgba(100, 116, 139, ${desatAlpha})`;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
    }

    // 2. High Pressure Warning Red Pulse at edges when pressure > 55
    if (pressure > 55) {
      const dangerT = (pressure - 55) / 45; // 0 to 1
      const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 150);
      const edgeRedGrad = ctx.createRadialGradient(
        this.width / 2,
        this.height / 2,
        this.width * 0.35,
        this.width / 2,
        this.height / 2,
        this.width * 0.72
      );
      edgeRedGrad.addColorStop(0, "rgba(239, 68, 68, 0)");
      edgeRedGrad.addColorStop(1, `rgba(225, 29, 72, ${dangerT * (0.2 + pulse * 0.18)})`);
      ctx.fillStyle = edgeRedGrad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 3. Claustrophobic Vignette & Tunnel Vision
    const grad = ctx.createRadialGradient(
      this.width / 2,
      this.height / 2,
      this.width * (0.35 - intensity * 0.18),
      this.width / 2,
      this.height / 2,
      this.width * 0.68
    );
    grad.addColorStop(0, "rgba(0, 0, 0, 0)");
    grad.addColorStop(1, `rgba(15, 23, 42, ${Math.min(0.92, intensity * 0.95)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.restore();
  }
}
