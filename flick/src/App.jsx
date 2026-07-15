import { useEffect, useRef } from "react";
import "./index.css";

import {
  FilesetResolver,
  HandLandmarker,
} from "@mediapipe/tasks-vision";

export default function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const sourceCanvasRef = useRef(null);

  useEffect(() => {
    let handLandmarker;
    let animationFrameId;

    async function setup() {
      // Load MediaPipe
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
      );

      // Create hand detector
      handLandmarker = await HandLandmarker.createFromOptions(
        vision,
        {
          baseOptions: {
            modelAssetPath: "/models/hand_landmarker.task",
          },
          runningMode: "VIDEO",
          numHands: 2,
        }
      );

      // Start webcam
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });

      const video = videoRef.current;
      video.srcObject = stream;

      await video.play();

      let lastVideoTime = -1;

      
// Hidden canvas used only for reading webcam pixels
const sourceCanvas = document.createElement("canvas");
sourceCanvas.width = 800;
sourceCanvas.height = 600;

const sourceCtx = sourceCanvas.getContext("2d");

sourceCanvasRef.current = {
  canvas: sourceCanvas,
  ctx: sourceCtx,
};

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

      renderLoop();
    }

    setup();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="flex flex-col justify-center items-center">
      <div>
        <h1 className="text-8xl" style={{fontFamily:"Yesteryear", color:"white", marginTop:"50px"}}>
          Moasic Effect
        </h1>
      </div>
      <div className="relative">

      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{
          width: "800px",
          transform: "scaleX(-1)",
          marginTop:"50px",
          marginBottom:"100px",
          borderRadius:"50px",
          border:"20px solid white",
          boxShadow:"40px 40px 15px grey",
        }}
        />
      <canvas 
        ref={canvasRef}
        width={800}
        height={600}
        style={{
          position:"absolute",
          left:0,
          top:50,
          transform:"scaleX(-1)",
          borderRadius:"50px",
          border:"20px solid white",
          boxShadow:"40px 40px 5px white",
        }}
        />
        </div>
        <div className="justify-center flex items-center text-3xl text-white font-mono">
          <ul>
            <li>. Get both your hands onto the frame</li>
            <li>. Your index finger and thumb of both the hand controls the rectangle</li>
            <li>. control the rectangle using those</li>
            <li>. Enjoy your time moasing yourself</li>
          </ul>
        </div>
    </div>
  );
}