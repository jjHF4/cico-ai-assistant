import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// --------------------- Icons ---------------------
const CloudIcon = () => (
  <svg width="40" height="40" fill="none" viewBox="0 0 44 44">
    <circle cx="20" cy="20" r="20" fill="#f4f7fa"/>
    <path d="M27 19.5A5.5 5.5 0 0 0 17.6 14.3 3.1 3.1 0 0 0 10.3 17.8c0 1.7 1.36 3.11 3.03 3.19h13.14A2.63 2.63 0 0 0 26.5 19.5zm-7 8.5v-7M17.5 23l2.5 2.5L22.5 23" stroke="#2d7bff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const GreenTickIcon = () => (
  <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
    <circle cx="44" cy="44" r="44" fill="#36d66b"/>
    <path d="M61 33L40 54L27 43" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const JPGIcon = () => (
  <svg width="34" height="34" viewBox="0 0 30 34" fill="none">
    <rect width="30" height="34" rx="10" fill="#2d7bff"/>
    <text x="8" y="22" fill="#fff" fontWeight="bold" fontSize="13">JPG</text>
  </svg>
);
const PNGIcon = () => (
  <svg width="34" height="34" viewBox="0 0 30 34" fill="none">
    <rect width="30" height="34" rx="10" fill="#00b987"/>
    <text x="8" y="22" fill="#fff" fontWeight="bold" fontSize="13">PNG</text>
  </svg>
);
const PDFIcon = () => (
  <svg width="34" height="34" viewBox="0 0 30 34" fill="none">
    <rect width="30" height="34" rx="10" fill="#c45b5b"/>
    <text x="8" y="22" fill="#fff" fontWeight="bold" fontSize="13">PDF</text>
  </svg>
);

function getFileTypeIcon(filename) {
  if (!filename) return null;
  const ext = filename.split('.').pop().toLowerCase();
  if (ext === "jpg" || ext === "jpeg") return <JPGIcon />;
  if (ext === "png") return <PNGIcon />;
  if (ext === "pdf") return <PDFIcon />;
  return <JPGIcon />;
}

// --------------------- Main Component ---------------------
export default function POADocumentUpload() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const successAudio = useRef(new Audio("/sounds/success.mp3"));
  const failedAudio = useRef(new Audio("/sounds/warning.mp3"));
  const inputRef = useRef();
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    setUploadError("");
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setProgress(0);

    const formData = new FormData();
    formData.append("file", file);

    axios.post("/api/validate_aadhaar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (progressEvent) => {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setProgress(percent);
      },
    })
    .then((response) => {
      setUploading(false);
      if (response.data.valid) {
        setSelectedFile(file);
        setUploaded(true);
        successAudio.current.play();
      } else {
        setUploadError("File is not a valid Aadhaar card.");
        failedAudio.current.play();
      }
    })
    .catch((error) => {
      setUploading(false);
      setUploadError(error.response?.data?.message || "Error verifying Aadhaar card.");
    });
  };

  const clearUpload = () => {
    setSelectedFile(null);
    setUploaded(false);
    setProgress(0);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f7f7fb" }}>
      <div
        style={{
          maxWidth: 380,
          margin: "44px auto",
          background: "#fff",
          borderRadius: 28,
          boxShadow: "0 4px 22px #e4e6fd",
          padding: "28px 18px 30px 18px",
          fontFamily: "Tahoma,sans-serif",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          height: "88vh", // same height logic as Self Declaration / Authority Verification
        }}
      >
        {/* -------- Header -------- */}
        <div>
          <div style={{ fontWeight: "bold", fontSize: "21px", marginBottom: "7px" }}>
            Upload <span style={{ color: "#2d7bff" }}>POA Proof</span>
          </div>
          <div style={{ fontSize: 13, color: "#232a39", marginBottom: 15 }}>
            Upload Aadhar Card as POA
          </div>
        </div>

        {/* -------- Upload Box -------- */}
        <div
          style={{
            border: "2px dashed #dae5f8",
            background: "#f8fbfc",
            borderRadius: 18,
            padding: "26px 10px 12px 10px",
            width: "100%",
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 18,
          }}
        >
          {!selectedFile && !uploading && (
            <>
              <button
                style={{
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                  marginBottom: 8,
                }}
                onClick={() => inputRef.current.click()}
              >
                <CloudIcon />
              </button>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                ref={inputRef}
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
              <span style={{ color: "#1c6cf5", fontWeight: 600, fontSize: 14 }}>
                Tap to upload document
              </span>
              <span
                style={{
                  color: "#7b859a",
                  fontSize: 12,
                  marginTop: 5,
                  textAlign: "center",
                }}
              >
                PNG, JPG or PDF (max. 800x800px)
              </span>
            </>
          )}

          {uploading && (
            <>
              {getFileTypeIcon(inputRef.current?.files[0]?.name)}
              <div
                style={{
                  width: "71%",
                  height: 7,
                  background: "#e0eaf7",
                  borderRadius: 5,
                  margin: "15px 0 7px 0",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${progress}%`,
                    background: "#36a4f4",
                    borderRadius: 5,
                    transition: "width 0.35s",
                  }}
                />
              </div>
              <span style={{ fontWeight: 600, fontSize: 13, color: "#222" }}>
                Uploading Document...
              </span>
              <span
                style={{ fontSize: 12, color: "#444", marginTop: 3 }}
              >
                {inputRef.current?.files[0]?.name}
              </span>
              <span style={{ color: "#929299", fontSize: 12, marginTop: 3 }}>
                {progress}%
              </span>
            </>
          )}

          {uploaded && (
            <>
              {getFileTypeIcon(selectedFile.name)}
              <GreenTickIcon />
              <span
                style={{
                  fontWeight: 600,
                  color: "#23b357",
                  fontSize: 15,
                  marginTop: 13,
                  marginBottom: 10,
                }}
              >
                Upload Complete
              </span>
              <span
                style={{
                  fontSize: 12,
                  color: "#4657af",
                  marginBottom: 9,
                  textAlign: "center",
                }}
              >
                {selectedFile.name}
              </span>
              <button
                onClick={clearUpload}
                style={{
                  border: "none",
                  background: "none",
                  color: "#2d7bff",
                  fontWeight: 500,
                  fontSize: 13,
                  cursor: "pointer",
                  textDecoration: "underline",
                  marginBottom: 6,
                }}
              >
                Clear Upload
              </button>
            </>
          )}

          {uploadError && (
            <span style={{ color: "red", fontSize: 12 }}>{uploadError}</span>
          )}
        </div>

        {/* -------- Next Button -------- */}
        <button
          onClick={() => navigate("/authority-verification")}
          disabled={!uploaded}
          style={{
            width: "100%",
            background: "#2d7bff",
            color: "#fff",
            fontWeight: 700,
            borderRadius: 8,
            fontSize: 16,
            padding: "13px 0",
            border: "none",
            boxShadow: "0 4px 18px #dde5fa",
            cursor: uploaded ? "pointer" : "not-allowed",
            opacity: uploaded ? 1 : 0.5,
            marginTop: 18,
          }}
        >
          Next
        </button>
      </div>
    </div>
  );
}
