import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { collection, addDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import Navbar from "./Navbar";
import "./Auth.css";

const Register = () => {
  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      console.log("Attempting to create Auth user with email:", email);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      console.log("Auth user created successfully. UID:", user.uid);

      console.log("Attempting to add user data to Firestore for UID:", user.uid);
      await addDoc(collection(db, "users"), {
        uid: user.uid,
        name,
        lastName,
        email,
        createdAt: new Date().toISOString(),
      });
      console.log("Firestore document added successfully");

      console.log("Redirecting to login...");
      navigate("/login");
    } catch (err) {
      console.error("Detailed error:", err.code, err.message);
      let errorMsg = "Registration failed. Please check your input.";
      if (err.code === "auth/email-already-in-use") errorMsg = "Email already in use.";
      else if (err.code === "auth/weak-password") errorMsg = "Password must be at least 6 characters.";
      else if (err.code === "permission-denied") errorMsg = "Firestore permission denied. Check rules.";
      else if (err.code === "network-error") errorMsg = "Network issue. Try again.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="auth-wrapper">
        <div className="auth-card">
          <h3 className="auth-title">Create a DEV@Deakin Account</h3>
          <form onSubmit={handleSubmit} className="auth-form">
            <label>Name*</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
            />
            <label>Last Name*</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              disabled={loading}
            />
            <label>Email*</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
            <label>Password*</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              disabled={loading}
            />
            <label>Confirm password*</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={loading}
            />
            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? "Creating..." : "Create"}
            </button>
          </form>
          {error && <p className="error-msg">{error}</p>}
          <p className="switch-text">
            Already have an account?{" "}
            <Link to="/login" className="switch-link">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;