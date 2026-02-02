import React, { useEffect, useState } from "react";

export default function ChefOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const ws = new WebSocket(`${window.location.origin.replace("http", "ws")}/ws/orders`);

    ws.onopen = () => {
      console.log("Chef WebSocket connected");
    };

   ws.onmessage = (event) => {
  const order = JSON.parse(event.data);
  setOrders(prev => [...prev, order]);

  // Notification
const audio = new Audio("/sounds/notification.mp3");
audio.play().catch(err => console.log("Audio blocked:", err));
3
};


    ws.onclose = () => {
      console.log("Chef WebSocket closed");
    };

    return () => ws.close();
  }, []);

  const updateStatus = async(orderId, status) => {
    await fetch("/order/status", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ order_id: orderId, status})
    });

    setOrders(prev => 
      prev.map(o => 
        o.order_id === orderId ? {...o, status } : o
      )
    );
  };

  return (
    <div style={{ padding: 20 }}>
     {orders.map((o) => (
  <div key={o.order_id} style={{
    background: "#fff2cc",
    padding: 16,
    marginTop: 12,
    borderRadius: 10
  }}>
    <h3>Order #{o.order_id}</h3>
    <p><b>Room Number:</b> {o.room}</p>
    <p><b>Item:</b> {o.item}</p>
    <p><b>Quantity:</b> {o.quantity}</p>
    <p><b>Total:</b> ₹{o.total}</p>
    <p><b>Status:</b> {o.status}</p>

    {o.status === "NEW" && (
      <button onClick={() => updateStatus(o.order_id, "ACCEPTED")}>
        Accept
      </button>
    )}

    {o.status === "ACCEPTED" && (
      <button onClick={() => updateStatus(o.order_id, "READY")}>
        Mark Ready
      </button>
    )}
  </div>
))}

    </div>
  );
}
