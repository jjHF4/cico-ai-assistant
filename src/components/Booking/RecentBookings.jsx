import React, { useEffect, useState } from "react";
import { GrUpdate } from "react-icons/gr";
import { MdDeleteForever } from "react-icons/md";


export default function RecentBookings({ data = [], showModify = false, onModifyClick, onDeleteClick}) {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/recent-bookings")
      .then((res) => res.json())
      .then((data) => setRows(data))
      .catch((err) => console.error("Error fetching data", err));
  }, []);

  // Improved styles
  const thStyle = {
    border: "1px solid #0b5ee3",
    padding: "14px 16px",
    fontSize: 13,
    fontFamily: "Tahoma, sans-serif",
    fontWeight: "600",
    whiteSpace: "nowrap",
    textAlign: "left",
  };

  const tdStyle = {
    border: "1px solid #ccc",
    padding: "12px 16px",
    fontSize: 12,
    fontFamily: "Tahoma, sans-serif",
    whiteSpace: "nowrap",
  };

  const modifyBtnStyle = {
    padding: "6px 10px",
    fontSize: "13px",
    cursor: "pointer",
    border: "none",
    background: "transparent",
    marginRight: "4px",
  };

  return (
    <div style={{ 
      width: "100%", 
      overflowX: "auto", 
      marginTop: "10%",
      padding: "0 20px" 
    }}>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontFamily: "Tahoma, sans-serif",
          backgroundColor: "#ffffff",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >
        <thead>
          <tr style={{ backgroundColor: "#0b5ee3", color: "#fff" }}>
            <th style={{ ...thStyle, minWidth: "120px" }}>Booking ID</th>
            <th style={{ ...thStyle, minWidth: "180px" }}>Guest Name</th>
            <th style={{ ...thStyle, minWidth: "130px" }}>Phone</th>
            <th style={{ ...thStyle, minWidth: "200px" }}>Email</th>
            <th style={{ ...thStyle, minWidth: "100px" }}>Nationality</th>
            <th style={{ ...thStyle, minWidth: "110px" }}>Check-in</th>
            <th style={{ ...thStyle, minWidth: "110px" }}>Check-out</th>
            <th style={{ ...thStyle, minWidth: "100px" }}>Status</th>
            <th style={{ ...thStyle, minWidth: "120px" }}>Booking Date</th>
            <th style={{ ...thStyle, minWidth: "130px" }}>Payment Status</th>
            {showModify && <th style={{ ...thStyle, minWidth: "120px" }}>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const bgColor = index % 2 === 0 ? "#e8f0fe" : "#fff";
            return (
              <tr 
                key={row.booking_id} 
                style={{ 
                  backgroundColor: bgColor,
                  transition: "background-color 0.2s"
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#d4e4fd"}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = bgColor}
              >
                <td style={tdStyle}>{row.booking_id}</td>
                <td style={tdStyle}>{row.guestName}</td>
                <td style={tdStyle}>{row.phone}</td>
                <td style={tdStyle}>{row.email}</td>
                <td style={tdStyle}>{row.nationality}</td>
                <td style={tdStyle}>{row.checkin_date}</td>
                <td style={tdStyle}>{row.checkout_date}</td>
                <td style={tdStyle}>
                  <span style={{
                    padding: "4px 10px",
                    borderRadius: "12px",
                    fontSize: "11px",
                    fontWeight: "600",
                    backgroundColor: row.booking_status === "Confirmed" ? "#d4edda" : "#fff3cd",
                    color: row.booking_status === "Confirmed" ? "#155724" : "#856404",
                  }}>
                    {row.booking_status}
                  </span>
                </td>
                <td style={tdStyle}>{row.booking_date}</td>
                <td style={tdStyle}>
                  <span style={{
                    padding: "4px 10px",
                    borderRadius: "12px",
                    fontSize: "11px",
                    fontWeight: "600",
                    backgroundColor: row.payment_status === "Prepaid" ? "#d1ecf1" : "#f8d7da",
                    color: row.payment_status === "Prepaid" ? "#0c5460" : "#721c24",
                  }}>
                    {row.payment_status}
                  </span>
                </td>
                {showModify && (
                  <td style={tdStyle}>
                    <button 
                      style={modifyBtnStyle} 
                      onClick={() => onModifyClick && onModifyClick(row)}
                      title="Modify Booking"
                    >
                      <GrUpdate style={{color: "#0b5ee3", fontSize: "16px"}} />
                    </button>
                    <button 
                      style={modifyBtnStyle} 
                      onClick={() => onDeleteClick && onDeleteClick(row.booking_id)}
                      title="Delete Booking"
                    >
                      <MdDeleteForever style={{color: "#dc3545", fontSize: "18px"}} />
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
