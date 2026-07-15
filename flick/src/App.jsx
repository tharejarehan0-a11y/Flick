import { useEffect, useRef } from "react";
import "./index.css";

import {
  FilesetResolver,
  HandLandmarker,
} from "@mediapipe/tasks-vision";

export default function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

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

      
      function renderLoop() {
        if (video.currentTime !== lastVideoTime) {
          
          const canvas = canvasRef.current;
          const ctx = canvas.getContext("2d");
          const connections = [
              [0,1],[1,2],[2,3],[3,4],

              [0,5],[5,6],[6,7],[7,8],

              [5,9],[9,10],[10,11],[11,12],

              [9,13],[13,14],[14,15],[15,16],

              [13,17],[17,18],[18,19],[19,20],

              [0,17]
        ];

          ctx.clearRect(0,0,canvas.width,canvas.height);

          
          const results = handLandmarker.detectForVideo(
            video,
            performance.now()
          );
          console.clear()
          console.log(results);
          const lefthand = results.landmarks[0]
          const righthand = results.landmarks[1]

          for ( const hands of results.landmarks){
            for ( const point of hands){
              const x = point.x * canvas.width;
              const y = point.y * canvas.height;
              
              ctx.beginPath();
              ctx.arc(x , y , 8 , 0 , Math.PI * 2);
              ctx.fillStyle="red";
              ctx.fill();
            }
          }

          for (const hands of results.landmarks){
            for(const [start , end] of connections){
              const p1 = hands[start]
              const p2 = hands[end]

              ctx.beginPath();
              ctx.moveTo(
                p1.x * canvas.width,
                p1.y * canvas.height
              );
              ctx.lineTo(
                p2.x * canvas.width,
                p2.y * canvas.height
              )

              ctx.strokeStyle="green"
              ctx.lineWidth=5;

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
    <div>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{
          width: "800px",
          transform: "scaleX(-1)",
        }}
      />
      <canvas 
        ref={canvasRef}
        width={800}
        height={600}
        style={{
          position:"absolute",
          left:0,
          top:0,
          transform:"scaleX(-1)",
        }}
      />
    </div>
  );
}