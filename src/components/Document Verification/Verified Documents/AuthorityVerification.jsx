import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

// Lock icon SVG as shown in image
const LockIcon = () => (
  <svg width="75" height="75" viewBox="0 0 75 75" fill="none">
    <rect x="18" y="34" width="40" height="29" rx="8" fill="#fdc33a"/>
    <rect x="29" y="25" width="18" height="15" rx="9" stroke="#fdc33a" strokeWidth="3" fill="none"/>
    <circle cx="37.5" cy="49.5" r="3.5" fill="#fff"/>
    <rect x="36.1" y="46.5" width="2.8" height="7.5" rx="1" fill="#fff"/>
    <path d="M56 62c3.2-3.8 6.3-7.3 7-11.6.7-4.3-1.5-10.1-7-11.6" stroke="#f9e393" strokeWidth="3" fill="none"/>
  </svg>
);

// Blue tick, same as provided earlier, reused here
const BlueTickIcon = () => (
  <svg width="58" height="58" viewBox="0 0 88 88" fill="none">
    <circle cx="44" cy="44" r="44" fill="#36a4f4"/>
    <path d="M61 33L40 54L27 43" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default function AuthorityVerification() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const navigate = useNavigate();

  // Handle OTP change
  const handleChange = (index, value) => {
    if (/^[0-9]?$/.test(value)) {
      const updated = [...otp];
      updated[index] = value;
      setOtp(updated);
      // Auto-focus next box
      if (value && index < 5) {
        document.getElementById(`otp-${index + 1}`).focus();
      }
    }
  };

  // Resend handler (dummy)
  const handleResend = () => {
    setOtp(["", "", "", "", "", ""]);
    document.getElementById("otp-0").focus();
  };

  // Handle verify code (dummy)
  const handleVerify = () => { /* API call would go here */ };

  // Move to next on button click
  const handleNext = () => {
    navigate("/POI");
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f7f8fa",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
    }}>
      <div style={{
        position: "relative",
        width: 340,
        margin: "44px auto",
        padding: "22px 15px 20px 15px",
        background: "#fff",
        borderRadius: 18,
        boxShadow: "0 3px 19px #e1e4fd",
        fontFamily: "Tahoma, sans-serif"
      }}>

        <div style={{ fontWeight: "bold", fontSize: "18px", marginBottom: "6px", marginTop: "6px", letterSpacing: 0.3 }}>
          Authority Verification
        </div>
        <div style={{ fontSize: 13, color: "#232a39", marginBottom: 13 }}>
          Verification will be done through UIDAI
        </div>
        <div style={{
          background: "#f8fbfd",
          borderRadius: 13,
          boxShadow: "0 1px 6px #ededed",
          padding: "19px 10px 18px 10px",
          marginBottom: 14,
          display: "flex", flexDirection: "column", alignItems: "center"
        }}>
          <LockIcon />
          <div style={{ fontWeight: 700, fontSize: "15px", margin: "19px 0 5px 0" }}>Enter OTP Code</div>
          <div style={{ color: "#7d7d7d", fontSize: "12px", marginBottom: 10, textAlign: "center" }}>
            Enter the 6-digit OTP received on registered mobile.<br />
            Lorem ipsum dolor sit amet, consectetur adipiscing elit.
          </div>
          {/* OTP input */}
          <div style={{ display: "flex", gap: 12, justifyContent: "center", margin: "12px 0 9px 0" }}>
            {otp.map((v, i) => (
              <input
                key={i}
                id={`otp-${i}`}
                maxLength={1}
                value={v}
                autoFocus={i === 0}
                onChange={e => handleChange(i, e.target.value)}
                style={{
                  width: 42, height: 48,
                  border: "2px solid #dbe6fb",
                  borderRadius: 10,
                  fontSize: 24, fontWeight: "bold",
                  background: "#f1f7fd",
                  color: "#212c48",
                  boxShadow: v ? "0 2px 7px #becffc35" : "none",
                  textAlign: "center",
                  outline: "none",
                  transition: "border-color 0.2s"
                }}
              />
            ))}
          </div>
          <div style={{
            fontSize: 14,
            color: "#278dff",
            fontWeight: 600,
            marginBottom: 9,
            cursor: "pointer"
          }} onClick={handleResend}>
            Resend Code
          </div>
          <button style={{
            width: "80%",
            background: "#36d66b",
            color: "#fff",
            fontWeight: 700,
            borderRadius: 30,
            fontSize: 17,
            padding: "13px 0",
            border: "none",
            boxShadow: "0 4px 18px #e3ffe1",
            cursor: "pointer",
            margin: "7px 0 3px 0"
          }} onClick={handleVerify}>Verify Code</button>
          {/* Blue tick like sample below OTP UI */}
          <div style={{
            margin: "17px auto 0 auto",
            display: "flex",
            justifyContent: "center"
          }}>
            <BlueTickIcon />
          </div>
        </div>
        <button style={{
          width: "100%",
          background: "#2176eb",
          color: "#fff",
          fontWeight: 700,
          borderRadius: 10,
          fontSize: 20,
          padding: "12px 0",
          marginTop: 4,
          border: "none",
          boxShadow: "0 6px 19px #d1e0fd",
          cursor: "pointer"
        }} onClick={handleNext}>
          Next
        </button>
      </div>
    </div>
  );
}
