import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const BACKEND_PORT = 5050;

export default function LivePhotoCapture({ userEmail }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [photoUploaded, setPhotoUploaded] = useState(false);
  const [photoData, setPhotoData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const warningAudio = useRef(new Audio("sounds/warning.mp3"));
  const successAudio = useRef(new Audio("sounds/success.mp3"));

  const startCamera = async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      alert("Camera access denied or not found.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  useEffect(() => {
    if (!photoUploaded) startCamera();
    return stopCamera;
  }, [photoUploaded]);

  const handleCapture = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64Image = canvas.toDataURL("image/jpeg", 1.0);
    setPhotoData(base64Image);

    // Face detection
    const detectResponse = await fetch(`http://localhost:${BACKEND_PORT}/detectface`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: base64Image }),
    });
    const detectResult = await detectResponse.json();

    if (detectResult.face) {
      successAudio.current.play();

      const userEmail = localStorage.getItem("userEmail");
      if (!userEmail) {
        alert("User email missing from localStorage.");
        return;
      }

      const saveResponse = await fetch(`http://localhost:${BACKEND_PORT}/savecapture`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: base64Image,
          email: userEmail,
        }),
      });

      const saveResult = await saveResponse.json();
      if (saveResult.status === "saved") {
        setPhotoUploaded(true);
        stopCamera();
      } else {
        alert("Error saving photo: " + saveResult.error);
      }
    } else {
      warningAudio.current.play();
      alert("Face not detected. Please reposition yourself.");
    }
  };

  const handleRetake = () => {
    stopCamera();
    setPhotoUploaded(false);
    setPhotoData(null);
    setShowModal(false);
    setTimeout(() => startCamera(), 400);
  };

  const handleNext = () => {
    stopCamera();
    navigate("/nextstep");
  };

  const filename = "capturedphoto.jpg";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "90vh",
         marginTop: "3%",
        background: "#f4f7fa",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          background: "#fff",
          borderRadius: 15, // flat edges like AuthorityVerification
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
          padding: "36px 38px 28px 38px",
          maxWidth: 480,
          width: "90%",
          margin: "0 auto",
          justifyContent: "flex-start", // start from top
        }}
      >
        <div style={{ fontWeight: "bold", fontSize: 22, marginBottom: 8 }}>
          Upload <span style={{ color: "#2d7bff" }}>Live Photo</span>
        </div>
        <span style={{ color: "#666", fontSize: 14, marginBottom: 20 }}>
          Upload a photo of yourself holding your valid ID for verification.
        </span>

        {!photoUploaded ? (
          <>
            <div
              style={{
                width: 260,
                height: 260,
                border: "2px dashed #dedede",
                borderRadius: 18,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 22,
                background: "#fff",
                alignSelf: "center",
              }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: 14,
                }}
              />
            </div>

            <button
              style={{
                background: "#2d7bff",
                color: "#fff",
                fontWeight: 600,
                borderRadius: 8,
                fontSize: 16,
                padding: "10px 50px",
                marginBottom: 16,
                border: "none",
                boxShadow: "0 6px 24px #c5dfff",
                cursor: "pointer",
                alignSelf: "center",
              }}
              onClick={handleCapture}
            >
              Submit
            </button>
          </>
        ) : (
          <>
            <div
              style={{
                background: "#2d7bff",
                borderRadius: "50%",
                width: 70,
                height: 70,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 12,
                alignSelf: "center",
              }}
            >
              <svg fill="#fff" width="40" height="40" viewBox="0 0 32 32">
                <path d="M26 8L12.93 21.07l-6.93-7.06L4 16l8.93 8.57L28 10z" />
              </svg>
            </div>

            <div
              style={{
                marginBottom: 8,
                background: "#f7faff",
                border: "1px solid #e3e7ff",
                borderRadius: 12,
                padding: "7px 20px",
                fontSize: 16,
                cursor: "pointer",
                textAlign: "center",
                transition: "box-shadow 0.15s",
                display: "flex",
                alignItems: "center",
                gap: 8,
                justifyContent: "center",
              }}
              onClick={() => setShowModal(true)}
              title="Click to preview"
            >
              <span style={{ fontWeight: 600, color: "#154ad5" }}>{filename}</span>
              <svg fill="#154ad5" width="18" height="18" viewBox="0 0 24 24">
                <path d="M5 19h14v2H5zM19 4h-4V2H9v2H5a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H5V7h14v11zm-7-9c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            </div>

            <span
              style={{
                fontWeight: 600,
                color: "#125c14",
                fontSize: 16,
                marginBottom: 12,
                display: "block",
                textAlign: "center",
              }}
            >
              Photo Uploaded Successfully
            </span>

            <button
              style={{
                background: "#e2194d",
                color: "#fff",
                fontWeight: 600,
                borderRadius: 8,
                fontSize: 15,
                padding: "10px 60px",
                marginBottom: 12,
                marginTop: 8,
                border: "none",
                boxShadow: "0 2px 8px #e9eefa",
                cursor: "pointer",
                alignSelf: "center",
              }}
              onClick={handleRetake}
            >
              Retake
            </button>

            <button
              style={{
                background: "linear-gradient(90deg, #2c79ff, #4787ef 80%)",
                color: "#fff",
                fontWeight: 600,
                borderRadius: 8,
                fontSize: 16,
                padding: "10px 60px",
                marginTop: 20,
                border: "none",
                boxShadow: "0 6px 24px #c5dfff",
                cursor: "pointer",
                opacity: 1,
                alignSelf: "center",
              }}
              onClick={handleNext}
            >
              Next
            </button>
          </>
        )}
      </div>

      {showModal && (
        <div
          style={{
            position: "fixed",
            zIndex: 100,
            left: 0,
            top: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.43)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
          onClick={() => setShowModal(false)}
        >
          <img
            src={photoData}
            alt="Captured"
            style={{
              maxWidth: "90vw",
              maxHeight: "80vh",
              borderRadius: 10,
              border: "4px solid #fff",
              boxShadow: "0 8px 32px #2347ac44",
            }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
