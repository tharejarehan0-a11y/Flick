# Introduction

This is a project that takes your live feed from the webcam u use and then detects your hands using the mediapipe library and then it detects your hands and lets u add a cool moasic effect on the live feed 
# Note: Wait for the website to ask for allow to use the webcam and click allow to use the webcam otherwise the website wont work 
# Moasic feed

The moasic feed only works between the rectangle formed by the index finger and the thumb of both the hands 

# Mediapipe

We use the tasks-vision library specifically from the mediapipe library using that we detect the hands and then the landmarks for each point on hand more specifically it tells the coordinate for each of the point then we conver the coordinates to pixels which requires a canvas and then using a canvas we draw the lines on your hands and the points and also for the moasic effect we draw another canvas which helps with the effect

# layering 
```
 -----------------
|                 |
|     Video       |
|                 |
 -----------------
        ||
        \/
 -----------------
|                 |
|   Hand Canvas   |
|                 |
 -----------------
        ||
        \/
 -----------------
|                 |
|  Moasic Canvas  |
|                 |
 -----------------

```

# The Rendering Loop

This is the main loop that makes everything possible and renders the image frame by frame and detects things again and agian and draws them again and again 

```javascript 
function renderLoop() {
  if (video.currentTime !== lastVideoTime) {

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const sourceCanvas = sourceCanvasRef.current.canvas;
    const sourceCtx = sourceCanvasRef.current.ctx;

    // Copy webcam frame into hidden canvas
    sourceCtx.drawImage(video, 0, 0, sourceCanvas.width, sourceCanvas.height);

    // Show the normal webcam on the visible canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const connections = [
      [0,1],[1,2],[2,3],[3,4],
      [0,5],[5,6],[6,7],[7,8],
      [5,9],[9,10],[10,11],[11,12],
      [9,13],[13,14],[14,15],[15,16],
      [13,17],[17,18],[18,19],[19,20],
      [0,17]
    ];

    const results = handLandmarker.detectForVideo(
      video,
      performance.now()
    );

    if (results.landmarks.length < 2) {
      lastVideoTime = video.currentTime;
      animationFrameId = requestAnimationFrame(renderLoop);
      return;
    }

    const leftHand = results.landmarks[0];
    const rightHand = results.landmarks[1];

    const leftThumb = leftHand[4];
    const leftIndex = leftHand[8];
    const rightThumb = rightHand[4];
    const rightIndex = rightHand[8];

    const leftThumbX = leftThumb.x * canvas.width;
    const leftThumbY = leftThumb.y * canvas.height;

    const leftIndexX = leftIndex.x * canvas.width;
    const leftIndexY = leftIndex.y * canvas.height;

    const rightThumbX = rightThumb.x * canvas.width;
    const rightThumbY = rightThumb.y * canvas.height;

    const rightIndexX = rightIndex.x * canvas.width;
    const rightIndexY = rightIndex.y * canvas.height;

    const minX = Math.floor(Math.min(leftThumbX, leftIndexX, rightThumbX, rightIndexX));
    const maxX = Math.floor(Math.max(leftThumbX, leftIndexX, rightThumbX, rightIndexX));

    const minY = Math.floor(Math.min(leftThumbY, leftIndexY, rightThumbY, rightIndexY));
    const maxY = Math.floor(Math.max(leftThumbY, leftIndexY, rightThumbY, rightIndexY));

    const width = maxX - minX;
    const height = maxY - minY;

    // Read webcam pixels (NOT the visible canvas)
    const imageData = sourceCtx.getImageData(minX, minY, width, height);

    const data = imageData.data;

    const blockSize = 10;

    // Draw mosaic
    for (let y = 0; y < height; y += blockSize) {
      for (let x = 0; x < width; x += blockSize) {

        const index = ((y * width) + x) * 4;

        const r = data[index];
        const g = data[index + 1];
        const b = data[index + 2];

        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;

        ctx.fillRect(
          minX + x,
          minY + y,
          blockSize,
          blockSize
        );
      }
    }

    // Draw landmarks
    for (const hand of results.landmarks) {

      for (const point of hand) {

        ctx.beginPath();
        ctx.arc(
          point.x * canvas.width,
          point.y * canvas.height,
          8,
          0,
          Math.PI * 2
        );

        ctx.fillStyle = "red";
        ctx.fill();
      }

      for (const [start, end] of connections) {

        const p1 = hand[start];
        const p2 = hand[end];

        ctx.beginPath();

        ctx.moveTo(
          p1.x * canvas.width,
          p1.y * canvas.height
        );

        ctx.lineTo(
          p2.x * canvas.width,
          p2.y * canvas.height
        );

        ctx.strokeStyle = "lime";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }

    lastVideoTime = video.currentTime;
  }

  animationFrameId = requestAnimationFrame(renderLoop);
}
```

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
