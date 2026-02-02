import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";

const RightIcon = () => (
  <img src="/6928921.png" alt="Verified" style={{ width: 26, height: 26, marginRight: 8 }} />
);
const WrongIcon = () => (
  <img src="/6659895.png" alt="Not Verified" style={{ width: 26, height: 26, marginRight: 8 }} />
);

const PreVerificationStatus = ({ status = {} }) => {
  const navigate = useNavigate();
  const [bookingDetails, setBookingDetails] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const userEmail = localStorage.getItem('userEmail');

    if (userEmail) {
      fetch(`http://localhost:5000/api/preverification?email=${encodeURIComponent(userEmail)}`)
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch booking details');
          return res.json();
        })
        .then((data) => {
          // ✅ Ensure all fields have fallback "N/A" if email not found or data empty
          const safeData = {
            booking_id: data.booking_id || "N/A",
            guest_name: data.guest_name || "N/A",
            booking_date: data.booking_date || "N/A",
            booking_channel: data.booking_channel || "N/A",
            no_of_rooms: data.no_of_rooms || "N/A",
            no_of_guests: data.no_of_guests || "N/A",
          };
          setBookingDetails(safeData);
        })
        .catch((err) => {
          console.error("Fetch error:", err);
          setError(err.message);
          // still render UI with N/A data if error
          setBookingDetails({
            booking_id: "N/A",
            guest_name: "N/A",
            booking_date: "N/A",
            booking_channel: "N/A",
            no_of_rooms: "N/A",
            no_of_guests: "N/A",
          });
        });
    } else {
      setError('User email not found for fetching booking details');
      // show fallback data
      setBookingDetails({
        booking_id: "N/A",
        guest_name: "N/A",
        booking_date: "N/A",
        booking_channel: "N/A",
        no_of_rooms: "N/A",
        no_of_guests: "N/A",
      });
    }
  }, []);

  if (!bookingDetails) return <div>Loading booking details...</div>;

  const allVerified =
    status.livePhoto === "verified" &&
    status.poiPoa === "verified" &&
    status.invoice === "verified";

  const goToSelfDeclaration = () => navigate('/self-declaration');

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>WELCOME TO RABINNSON HOTELS | Pre Check-In System</h2>

        <div>
          Booking ID: {bookingDetails.booking_id} &nbsp; Guest Name: {bookingDetails.guest_name}
        </div>
        <div>
          Date of Booking: {bookingDetails.booking_date} &nbsp; Booking Channel: {bookingDetails.booking_channel}
        </div>
        <div>Hotel Name: RABINNSON HOTELS</div>
        <div>
          No of Rooms: {bookingDetails.no_of_rooms} &nbsp; No of Guests: {bookingDetails.no_of_guests}
        </div>

        <p style={styles.note}>
          Please upload required documents to proceed with verification for Pre Check-in Process.
        </p>
      </div>

      <button style={styles.startBtn} onClick={goToSelfDeclaration}>Get Start</button>

      <div style={styles.statusList}>
        <StatusBox label="LIVE PHOTO CAPTURE OF GUEST" status={status.livePhoto} />
        <StatusBox label="POI & POA AS AADHAR & PAN CARD" status={status.poiPoa} />
        <StatusBox label="INVOICE & PAYMENT PROOF" status={status.invoice} />
      </div>

      <button style={{ ...styles.finishBtn, opacity: allVerified ? 1 : 0.5 }} disabled={!allVerified}>
        Finish
      </button>
    </div>
  );
};

const StatusBox = ({ label, status }) => {
  const isVerified = status === "verified";
  return (
    <div
      style={{
        ...styles.statusBox,
        backgroundColor: isVerified ? "#d4edda" : "#f8d7da",
        color: isVerified ? "#155724" : "#721c24",
        borderColor: isVerified ? "#c3e6cb" : "#f5c6cb",
      }}
    >
      {isVerified ? <RightIcon /> : <WrongIcon />}
      <span style={styles.statusText}>
        {label} — {isVerified ? "VERIFIED" : "NOT VERIFIED"}
      </span>
    </div>
  );
};

const styles = {
  container: {
    width: "80%",
    margin: "85px auto",
    padding: "20px",
    borderRadius: "12px",
    background: "linear-gradient(180deg, #f5f7fa, #e6ebf0)",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
    fontFamily: "Tahoma, sans-serif",
    textAlign: "center",
  },
  header: {
    marginBottom: "20px",
  },
  title: {
    color: "#003366",
    marginBottom: "10px",
  },
  note: {
    fontStyle: "italic",
    color: "#555",
  },
  startBtn: {
    backgroundColor: "#007bff",
    color: "#fff",
    border: "none",
    padding: "10px 25px",
    borderRadius: "8px",
    fontSize: "16px",
    cursor: "pointer",
    marginBottom: "20px",
    transition: "background-color 0.3s ease",
  },
  statusList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    margin: "20px 0",
  },
  statusBox: {
    border: "1px solid",
    borderRadius: "8px",
    padding: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
  },
  statusText: {
    fontSize: "15px",
  },
  finishBtn: {
    backgroundColor: "#28a745",
    color: "#fff",
    border: "none",
    padding: "10px 25px",
    borderRadius: "8px",
    fontSize: "16px",
    cursor: "pointer",
    transition: "opacity 0.3s ease",
  },
};

export default PreVerificationStatus;
