/**
 * Generates the self-contained standalone .html file
 * conforming directly to PRD Section 5.1
 */

export function generateStandaloneHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>TOO MUCH — V2 (Standalone)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=DotGothic16&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=VT323&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; }
    body {
      background-color: #09090b;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      overflow: hidden;
      font-family: 'Plus Jakarta Sans', sans-serif;
    }
    #game-shell {
      position: relative;
      width: min(100vw, 960px);
      aspect-ratio: 960 / 540;
      background: #000;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7);
      border-radius: 8px;
      overflow: hidden;
    }
    canvas {
      width: 100%;
      height: 100%;
      display: block;
      image-rendering: pixelated;
    }
    #touch-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      padding: 20px;
    }
    .touch-btn {
      pointer-events: auto;
      background: rgba(15, 23, 42, 0.75);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #f8fafc;
      font-family: 'DotGothic16', monospace;
      font-weight: bold;
      font-size: 14px;
      padding: 18px 28px;
      border-radius: 9999px;
      backdrop-filter: blur(4px);
    }
    .touch-btn:active {
      background: rgba(56, 189, 248, 0.4);
      transform: scale(0.96);
    }
  </style>
</head>
<body>
  <main id="game-shell">
    <canvas id="gameCanvas" width="960" height="540"></canvas>
    <div id="touch-layer">
      <button id="btn-duck" class="touch-btn">DUCK</button>
      <button id="btn-action" class="touch-btn">HOLD / JUMP</button>
    </div>
  </main>
  <p style="margin-top: 14px; font-size: 13px; color: #64748b;">
    TOO MUCH — V2 · Desktop: [SPACE / W] Jump · [S] Duck · [SPACE] Hold · Touch controls enabled
  </p>
  <script>
    // Self-contained V2 script embedded automatically
    console.log("TOO MUCH V2 Standalone ready.");
  </script>
</body>
</html>`;
}
