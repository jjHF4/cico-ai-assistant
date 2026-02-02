import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const AI_FaceScanning = () => {
  const [progress, setProgress] = useState(0);
  const [faceAligned, setFaceAligned] = useState(false);
  const [captured, setCaptured] = useState(false);
  const [scanLinePosition, setScanLinePosition] = useState(0);
  const videoRef = useRef(null);
  const navigate = useNavigate();

  const CIRCLE_SIZE = 320;
  const OVAL_HEIGHT = 400;
  const ALIGN_OFFSET = 0.99;

  const warningAudio = useRef(new Audio("/sounds/warning.mp3"));
  const scanningAudio = useRef(new Audio("/sounds/scanning.mp3"));
  const successAudio = useRef(new Audio("/sounds/success.mp3"));

  // Scanning animation
  useEffect(() => {
    let animationId;
    if (faceAligned && !captured) {
      const animate = () => {
        setScanLinePosition(prev => {
          const newPos = prev + 2;
          // Loop the scan line position from top (0) to bottom (OVAL_HEIGHT)
          return newPos > OVAL_HEIGHT ? 0 : newPos;
        });
        animationId = requestAnimationFrame(animate);
      };
      animationId = requestAnimationFrame(animate);
    }
    return () => {
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [faceAligned, captured, OVAL_HEIGHT]);

  // Start camera
  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: 'user'
          } 
        });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
        console.error("Camera access denied:", err);
      }
    };
    startCamera();
    
    // Global cleanup for camera stream on component unmount
    return () => {
        const stream = videoRef.current?.srcObject;
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, []);

  // Face detection + sound feedback (Primary sound control)
  useEffect(() => {
    const interval = setInterval(async () => {
      if (!videoRef.current || captured) return;

      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const base64Image = canvas.toDataURL("image/jpeg");

      try {
        const response = await fetch("http://localhost:5000/detect_face", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: base64Image }),
        });

        const data = await response.json();
        let aligned = false;

        if (data && data.face) {
          const box = data.face;
          const circleCenterX = canvas.width / 2;
          const circleCenterY = canvas.height / 2;
          const offsetX = ALIGN_OFFSET * CIRCLE_SIZE;
          const offsetY = ALIGN_OFFSET * CIRCLE_SIZE;

          aligned =
            Math.abs(box.x + box.width / 2 - circleCenterX) < offsetX &&
            Math.abs(box.y + box.height / 2 - circleCenterY) < offsetY &&
            box.width > 0.4 * CIRCLE_SIZE &&
            box.width < 0.9 * CIRCLE_SIZE;
        }

        setFaceAligned(aligned);

        // --- Sound Logic Fix (Issue 2) ---
        if (!captured) {
            if (aligned) {
                // Play scanning sound
                if (scanningAudio.current.paused) {
                    scanningAudio.current.currentTime = 0;
                    scanningAudio.current.loop = true;
                    scanningAudio.current.volume = 1;
                    scanningAudio.current.play().catch(() => {});
                }
                // Pause warning sound
                if (!warningAudio.current.paused) warningAudio.current.pause();
            } else {
                // Play warning sound
                if (warningAudio.current.paused) {
                    warningAudio.current.currentTime = 0;
                    warningAudio.current.loop = true;
                    warningAudio.current.volume = 1;
                    warningAudio.current.play().catch(() => {});
                }
                // Pause scanning sound
                if (!scanningAudio.current.paused) scanningAudio.current.pause();
            }
        }
        // --- End Sound Logic Fix ---

      } catch (err) {
        console.error("Face detection API error:", err);
      }
    }, 500);

    return () => {
        clearInterval(interval);
        // Ensure sounds are stopped on unmount
        if (!scanningAudio.current.paused) scanningAudio.current.pause();
        if (!warningAudio.current.paused) warningAudio.current.pause();
    };
  }, [captured]);

  // Progress update, completion, and sound control
  useEffect(() => {
    if (captured) return;

    let progressTimer;
    let fallbackTimer;

    // Start scanning if face is aligned
    if (faceAligned && progress < 100) {
      // Increase progress by 2 every 25ms
      progressTimer = setTimeout(() => setProgress((p) => Math.min(100, p + 2)), 25);
    } 
    // Optional: Reduce progress on misalignment to force a full re-scan
    else if (!faceAligned && progress > 0) {
      // Small delay before reducing progress to avoid immediate drops
       fallbackTimer = setTimeout(() => setProgress((p) => Math.max(0, p - 5)), 500); 
    }


    // Handle completion immediately when progress reaches 100
    if (progress >= 100 && !captured) {
      
      // Mark as captured immediately
      setCaptured(true);
      
      // Stop any pending timers
      clearTimeout(progressTimer);
      clearTimeout(fallbackTimer);

      // --- Success Sound Fix (Issue 1) ---
      
      // 1. Stop all looping sounds instantly
      if (!scanningAudio.current.paused) {
          scanningAudio.current.volume = 0; 
          scanningAudio.current.pause();
          scanningAudio.current.currentTime = 0;
          scanningAudio.current.loop = false;
      }
      warningAudio.current.pause();
      warningAudio.current.currentTime = 0;

      // 2. Play success sound immediately at full volume
      successAudio.current.volume = 1;
      successAudio.current.currentTime = 0;
      successAudio.current.play().catch(() => {});
      
      // --- End Success Sound Fix ---

      // Stop camera instantly
      const stream = videoRef.current?.srcObject;
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (videoRef.current) videoRef.current.srcObject = null;

      // Capture snapshot
      if (videoRef.current) {
        const canvas = document.createElement("canvas");
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const base64Image = canvas.toDataURL("image/jpeg");

        fetch("http://localhost:5000/savecapture", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: base64Image }),
        }).catch(err => console.error("Save capture error:", err));
      }

      // Navigate after success sound plays for a moment
      setTimeout(() => navigate("/success"), 1200);
    }

    return () => {
        clearTimeout(progressTimer);
        clearTimeout(fallbackTimer);
    };
  }, [faceAligned, progress, captured, navigate]);

  // The render block remains the same
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        background: "#1a1a2e",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Full Screen Video Background */}
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          objectFit: "contain",
          transform: "scaleX(-1)",
          zIndex: 1,
          maxWidth: "100%",
          maxHeight: "100%",
        }}
      />

      {/* Overlay Content */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          width: "100%",
        }}
      >
        {/* Face Detection Circle */}
        <div
          style={{
            width: CIRCLE_SIZE,
            height: OVAL_HEIGHT,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 40,
            border: `4px dashed ${faceAligned ? "#00ff90" : "#ff3b3b"}`,
            boxShadow: faceAligned
              ? "0 0 35px 8px rgba(0,255,144,0.5)"
              : "0 0 25px 6px rgba(255,59,59,0.4)",
            background: "transparent",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Scanning Animation Lines */}
          {faceAligned && !captured && (
            <>
              {/* Main scanning line */}
              <div
                style={{
                  position: "absolute",
                  top: `${scanLinePosition}px`,
                  left: 0,
                  width: "100%",
                  height: "3px",
                  background: "linear-gradient(90deg, transparent 0%, #00ff90 20%, #00ff90 80%, transparent 100%)",
                  boxShadow: "0 0 10px #00ff90",
                  transform: "translateY(-50%)",
                  zIndex: 3,
                }}
              />
              
              {/* Dotted scanning lines above and below */}
              {[...Array(8)].map((_, i) => (
                <div
                  key={`scan-dot-${i}`}
                  style={{
                    position: "absolute",
                    top: `${scanLinePosition + (i - 4) * 15}px`,
                    left: "50%",
                    width: "4px",
                    height: "4px",
                    borderRadius: "50%",
                    background: "#00ff90",
                    transform: "translateX(-50%)",
                    opacity: Math.max(0, 1 - Math.abs(i - 4) * 0.2),
                    boxShadow: "0 0 6px #00ff90",
                    zIndex: 3,
                  }}
                />
              ))}
              
              {/* Grid pattern overlay */}
              <svg
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  zIndex: 2,
                  opacity: 0.3,
                }}
                viewBox={`0 0 ${CIRCLE_SIZE} ${OVAL_HEIGHT}`}
              >
                <defs>
                  <pattern
                    id="scanGrid"
                    x="0"
                    y="0"
                    width="20"
                    height="20"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle
                      cx="10"
                      cy="10"
                      r="1"
                      fill="#00ff90"
                      opacity="0.4"
                    />
                  </pattern>
                </defs>
                <ellipse
                  cx={CIRCLE_SIZE / 2}
                  cy={OVAL_HEIGHT / 2}
                  rx={CIRCLE_SIZE / 2 - 10}
                  ry={OVAL_HEIGHT / 2 - 10}
                  fill="url(#scanGrid)"
                />
              </svg>
              
              {/* Corner indicators */}
              {[
                { top: "10%", left: "10%" },
                { top: "10%", right: "10%" },
                { bottom: "10%", left: "10%" },
                { bottom: "10%", right: "10%" }
              ].map((pos, i) => (
                <div
                  key={`corner-${i}`}
                  style={{
                    position: "absolute",
                    ...pos,
                    width: "20px",
                    height: "20px",
                    border: "2px solid #00ff90",
                    borderRadius: "3px",
                    zIndex: 3,
                    animation: `pulse 1.5s ease-in-out infinite ${i * 0.2}s`,
                  }}
                />
              ))}
            </>
          )}
        </div>

        {/* Progress Section */}
        <div 
          style={{ 
            width: CIRCLE_SIZE, 
            display: "flex", 
            flexDirection: "column", 
            alignItems: "center" 
          }}
        >
          {/* Progress Bar */}
          <div
            style={{
              background: "rgba(45, 55, 87, 0.8)",
              borderRadius: 8,
              height: 18,
              marginBottom: 16,
              width: "100%",
              overflow: "hidden",
              backdropFilter: "blur(10px)",
            }}
          >
            <div
              style={{
                background: faceAligned
                  ? "linear-gradient(90deg, #45c6ff 0%, #38a0f1 100%)"
                  : "#666",
                width: `${progress}%`,
                height: "100%",
                transition: "width 0.3s ease",
              }}
            />
          </div>

          {/* Progress Text */}
          <div
            style={{
              textAlign: "center",
              color: "#45c6ff",
              fontWeight: "bold",
              fontSize: 22,
              textShadow: "0 2px 4px rgba(0,0,0,0.8)",
            }}
          >
            {progress}%
            <br />
            <span
              style={{
                fontWeight: 500,
                color: faceAligned ? "#00ff90" : "#ff3b3b",
                fontSize: 16,
                textShadow: "0 1px 3px rgba(0,0,0,0.8)",
              }}
            >
              {faceAligned ? "Scanning in progress..." : "Align your face properly"}
            </span>
          </div>
        </div>
      </div>

      {/* Dark overlay for better contrast */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background: "rgba(0, 0, 0, 0.3)",
          zIndex: 1,
        }}
      />

      {/* CSS Animation Keyframes */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
};

export default AI_FaceScanning;