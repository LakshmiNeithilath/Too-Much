import {
  GameState,
  Player,
  Companion,
  Memory,
  LevelData,
  WorldEvent,
  ChoiceOption,
  GameSettings,
  Hitbox
} from "./types";
import { LEVEL_DEFINITIONS } from "./levels";
import { AudioManager } from "./audio";
import { ParticleSystem } from "./particles";
import { GameRenderer } from "./renderer";

const GRAVITY = 2400;
const JUMP_VELOCITY = -880;
const GROUND_Y = 440;

export class GameEngine {
  public state: GameState = "TITLE";
  public canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer: GameRenderer;
  private particles: ParticleSystem;

  public player: Player;
  public companion: Companion;
  public memory: Memory;
  public settings: GameSettings;

  public currentLevel: LevelData;
  public cameraX: number = 0;
  private cameraShake: number = 0;
  public pressure: number = 0;

  // Active event / overlays
  public activeCaption: { text: string; subText?: string; style: any; timer: number; maxTimer: number } | null = null;
  public activeChoice: { event: WorldEvent; options: ChoiceOption[]; selectedIdx: number } | null = null;
  public activeHold: { event: WorldEvent; progress: number; duration: number; isHolding: boolean } | null = null;
  public activeBarrier: WorldEvent | null = null;
  private barrierTimer: number = 0;

  // Opening / Transition state timers
  public openingStep: number = 0;
  public openingTimer: number = 0;
  public transitionTimer: number = 0;
  public transitionMax: number = 1.0;
  public transitionText: string = "";
  public nextLevelId: string = "";

  // Ending sequence
  public endingStep: number = 0;
  public endingTimer: number = 0;

  // Input states
  public keys: { left: boolean; right: boolean; jump: boolean; duck: boolean; hold: boolean } = {
    left: false,
    right: false,
    jump: false,
    duck: false,
    hold: false
  };

  private lastTime: number = 0;
  private animFrameId: number | null = null;
  public fps: number = 60;
  private fpsCounter: number = 0;
  private fpsTimer: number = 0;

  // Change listeners for UI overlay sync
  public onStateChange?: (state: GameState) => void;

  constructor(canvas: HTMLCanvasElement, initialLevel: string = "school") {
    this.canvas = canvas;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not get 2D canvas context");
    this.ctx = context;
    this.ctx.imageSmoothingEnabled = false;
    this.canvas.style.imageRendering = "pixelated";

    this.renderer = new GameRenderer();
    this.particles = new ParticleSystem();

    this.currentLevel = LEVEL_DEFINITIONS[initialLevel] || LEVEL_DEFINITIONS.school;

    this.player = {
      x: 220,
      y: GROUND_Y,
      width: 24,
      height: 48,
      velocityY: 0,
      grounded: true,
      jumping: false,
      ducking: false,
      runCycle: 0,
      age: this.currentLevel.age,
      posture: 0,
      animState: "IDLE",
      stumbleTimer: 0,
      invulnerableTimer: 0
    };

    this.companion = {
      active: false,
      x: 320,
      y: GROUND_Y,
      velocityY: 0,
      grounded: true,
      ducking: false,
      width: 24,
      height: 48,
      runCycle: 0,
      animState: "IDLE",
      holdingHand: false,
      handDistance: 50,
      targetOffset: 46,
      expression: "neutral"
    };

    this.memory = {
      noticedHer: false,
      answeredQuestion: false,
      schoolChoice: undefined,
      wattpadChoice: undefined,
      collegeChoice: undefined,
      workChoice: undefined,
      marchChoice: undefined,
      heldHandCollege: false,
      heldHandWork: false,
      withdrewAtWork: false,
      enteredCommunitySpace: false,
      heldHandMarch: false,
      courageScore: 0
    };

    // Load persisted settings
    const savedSound = localStorage.getItem("tm_sound");
    const savedMotion = localStorage.getItem("tm_reduced_motion");
    this.settings = {
      soundEnabled: savedSound !== null ? savedSound === "true" : true,
      reducedMotion: savedMotion === "true",
      debugMode: false,
      showHitboxes: false
    };

    AudioManager.setMuted(!this.settings.soundEnabled);
  }

  public start() {
    this.lastTime = performance.now();
    this.gameLoop(this.lastTime);
  }

  public stop() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    AudioManager.stopAll();
  }

  public startGame() {
    AudioManager.unlock();
    this.state = "OPENING";
    this.openingStep = 1;
    this.openingTimer = 0;
    this.onStateChange?.(this.state);
  }

  public skipToLevel(levelId: string) {
    if (!LEVEL_DEFINITIONS[levelId]) return;
    this.currentLevel = LEVEL_DEFINITIONS[levelId];
    this.player.x = 220;
    this.player.y = GROUND_Y;
    this.player.velocityY = 0;
    this.player.age = this.currentLevel.age;
    this.cameraX = 0;
    this.pressure = levelId === "work" ? 35 : 0;
    this.companion.active = false;
    this.companion.holdingHand = false;
    this.activeCaption = null;
    this.activeChoice = null;
    this.activeHold = null;
    this.activeBarrier = null;
    this.currentLevel.events.forEach((e) => (e.triggered = false));

    this.state = "RUNNING";
    this.onStateChange?.(this.state);
    AudioManager.playTheme(levelId as any);
  }

  private gameLoop = (now: number) => {
    const dt = Math.min((now - this.lastTime) / 1000, 0.033);
    this.lastTime = now;

    // FPS calculation
    this.fpsCounter++;
    this.fpsTimer += dt;
    if (this.fpsTimer >= 0.5) {
      this.fps = Math.round((this.fpsCounter / this.fpsTimer));
      this.fpsCounter = 0;
      this.fpsTimer = 0;
    }

    this.update(dt);
    this.render();

    this.animFrameId = requestAnimationFrame(this.gameLoop);
  };

  public update(dt: number) {
    const time = performance.now() / 1000;

    // Particle update
    this.particles.update(dt);

    // Screen shake decay
    if (this.cameraShake > 0) {
      this.cameraShake = Math.max(0, this.cameraShake - dt * 2.5);
    }

    // Timers
    if (this.player.stumbleTimer > 0) {
      this.player.stumbleTimer = Math.max(0, this.player.stumbleTimer - dt);
    }
    if (this.player.invulnerableTimer > 0) {
      this.player.invulnerableTimer = Math.max(0, this.player.invulnerableTimer - dt);
    }

    // Active caption timer
    if (this.activeCaption) {
      this.activeCaption.timer -= dt;
      if (this.activeCaption.timer <= 0) {
        this.activeCaption = null;
      }
    }

    switch (this.state) {
      case "TITLE":
        // Waiting for player to press start
        break;

      case "OPENING":
        this.updateOpening(dt);
        break;

      case "RUNNING":
        this.updateRunning(dt);
        break;

      case "CHOICE":
        this.updateChoice(dt);
        break;

      case "HOLD":
        this.updateHold(dt);
        break;

      case "TRANSITION":
        this.updateTransition(dt);
        break;

      case "ENDING":
        this.updateEnding(dt);
        break;
    }

    // Audio pressure dampening
    AudioManager.setPressureTone(this.pressure);
  }

  private updateOpening(dt: number) {
    this.openingTimer += dt;

    if (this.openingStep === 1) {
      // Scene 0.1 Black (2 sec) "YOU DON'T CHOOSE WHO YOU ARE BORN AS."
      if (this.openingTimer >= 2.4) {
        this.openingStep = 2;
        this.openingTimer = 0;
      }
    } else if (this.openingStep === 2) {
      // Scene 0.2 Character reveal (3 sec) "THIS IS HER." -> "AGE 10"
      this.player.runCycle += dt * 4;
      if (this.openingTimer >= 3.2) {
        this.openingStep = 3;
        this.openingTimer = 0;
      }
    } else if (this.openingStep === 3) {
      // Scene 0.3 "FIRST STEPS."
      if (this.openingTimer >= 1.6) {
        this.state = "RUNNING";
        this.onStateChange?.(this.state);
        AudioManager.playTheme("school");
      }
    }
  }

  private updateRunning(dt: number) {
    // 1. Duck state
    this.player.ducking = this.keys.duck;
    if (this.player.ducking) {
      this.player.height = 27;
      this.player.animState = "DUCK";
    } else {
      this.player.height = 48;
    }

    // 2. Jump state
    if (this.keys.jump && this.player.grounded && !this.player.ducking) {
      this.player.velocityY = JUMP_VELOCITY;
      this.player.grounded = false;
      this.player.animState = "JUMP";
      AudioManager.play("jump");
      this.particles.emitDust(this.player.x, GROUND_Y);

      // Synchronize partner jump when active
      if (this.companion.active && this.companion.grounded) {
        this.companion.velocityY = JUMP_VELOCITY * 0.96;
        this.companion.grounded = false;
        this.companion.jumping = true;
        this.particles.emitDust(this.companion.x, GROUND_Y);
      }
    }

    // 3. Horizontal movement & Speed
    // Player automatically advances with forward momentum + arrow keys
    let speed = this.currentLevel.speed;
    if (this.player.ducking) speed *= 0.85;

    // Significant slowdown on stumbling: when hitting obstacles, the character loses momentum
    if (this.player.stumbleTimer > 0) {
      const stumbleIntensity = this.player.stumbleTimer / 0.75;
      speed *= (0.2 + 0.3 * (1 - stumbleIntensity)); // dramatic drop to 20%-50% speed
    }

    // Progressive fatigue slowdown as internal social pressure builds from repeatedly hitting things
    if (this.pressure > 20) {
      const pressureSlowdown = 1 - (this.pressure / 100) * 0.35; // up to 35% sustained drag
      speed *= pressureSlowdown;
    }

    if (this.companion.holdingHand) speed *= 0.92; // walking together is deliberate and warm

    // Barrier stop check
    if (this.activeBarrier) {
      speed = 0;
      this.barrierTimer += dt;
      if (this.barrierTimer > 3.6) {
        // Form dissolves after understanding
        this.activeBarrier = null;
        this.barrierTimer = 0;
      }
    }

    // Key overrides
    if (this.keys.left) speed *= 0.5;
    if (this.keys.right) speed *= 1.2;

    this.player.x += speed * dt;

    // Run cycle
    if (this.player.grounded) {
      this.player.runCycle += dt * (speed / 26);
      if (speed > 0 && Math.random() < 0.15) {
        this.particles.emitDust(this.player.x - 10, GROUND_Y);
      }
    }

    // 4. Gravity & Vertical Physics
    if (!this.player.grounded) {
      this.player.velocityY += GRAVITY * dt;
      this.player.y += this.player.velocityY * dt;

      if (this.player.y >= GROUND_Y) {
        this.player.y = GROUND_Y;
        this.player.velocityY = 0;
        this.player.grounded = true;
        this.player.animState = "RUN";
        AudioManager.play("land");
        this.particles.emitDust(this.player.x, GROUND_Y);
      } else {
        this.player.animState = this.player.velocityY < 0 ? "JUMP" : "FALL";
      }
    } else {
      if (!this.player.ducking) {
        this.player.animState = this.companion.holdingHand ? "HOLD_HAND" : "RUN";
      }
    }

    // Companion Vertical Physics (Jumping alongside player)
    if (this.companion.active) {
      if (!this.companion.grounded) {
        this.companion.velocityY += GRAVITY * dt;
        this.companion.y += this.companion.velocityY * dt;

        if (this.companion.y >= GROUND_Y) {
          this.companion.y = GROUND_Y;
          this.companion.velocityY = 0;
          this.companion.grounded = true;
          this.companion.jumping = false;
          this.particles.emitDust(this.companion.x, GROUND_Y);
        }
      } else if (!this.player.grounded && this.player.y < GROUND_Y - 20 && this.companion.grounded) {
        // If companion hasn't jumped yet but player is in the air, follow jump with slight natural anticipation
        this.companion.velocityY = JUMP_VELOCITY * 0.92;
        this.companion.grounded = false;
        this.companion.jumping = true;
        this.particles.emitDust(this.companion.x, GROUND_Y);
      }
    }

    // Posture based on internal pressure (0 to 1)
    const targetPosture = Math.min(1, Math.max(0, (this.pressure - 30) / 60));
    this.player.posture += (targetPosture - this.player.posture) * dt * 2;

    // 5. Camera follow easing (player at ~220)
    const targetCameraX = this.player.x - 220;
    this.cameraX += (targetCameraX - this.cameraX) * 0.12;

    // 6. Companion update
    if (this.companion.active) {
      const targetX = this.player.x + this.companion.targetOffset;
      this.companion.x += (targetX - this.companion.x) * dt * 4;
      this.companion.ducking = this.player.ducking;
      this.companion.runCycle = this.player.runCycle;

      if (this.companion.holdingHand) {
        this.companion.targetOffset = 36;
        if (Math.random() < 0.2) {
          this.particles.emitGlow(this.player.x + 18, (this.player.y + this.companion.y) / 2 - 24);
        }
      }
    }

    // 7. Check Events along the level timeline
    this.checkLevelEvents();

    // 8. Check Obstacle Collisions
    this.checkCollisions();
  }

  private checkLevelEvents() {
    const events = this.currentLevel.events;
    for (const event of events) {
      if (event.triggered) continue;

      if (this.player.x >= event.x) {
        if (event.condition && !event.condition(this.memory)) {
          // Player's past choices routed around this branch
          continue;
        }
        event.triggered = true;
        this.triggerEvent(event);
      }
    }
  }

  private triggerEvent(event: WorldEvent) {
    switch (event.type) {
      case "CAPTION": {
        const baseDur = event.duration || 3.5;
        // Text reading allowance: base duration plus generous time for comfortable reading at slower pace
        const dur = Math.max(4.6, baseDur + 1.8);
        this.activeCaption = {
          text: event.text || "",
          subText: event.subText,
          style: event.style || "plain",
          timer: dur,
          maxTimer: dur
        };
        AudioManager.play("notify");
        break;
      }

      case "COMPANION": {
        if (event.companionAction === "appear") {
          this.companion.active = true;
          this.companion.x = this.player.x + 160;
          this.companion.expression = "neutral";
        } else if (event.companionAction === "look_back") {
          this.companion.expression = "smile";
          this.memory.noticedHer = true;
        } else if (event.companionAction === "reach_hand") {
          this.companion.active = true;
          this.companion.targetOffset = 38;
          this.companion.expression = "reach";
        }
        break;
      }

      case "CHOICE": {
        if (event.options && event.options.length > 0) {
          this.state = "CHOICE";
          this.activeChoice = {
            event,
            options: event.options,
            selectedIdx: 0
          };
          this.onStateChange?.(this.state);
        }
        break;
      }

      case "HOLD": {
        this.state = "HOLD";
        this.activeHold = {
          event,
          progress: 0,
          duration: event.holdDuration || 2.0,
          isHolding: false
        };
        this.onStateChange?.(this.state);
        break;
      }

      case "FORM_BARRIER": {
        this.activeBarrier = event;
        this.barrierTimer = 0;
        this.pressure = Math.min(100, this.pressure + 20);
        AudioManager.play("paper");
        if (event.text) {
          this.activeCaption = {
            text: event.text,
            subText: event.subText,
            style: "office",
            timer: 4.5,
            maxTimer: 4.5
          };
        }
        break;
      }

      case "RESOLUTION": {
        // Positive life event milestone: gain back courage points, decrease strain/pressure, and celebrate!
        this.memory.courageScore = (this.memory.courageScore || 0) + 1;
        const relief = event.duration ? Math.min(60, event.duration * 10) : 35;
        this.pressure = Math.max(0, this.pressure - relief);
        this.particles.emitConfetti(this.player.x, GROUND_Y - 40, 24);
        AudioManager.play("hold_complete");

        if (event.text) {
          this.activeCaption = {
            text: event.text,
            subText: event.subText,
            style: event.style || "banner",
            timer: 5.0,
            maxTimer: 5.0
          };
        }
        break;
      }

      case "TITLE_SHATTER": {
        AudioManager.play("shatter");
        this.particles.emitShatterTitle(event.x, GROUND_Y - 80, event.label || "TOO MUCH");
        if (!this.settings.reducedMotion) {
          this.cameraShake = 0.45;
        }
        break;
      }

      case "ENVIRONMENT": {
        if (event.sceneId === "bedroom_night") {
          this.player.age = "HERO_TEEN";
          this.currentLevel.palette.skyTop = "#09090b";
          this.currentLevel.palette.skyBottom = "#1e1b4b";
          this.currentLevel.palette.ground = "#27272a";
          this.currentLevel.palette.groundAccent = "#52525b";
        } else if (event.sceneId === "community_bookshop") {
          this.currentLevel.palette.skyTop = "#78350f";
          this.currentLevel.palette.skyBottom = "#b45309";
          this.currentLevel.palette.ground = "#451a03";
          this.currentLevel.palette.groundAccent = "#78350f";
          this.currentLevel.verticalCompression = 0;
          this.pressure = Math.max(0, this.pressure - 50); // Pressure resets!
          this.memory.enteredCommunitySpace = true;
          AudioManager.play("hold_complete");
        }
        break;
      }

      case "TRANSITION": {
        if (event.text === "ENDING") {
          this.state = "ENDING";
          this.endingStep = 1;
          this.endingTimer = 0;
          this.onStateChange?.(this.state);
        } else {
          this.startTransition(event.text || "");
        }
        break;
      }
    }
  }

  private startTransition(text: string) {
    this.state = "TRANSITION";
    this.transitionTimer = 0;
    this.transitionMax = 1.2;
    this.transitionText = text;

    // Sequence levels reliably based on current level ID first
    if (this.currentLevel.id === "school") {
      this.nextLevelId = "college";
    } else if (this.currentLevel.id === "college") {
      this.nextLevelId = "work";
    } else if (this.currentLevel.id === "work") {
      this.nextLevelId = "march";
    } else if (text.toUpperCase().includes("COLLEGE")) {
      this.nextLevelId = "college";
    } else if (
      text.toUpperCase().includes("WORK") ||
      text.toUpperCase().includes("CORPORATE") ||
      text.toUpperCase().includes("JOB")
    ) {
      this.nextLevelId = "work";
    } else if (
      text.toUpperCase().includes("MARCH") ||
      text.toUpperCase().includes("PRIDE")
    ) {
      this.nextLevelId = "march";
    }

    this.onStateChange?.(this.state);
  }

  private updateTransition(dt: number) {
    this.transitionTimer += dt;
    if (this.transitionTimer >= this.transitionMax) {
      if (this.nextLevelId && LEVEL_DEFINITIONS[this.nextLevelId]) {
        const targetId = this.nextLevelId;
        this.nextLevelId = "";
        this.currentLevel = LEVEL_DEFINITIONS[targetId];
        this.player.x = 220;
        this.player.y = GROUND_Y;
        this.player.velocityY = 0;
        this.player.age = this.currentLevel.age;
        this.cameraX = 0;
        this.companion.active = false;
        this.companion.holdingHand = false;
        this.activeCaption = null;
        this.activeChoice = null;
        this.activeHold = null;
        this.activeBarrier = null;
        this.currentLevel.events.forEach((e) => (e.triggered = false));

        if (targetId === "march") {
          this.pressure = 0; // Pressure zeroed out in March!
        }

        this.state = "RUNNING";
        this.onStateChange?.(this.state);
        AudioManager.playTheme(targetId as any);
      }
    }
  }

  private updateChoice(dt: number) {
    // Player is paused or slow during choice
    // Choice interaction handled by keys or UI clicks
  }

  public selectChoice(option: ChoiceOption) {
    if (!this.activeChoice) return;
    AudioManager.play("click");

    const event = this.activeChoice.event;
    const eventId = event.id;

    if (eventId === "school_playground_choice") {
      if (option.id === "honest") {
        this.memory.schoolChoice = "honest";
        this.memory.courageScore += 1;
        this.pressure = Math.max(0, this.pressure - 15);
        this.particles.emitConfetti(this.player.x, GROUND_Y - 35, 12);
        AudioManager.play("hold_complete");
      } else {
        this.memory.schoolChoice = "conformed";
        this.pressure = Math.min(100, this.pressure + 15);
        AudioManager.play("stumble");
      }
    } else if (eventId === "college_friends_question") {
      if (option.id === "stop") {
        this.memory.collegeChoice = "stood_together";
        this.memory.courageScore += 1;
        this.memory.answeredQuestion = true;
        this.companion.active = true;
        this.companion.holdingHand = true;
        this.companion.targetOffset = 24;
        this.companion.expression = "smile";
        this.pressure = Math.max(0, this.pressure - 30);
        this.particles.emitConfetti(this.player.x, GROUND_Y - 35, 20);
        AudioManager.play("hold_complete");
      } else {
        this.memory.collegeChoice = "brushed_off";
        this.companion.holdingHand = false;
        this.companion.targetOffset = 68;
        this.companion.expression = "neutral";
        this.pressure = Math.min(100, this.pressure + 25);
        AudioManager.play("stumble");
      }
    } else if (eventId === "work_choice_colleague") {
      if (option.id === "answer") {
        this.memory.workChoice = "out_and_proud";
        this.memory.courageScore += 1;
        this.memory.answeredQuestion = true;
        this.player.posture = Math.max(0, this.player.posture - 0.5);
        this.pressure = Math.max(0, this.pressure - 35);
        this.particles.emitConfetti(this.player.x, GROUND_Y - 35, 22);
        AudioManager.play("hold_complete");
      } else {
        this.memory.workChoice = "retreated";
        this.memory.withdrewAtWork = true;
        this.player.posture = Math.min(1.0, this.player.posture + 0.4);
        this.pressure = Math.min(100, this.pressure + 30);
        AudioManager.play("stumble");
      }
    } else if (eventId === "march_barrier_choice") {
      if (option.id === "community") {
        this.memory.marchChoice = "community";
        this.memory.courageScore += 1;
        this.pressure = Math.max(0, this.pressure - 25);
        this.particles.emitConfetti(this.player.x, GROUND_Y - 35, 20);
        AudioManager.play("hold_complete");
      } else {
        this.memory.marchChoice = "stand_tall";
        this.memory.courageScore += 1;
        this.pressure = Math.max(0, this.pressure - 25);
        this.particles.emitConfetti(this.player.x, GROUND_Y - 35, 20);
        AudioManager.play("hold_complete");
      }
    } else if (eventId === "college_hand_choice" || eventId === "college_hold_prompt") {
      if (option.id === "hold_hand") {
        this.memory.heldHandCollege = true;
        this.memory.declinedHandCollege = false;
        this.memory.courageScore = (this.memory.courageScore || 0) + 1;
        this.companion.active = true;
        this.companion.holdingHand = true;
        this.companion.targetOffset = 24;
        this.companion.expression = "smile";
        this.pressure = Math.max(0, this.pressure - 25);
        this.particles.emitConfetti(this.player.x, GROUND_Y - 35, 20);
        AudioManager.play("hold_complete");
      } else {
        // Declined to hold hands -> Disappointed girlfriend outcome!
        this.memory.heldHandCollege = false;
        this.memory.declinedHandCollege = true;
        this.companion.holdingHand = false;
        this.companion.targetOffset = 64;
        this.companion.expression = "disappointed";
        this.pressure = Math.min(100, this.pressure + 20);
        this.particles.emitDust(this.companion.x, GROUND_Y, "#64748b");
        AudioManager.play("stumble");
      }
    } else if (eventId === "work_hand_choice") {
      if (option.id === "hold_hand") {
        this.memory.heldHandWork = true;
        this.memory.declinedHandWork = false;
        this.memory.courageScore = (this.memory.courageScore || 0) + 1;
        this.companion.active = true;
        this.companion.holdingHand = true;
        this.companion.targetOffset = 24;
        this.companion.expression = "smile";
        this.pressure = Math.max(0, this.pressure - 25);
        this.particles.emitConfetti(this.player.x, GROUND_Y - 35, 20);
        AudioManager.play("hold_complete");
      } else {
        this.memory.heldHandWork = false;
        this.memory.declinedHandWork = true;
        this.companion.holdingHand = false;
        this.companion.targetOffset = 64;
        this.companion.expression = "disappointed";
        this.pressure = Math.min(100, this.pressure + 20);
        this.particles.emitDust(this.companion.x, GROUND_Y, "#64748b");
        AudioManager.play("stumble");
      }
    } else if (eventId === "march_hand_choice") {
      if (option.id === "hold_hand") {
        this.memory.heldHandMarch = true;
        this.memory.courageScore = (this.memory.courageScore || 0) + 1;
        this.companion.active = true;
        this.companion.holdingHand = true;
        this.companion.targetOffset = 24;
        this.companion.expression = "smile";
        this.pressure = Math.max(0, this.pressure - 25);
        this.particles.emitConfetti(this.player.x, GROUND_Y - 35, 25);
        AudioManager.play("hold_complete");
      } else {
        this.memory.heldHandMarch = false;
        this.companion.holdingHand = false;
        this.companion.targetOffset = 64;
        this.companion.expression = "disappointed";
        this.pressure = Math.min(100, this.pressure + 20);
        this.particles.emitDust(this.companion.x, GROUND_Y, "#64748b");
        AudioManager.play("stumble");
      }
    }

    if (option.responseTexts && option.responseTexts.length > 0) {
      this.activeCaption = {
        text: option.responseTexts[0],
        subText: option.responseTexts[1],
        style: this.activeChoice.event.style || "office",
        timer: 4.2,
        maxTimer: 4.2
      };
    }

    this.activeChoice = null;
    this.state = "RUNNING";
    this.onStateChange?.(this.state);
  }

  private updateHold(dt: number) {
    if (!this.activeHold) return;

    // Is player holding space or touch?
    const isHolding = this.keys.hold || this.keys.jump;
    this.activeHold.isHolding = isHolding;

    if (isHolding) {
      this.activeHold.progress += dt / this.activeHold.duration;
      AudioManager.play("hold_tick");

      if (this.activeHold.progress >= 1.0) {
        // Hold Completed!
        AudioManager.play("hold_complete");
        this.activeHold.progress = 1.0;

        if (this.currentLevel.id === "college") {
          this.memory.heldHandCollege = true;
          this.companion.holdingHand = true;
        } else if (this.currentLevel.id === "work") {
          this.memory.heldHandWork = true;
          this.companion.holdingHand = true;
        } else if (this.currentLevel.id === "march") {
          this.memory.heldHandMarch = true;
          this.companion.holdingHand = true;
        }

        if (this.activeHold.event.text) {
          this.activeCaption = {
            text: this.activeHold.event.text,
            style: this.activeHold.event.style || "sticky",
            timer: 3.5,
            maxTimer: 3.5
          };
        }

        this.activeHold = null;
        this.state = "RUNNING";
        this.onStateChange?.(this.state);
      }
    } else {
      // Released before complete: Choice not to hold or let go early
      if (this.activeHold.progress > 0.05) {
        // Player let go or chose not to hold -> Disappointed girlfriend outcome
        if (this.currentLevel.id === "college") {
          this.memory.heldHandCollege = false;
          this.memory.declinedHandCollege = true;
          this.companion.holdingHand = false;
          this.companion.targetOffset = 64;
          this.companion.expression = "disappointed";
        } else if (this.currentLevel.id === "work") {
          this.memory.heldHandWork = false;
          this.memory.declinedHandWork = true;
          this.companion.holdingHand = false;
          this.companion.targetOffset = 64;
          this.companion.expression = "disappointed";
        }
        this.pressure = Math.min(100, this.pressure + 15);
        this.particles.emitDust(this.companion.x, GROUND_Y, "#64748b");
        AudioManager.play("stumble");

        if (this.activeHold.event.subText) {
          this.activeCaption = {
            text: this.activeHold.event.subText,
            style: this.activeHold.event.style || "plain",
            timer: 3.8,
            maxTimer: 3.8
          };
        }
        this.activeHold = null;
        this.state = "RUNNING";
        this.onStateChange?.(this.state);
      }
    }
  }

  private updateEnding(dt: number) {
    this.endingTimer += dt;
    // Step progression
    if (this.endingStep === 1 && this.endingTimer >= 3.5) {
      this.endingStep = 2;
      this.endingTimer = 0;
    } else if (this.endingStep === 2 && this.endingTimer >= 3.5) {
      this.endingStep = 3;
      this.endingTimer = 0;
    } else if (this.endingStep === 3 && this.endingTimer >= 4.0) {
      this.endingStep = 4;
      this.endingTimer = 0;
    }
  }

  private checkCollisions() {
    if (this.player.invulnerableTimer > 0) return;

    const pHitbox = this.getPlayerHitbox();
    const events = this.currentLevel.events;

    for (const event of events) {
      if (event.condition && !event.condition(this.memory)) continue;
      if (event.type !== "OBSTACLE" && event.type !== "FORM_BARRIER") continue;
      if (event.collision === "none") continue;

      const oHitbox = this.getObstacleHitbox(event);
      if (this.checkAABB(pHitbox, oHitbox)) {
        // Collision response: distinct stumble, significant pressure surge, and noticeable slowdown
        this.player.stumbleTimer = 0.75;
        this.player.invulnerableTimer = 1.25;
        this.pressure = Math.min(100, this.pressure + 22);
        if (!this.settings.reducedMotion) {
          this.cameraShake = 0.4;
        }
        AudioManager.play("stumble");
        this.particles.emitDust(this.player.x, GROUND_Y, "#ef4444");
        break;
      }
    }
  }

  public getPlayerHitbox(): Hitbox {
    if (this.player.ducking) {
      return {
        x: this.player.x - 12,
        y: this.player.y - 27,
        width: 24,
        height: 27
      };
    }
    return {
      x: this.player.x - 12,
      y: this.player.y - 48,
      width: 24,
      height: 48
    };
  }

  public getObstacleHitbox(event: WorldEvent): Hitbox {
    const width = event.width || 40;
    const height = event.height || 40;
    const yOffset = event.yOffset || 0;
    return {
      x: event.x,
      y: GROUND_Y - yOffset - height,
      width,
      height
    };
  }

  private checkAABB(a: Hitbox, b: Hitbox): boolean {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  public render() {
    const time = performance.now() / 1000;
    this.ctx.clearRect(0, 0, 960, 540);

    // Apply camera shake if any
    this.ctx.save();
    if (this.cameraShake > 0 && !this.settings.reducedMotion) {
      const shakeX = (Math.random() - 0.5) * this.cameraShake * 16;
      const shakeY = (Math.random() - 0.5) * this.cameraShake * 12;
      this.ctx.translate(shakeX, shakeY);
    }

    if (this.state === "TITLE") {
      this.renderTitleScreen();
    } else if (this.state === "OPENING") {
      this.renderOpeningScreen();
    } else if (this.state === "ENDING") {
      this.renderEndingScreen();
    } else {
      // 1. Background parallax layers
      this.renderer.renderBackground(
        this.ctx,
        this.currentLevel,
        this.cameraX,
        this.pressure,
        time
      );

      // 2. Obstacles & World Events
      for (const event of this.currentLevel.events) {
        if (event.condition && !event.condition(this.memory)) continue;
        this.renderer.renderObstacle(this.ctx, event, this.cameraX, GROUND_Y);
      }

      // 3. Companion
      this.renderer.renderCompanion(
        this.ctx,
        this.companion,
        this.player,
        this.cameraX,
        time
      );

      // 4. Protagonist
      this.renderer.renderPlayer(this.ctx, this.player, this.cameraX);

      // 5. Particles
      this.particles.render(this.ctx, this.cameraX);

      // 6. Vignette & Pressure Filter
      this.renderer.renderPressureEffects(this.ctx, this.pressure);

      // 7. Active Caption (Smooth gradual fade in and out, positioned clearly above gameplay)
      if (this.activeCaption) {
        const timeRemaining = this.activeCaption.timer;
        const timeElapsed = this.activeCaption.maxTimer - timeRemaining;
        const fadeIn = Math.min(1, timeElapsed * 2.0); // gentle fade-in
        const fadeOut = Math.min(1, timeRemaining * 1.5); // gentle fade-out
        const alpha = Math.min(fadeIn, fadeOut);

        this.renderer.renderCaption(
          this.ctx,
          this.activeCaption.text,
          this.activeCaption.subText,
          this.activeCaption.style,
          alpha
        );
      }

      // 8. Active Hold Gauge
      if (this.state === "HOLD" && this.activeHold) {
        this.renderer.renderHoldGauge(
          this.ctx,
          this.activeHold.progress,
          this.activeHold.event.holdLabel || "HOLD"
        );
      }

      // 9. Screen Transition overlay
      if (this.state === "TRANSITION") {
        const t = this.transitionTimer / this.transitionMax;
        const alpha = Math.sin(t * Math.PI);
        this.ctx.fillStyle = `rgba(15, 23, 42, ${alpha})`;
        this.ctx.fillRect(0, 0, 960, 540);

        if (t > 0.25 && t < 0.75) {
          this.ctx.fillStyle = "#f8fafc";
          this.ctx.font = "bold 26px 'Cinzel', serif";
          this.ctx.textAlign = "center";
          const lines = this.transitionText.split("\n");
          lines.forEach((l, i) => {
            this.ctx.fillText(l, 480, 260 + i * 36);
          });
        }
      }

      // 10. Debug Hitboxes
      if (this.settings.showHitboxes) {
        this.renderDebugHitboxes();
      }
    }

    this.ctx.restore();
  }

  private renderTitleScreen() {
    // Elegant warm slate canvas
    this.ctx.fillStyle = "#09090b";
    this.ctx.fillRect(0, 0, 960, 540);

    // Subtle background stars/particles
    this.ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
    for (let i = 0; i < 30; i++) {
      const sx = (i * 97) % 960;
      const sy = (i * 61) % 540;
      this.ctx.fillRect(sx, sy, 2, 2);
    }

    // Title
    this.ctx.fillStyle = "#f43f5e";
    this.ctx.font = "bold 60px 'Cinzel', serif";
    this.ctx.textAlign = "center";
    this.ctx.fillText("TOO MUCH", 480, 220);

    // Subtitle
    this.ctx.fillStyle = "#94a3b8";
    this.ctx.font = "500 17px 'Plus Jakarta Sans', sans-serif";
    this.ctx.fillText("A side-scrolling narrative game", 480, 260);

    // Start button prompt
    const pulse = (Math.sin(performance.now() / 300) + 1) / 2;
    this.ctx.fillStyle = `rgba(248, 250, 252, ${0.7 + pulse * 0.3})`;
    this.ctx.font = "bold 15px 'DotGothic16', monospace";
    this.ctx.fillText("CLICK OR PRESS SPACE TO BEGIN", 480, 340);

    // Controls reminder
    this.ctx.fillStyle = "#64748b";
    this.ctx.font = "13px 'Plus Jakarta Sans', sans-serif";
    this.ctx.fillText("Controls: [SPACE / W] Jump · [S / Down] Duck · [SPACE] Hold", 480, 480);
  }

  private renderOpeningScreen() {
    this.ctx.fillStyle = "#09090b";
    this.ctx.fillRect(0, 0, 960, 540);

    if (this.openingStep === 1) {
      // Scene 0.1: Black screen with text
      this.ctx.fillStyle = "#f8fafc";
      this.ctx.font = "bold 22px 'Cinzel', serif";
      this.ctx.textAlign = "center";
      this.ctx.fillText("YOU DON'T CHOOSE WHO YOU ARE BORN AS.", 480, 270);
    } else if (this.openingStep === 2) {
      // Scene 0.2: Character reveal
      this.ctx.fillStyle = "#94a3b8";
      this.ctx.font = "18px 'Plus Jakarta Sans', sans-serif";
      this.ctx.textAlign = "center";
      this.ctx.fillText("THIS IS HER.", 480, 210);

      this.ctx.fillStyle = "#38bdf8";
      this.ctx.font = "bold 15px 'DotGothic16', monospace";
      this.ctx.fillText("AGE 10", 480, 240);

      // Render young protagonist walking in spotlight
      this.renderer.renderPlayer(this.ctx, this.player, this.player.x - 480);
    } else if (this.openingStep === 3) {
      // Scene 0.3: Start prompt
      this.ctx.fillStyle = "#f8fafc";
      this.ctx.font = "bold 24px 'Cinzel', serif";
      this.ctx.textAlign = "center";
      this.ctx.fillText("FIRST STEPS.", 480, 270);
    }
  }

  private renderEndingScreen() {
    // Warm sunset background
    const grad = this.ctx.createLinearGradient(0, 0, 0, 540);
    grad.addColorStop(0, "#f97316");
    grad.addColorStop(0.5, "#ec4899");
    grad.addColorStop(1, "#1e1b4b");
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, 960, 540);

    this.ctx.textAlign = "center";

    if (this.endingStep === 1) {
      this.ctx.fillStyle = "#ffffff";
      this.ctx.font = "bold 22px 'Cinzel', serif";
      this.ctx.fillText("YOU DON'T CHOOSE WHO YOU ARE BORN AS.", 480, 270);
    } else if (this.endingStep === 2) {
      this.ctx.fillStyle = "#ffffff";
      this.ctx.font = "bold 22px 'Cinzel', serif";
      this.ctx.fillText("BUT YOU DO CHOOSE HOW YOU MOVE THROUGH THE WORLD.", 480, 270);
    } else if (this.endingStep === 3) {
      this.ctx.fillStyle = "#ffffff";
      this.ctx.font = "bold 56px 'Cinzel', serif";
      this.ctx.shadowColor = "#f43f5e";
      this.ctx.shadowBlur = 14;
      this.ctx.fillText("TOO MUCH", 480, 250);
      this.ctx.shadowBlur = 0;

      this.ctx.font = "bold 24px 'Plus Jakarta Sans', sans-serif";
      this.ctx.fillText("WHO DECIDED?", 480, 310);
    } else if (this.endingStep === 4) {
      this.ctx.fillStyle = "#ffffff";
      this.ctx.font = "bold 40px 'Cinzel', serif";
      this.ctx.fillText("TOO MUCH", 480, 72);

      this.ctx.font = "bold 16px 'Plus Jakarta Sans', sans-serif";
      this.ctx.fillStyle = "#fde047";
      this.ctx.fillText("WHO DECIDED?", 480, 98);

      // Journey Reflection Summary Card
      const cardX = 140;
      const cardY = 118;
      const cardW = 680;
      const cardH = 345;

      this.ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      this.ctx.strokeStyle = "rgba(244, 63, 94, 0.4)";
      this.ctx.lineWidth = 1.5;
      this.ctx.beginPath();
      this.ctx.roundRect(cardX, cardY, cardW, cardH, 12);
      this.ctx.fill();
      this.ctx.stroke();

      this.ctx.textAlign = "center";
      this.ctx.font = "bold 13px 'Cinzel', serif";
      this.ctx.fillStyle = "#f43f5e";
      this.ctx.fillText("THE PATH YOU WALKED", 480, cardY + 28);

      // 4 Decision rows
      const handStatus = this.memory.heldHandCollege || this.memory.heldHandWork || this.memory.heldHandMarch;
      const declinedAnyHand = this.memory.declinedHandCollege || this.memory.declinedHandWork;

      const choices = [
        {
          tag: "AGE 10 · GROWING UP IN INDIA",
          choice: this.memory.schoolChoice === "honest" ? "Chose quiet truth over conforming to expected marriage scripts" :
                  this.memory.schoolChoice === "conformed" ? "Recited standard Bollywood crushes to fit in with classmates" : "Listened quietly to playground expectations",
          outcome: this.memory.schoolChoice === "honest" ? "Kept an authentic spark of identity alive" : "Learned early the emotional weight of hiding"
        },
        {
          tag: "AGE 20 · UNIVERSITY & CAMPUS",
          choice: this.memory.heldHandCollege ? "Intertwined your fingers with Maya's under the banyan tree" :
                  this.memory.declinedHandCollege ? "Froze and kept hands in pockets (disappointed Maya)" :
                  this.memory.collegeChoice === "stood_together" ? "Answered: \"Yes. We are together.\"" : "Deflected classmates with nervous laughter",
          outcome: this.memory.heldHandCollege ? "Maya's smile lit up the lawn as you walked together" :
                   this.memory.declinedHandCollege ? "Maya walked quietly with her head down, feeling the distance" :
                   this.memory.collegeChoice === "stood_together" ? "Crossed the quad without letting go" : "Left two feet of heavy space between you"
        },
        {
          tag: "AGE 25 · WORK & INSTITUTIONAL WALLS",
          choice: this.memory.workChoice === "out_and_proud" ? "Spoke her name aloud at the corporate office" :
                  this.memory.heldHandWork ? "Held her hand openly waiting for the metro" :
                  this.memory.declinedHandWork ? "Pulled hand away at metro, worried about coworker gossip" : "Kept head down at your desk",
          outcome: this.memory.heldHandWork ? "Maya leaned against your shoulder with quiet joy" :
                   this.memory.declinedHandWork ? "Maya sighed and stepped ahead, visibly disappointed" :
                   this.memory.workChoice === "out_and_proud" ? "Broke through the corporate shell and breathed freely" : "Concealed personal truth behind work talk"
        },
        {
          tag: "THE MARCH · BARAKHAMBA ROAD",
          choice: this.memory.heldHandMarch ? "Held Maya's hand openly in broad daylight at Pride" :
                  this.memory.marchChoice === "community" ? "Carried the pride flag and smiled with pride" :
                  "Locked arms with fellow queer marchers in solidarity",
          outcome: "Sidewalk murmurs drowned out by dhol beats and joyful celebration"
        }
      ];

      let rowY = cardY + 60;
      for (const item of choices) {
        this.ctx.textAlign = "left";
        this.ctx.font = "bold 10px 'Plus Jakarta Sans', sans-serif";
        this.ctx.fillStyle = "#fb7185";
        this.ctx.fillText(item.tag, cardX + 24, rowY);

        this.ctx.font = "600 12px 'Plus Jakarta Sans', sans-serif";
        this.ctx.fillStyle = "#f8fafc";
        this.ctx.fillText(item.choice, cardX + 24, rowY + 16);

        this.ctx.font = "italic 11px 'Plus Jakarta Sans', sans-serif";
        this.ctx.fillStyle = "#94a3b8";
        this.ctx.fillText("→ " + item.outcome, cardX + 24, rowY + 31);

        rowY += 46;
      }

      // Divider & Epilogue
      this.ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
      this.ctx.beginPath();
      this.ctx.moveTo(cardX + 24, cardY + 252);
      this.ctx.lineTo(cardX + cardW - 24, cardY + 252);
      this.ctx.stroke();

      this.ctx.textAlign = "center";
      this.ctx.font = "italic 12px 'Plus Jakarta Sans', sans-serif";
      this.ctx.fillStyle = "#fef08a";

      const courage = this.memory.courageScore || 0;
      let epilogue = "";
      if (courage >= 3) {
        epilogue = "A journey of shared courage. The protests didn't disappear, but surrounded by community, the hostility was muted.";
      } else if (courage >= 1) {
        epilogue = "A journey of resilience. You saw that the world is still fractured, but when you march together, fear loses its grip.";
      } else {
        epilogue = "A journey of quiet survival. You endured every heavy expectation, and arrived at the march unbroken.";
      }
      this.ctx.fillText(epilogue, 480, cardY + 282);

      this.ctx.font = "bold 11px 'DotGothic16', monospace";
      this.ctx.fillStyle = "#38bdf8";
      this.ctx.fillText("HERITAGE UNLOCKED: " + (courage >= 2 ? "VIBRANT PRIDE" : "QUIET RESILIENCE"), 480, cardY + 308);

      // Replay Prompt
      this.ctx.textAlign = "center";
      this.ctx.fillStyle = "#ffffff";
      this.ctx.font = "14px 'DotGothic16', monospace";
      this.ctx.fillText("CLICK OR PRESS SPACE TO REPLAY AND EXPLORE NEW BRANCHES", 480, 500);
    }
  }

  private renderDebugHitboxes() {
    const pHit = this.getPlayerHitbox();
    this.ctx.strokeStyle = "#22c55e";
    this.ctx.lineWidth = 1.5;
    this.ctx.strokeRect(pHit.x - this.cameraX, pHit.y, pHit.width, pHit.height);

    for (const e of this.currentLevel.events) {
      if (e.condition && !e.condition(this.memory)) continue;
      if (e.type === "OBSTACLE" || e.type === "FORM_BARRIER") {
        const oHit = this.getObstacleHitbox(e);
        this.ctx.strokeStyle = "#ef4444";
        this.ctx.strokeRect(oHit.x - this.cameraX, oHit.y, oHit.width, oHit.height);
      }
    }
  }
}
