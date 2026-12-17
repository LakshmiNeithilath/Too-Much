export type GameState =
  | "TITLE"
  | "OPENING"
  | "RUNNING"
  | "SCENE"
  | "CHOICE"
  | "HOLD"
  | "TRANSITION"
  | "ENDING";

export type HeroAge =
  | "HERO_AGE_10"
  | "HERO_TEEN"
  | "HERO_COLLEGE"
  | "HERO_WORK"
  | "HERO_MARCH";

export type AnimationState =
  | "IDLE"
  | "RUN"
  | "JUMP"
  | "FALL"
  | "DUCK"
  | "STUMBLE"
  | "STAND"
  | "HOLD_HAND";

export type EventType =
  | "CAPTION"
  | "SCENE"
  | "OBSTACLE"
  | "CHOICE"
  | "HOLD"
  | "TRANSITION"
  | "COMPANION"
  | "ENVIRONMENT"
  | "FORM_BARRIER"
  | "TITLE_SHATTER"
  | "RESOLUTION";

export type CaptionStyle = "chalk" | "sticky" | "office" | "banner" | "plain" | "muted";

export interface ChoiceOption {
  id: string;
  label: string;
  actionText?: string;
  responseTexts?: string[];
  effect?: () => void;
}

export interface WorldEvent {
  id: string;
  x: number;
  type: EventType;
  duration?: number;
  blocking?: boolean;
  text?: string;
  subText?: string;
  style?: CaptionStyle;
  // Obstacle specifics
  collision?: "jump" | "duck" | "solid" | "none";
  width?: number;
  height?: number;
  yOffset?: number; // relative to ground
  label?: string;
  bypassable?: boolean;
  // Choice specifics
  options?: ChoiceOption[];
  // Hold interaction
  holdDuration?: number;
  holdLabel?: string;
  onHoldComplete?: () => void;
  onHoldRelease?: () => void;
  // Special scenes
  sceneId?: string;
  companionAction?: "appear" | "look_back" | "walk_beside" | "reach_hand" | "disappear";
  condition?: (memory: Memory) => boolean;
  triggered?: boolean;
}

export interface LevelData {
  id: "school" | "adolescence" | "college" | "work" | "community" | "march";
  title: string;
  age: HeroAge;
  length: number;
  speed: number;
  verticalCompression: number; // 0 = standard, 0.15 = work
  palette: {
    skyTop: string;
    skyBottom: string;
    ground: string;
    groundAccent: string;
    ambientFilter?: string;
  };
  events: WorldEvent[];
}

export interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityY: number;
  grounded: boolean;
  jumping: boolean;
  ducking: boolean;
  runCycle: number;
  age: HeroAge;
  posture: number; // 0 = straight, 1 = fully hunched
  animState: AnimationState;
  stumbleTimer: number;
  invulnerableTimer: number;
}

export interface Companion {
  active: boolean;
  x: number;
  y: number;
  velocityY: number;
  grounded: boolean;
  jumping?: boolean;
  ducking?: boolean;
  width: number;
  height: number;
  runCycle: number;
  animState: AnimationState;
  holdingHand: boolean;
  handDistance: number;
  targetOffset: number; // relative to player x
  expression: "neutral" | "smile" | "reach" | "disappointed";
}

export interface Memory {
  noticedHer: boolean;
  schoolChoice?: "honest" | "conformed";
  wattpadChoice?: "keep_reading" | "close_tab";
  collegeChoice?: "stood_together" | "brushed_off";
  heldHandCollege: boolean;
  declinedHandCollege?: boolean;
  workChoice?: "out_and_proud" | "retreated";
  marchChoice?: "community" | "stand_tall";
  answeredQuestion: boolean;
  heldHandWork: boolean;
  declinedHandWork?: boolean;
  withdrewAtWork: boolean;
  enteredCommunitySpace: boolean;
  heldHandMarch: boolean;
  courageScore: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  shape?: "square" | "circle" | "char";
  char?: string;
}

export interface Hitbox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  reducedMotion: boolean;
  debugMode: boolean;
  showHitboxes: boolean;
}
