// src/pages/Cancel.js
import React from "react";
import { Link } from "react-router-dom";

const Cancel = () => {
  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>❌ Payment Cancelled</h1>
      <p style={styles.text}>Your payment was not completed. You can try again anytime.</p>
      <Link to="/dashboard" style={styles.button}>Return Home</Link>
    </div>
  );
};

const styles = {
  container: {
    textAlign: "center",
    padding: "50px",
  },
  heading: {
    color: "#e74c3c",
  },
  text: {
    margin: "20px 0",
  },
  button: {
    backgroundColor: "#3498db",
    color: "#fff",
    padding: "10px 20px",
    textDecoration: "none",
    borderRadius: "5px",
  },
};

export default Cancel;
