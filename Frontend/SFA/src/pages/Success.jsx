// src/pages/Success.js
import React from "react";
import { Link } from "react-router-dom";

const Success = () => {
  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>🎉 Payment Successful!</h1>
      <p style={styles.text}>Thank you for your payment. Your transaction has been completed.</p>
      <Link to="/dashboard" style={styles.button}>Go to Home</Link>
    </div>
  );
};

const styles = {
  container: {
    textAlign: "center",
    padding: "50px",
  },
  heading: {
    color: "#2ecc71",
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

export default Success;
