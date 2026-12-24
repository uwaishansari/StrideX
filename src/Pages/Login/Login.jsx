import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";
import { assets } from "../../assets/assets";
import { toast } from "react-toastify";
import styles from "./Login.module.css";

const Login = () => {
  const [currentState, setCurrentState] = useState("Login");
  const { token, setToken, setAdminToken, setUserName, setUserEmail, setWishlist, loadWishlistForEmail, backendUrl, getUserCart } = useContext(ShopContext);
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already logged in, redirect to home
  useEffect(() => {
    if (token) {
      navigate("/");
    }
  }, [token, navigate]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const fetchWithTimeout = async (url, options, timeoutMs = 25000) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (currentState === "Sign Up") {
        if (name.trim().length < 2) {
          toast.error("Name must be at least 2 characters!");
          return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          toast.error("Please enter a valid email address!");
          return;
        }

        const phoneRegex = /^[0-9]{10}$/;
        if (!phoneRegex.test(phone.trim())) {
          toast.error("Please enter a valid 10-digit phone number!");
          return;
        }

        if (password !== confirmPassword) {
          toast.error("Passwords do not match!");
          return;
        }
        if (password.length < 8) {
          toast.error("Password must be at least 8 characters!");
          return;
        }

        const response = await fetchWithTimeout(`${backendUrl}/api/user/register`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name, email, phone, password }),
        });
        const data = await response.json();
        if (data.success) {
          setToken(data.token);
          setUserName(data.user.name);
          setUserEmail(data.user.email);
          setWishlist(loadWishlistForEmail(data.user.email));
          localStorage.setItem("token", data.token);
          localStorage.setItem("userName", data.user.name);
          localStorage.setItem("userEmail", data.user.email);
          toast.success("Account Created Successfully!");
          navigate("/");
        } else {
          toast.error(data.message);
        }
      } else {
        if (email.toLowerCase() === "admin@stridex.com") {
          const response = await fetchWithTimeout(`${backendUrl}/api/user/admin`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
          });
          const data = await response.json();
          if (data.success) {
            setAdminToken(data.token);
            sessionStorage.setItem("adminToken", data.token);
            localStorage.removeItem("adminToken");
            toast.success("Welcome Admin to StrideX Dashboard!");
            navigate("/admin");
            return;
          } else {
            toast.error(data.message);
            return;
          }
        }

        const response = await fetchWithTimeout(`${backendUrl}/api/user/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        });
        const data = await response.json();
        if (data.success) {
          setToken(data.token);
          setUserName(data.user.name);
          setUserEmail(data.user.email);
          setWishlist(loadWishlistForEmail(data.user.email));
          localStorage.setItem("token", data.token);
          localStorage.setItem("userName", data.user.name);
          localStorage.setItem("userEmail", data.user.email);
          getUserCart(data.token);
          toast.success("Welcome Back!");
          navigate("/");
        } else {
          toast.error(data.message);
        }
      }
    } catch (error) {
      console.error("Auth Error:", error);
      if (error.name === "AbortError") {
        toast.error("Server is waking up. Please try again in a few seconds.");
      } else {
        toast.error("Authentication failed. Please check your connection and try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* Decorative Radial Background Lights */}
      <div className={styles.bgLight}></div>

      {/* Main Glassmorphic Card */}
      <div className={styles.card}>
        {/* Sleek top glowing border bar */}
        <div className={styles.topGlow}></div>

        <form onSubmit={onSubmitHandler} className={styles.form}>
          {/* Header Branding */}
          <div className={styles.header}>
            <img
              src={assets.logo}
              alt="StrideX"
              className={styles.logo}
              onClick={() => navigate("/")}
            />
            <div className={styles.titleArea}>
              <h2 className={styles.title}>
                {currentState === "Login" ? "Sign In" : "Create Account"}
              </h2>
              <p className={styles.subtitle}>
                {currentState === "Login" ? "Premium Access" : "Join StrideX and step into premium footwear luxury"}
              </p>
            </div>
          </div>

          {/* Form Fields */}
          <div className={styles.fields}>
            {currentState === "Sign Up" ? (
              <>
                <div className={styles.fieldGroup}>
                  <input
                    onChange={(e) => setName(e.target.value)}
                    value={name}
                    type="text"
                    className={styles.input}
                    placeholder="Full Name"
                    required
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <input
                    onChange={(e) => setEmail(e.target.value)}
                    value={email}
                    type="email"
                    className={styles.input}
                    placeholder="Email Address"
                    required
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <input
                    onChange={(e) => setPhone(e.target.value)}
                    value={phone}
                    type="tel"
                    className={styles.input}
                    placeholder="Phone Number"
                    required
                  />
                </div>

                <div className={styles.fieldGroup} style={{ position: "relative" }}>
                  <input
                    onChange={(e) => setPassword(e.target.value)}
                    value={password}
                    type={showPassword ? "text" : "password"}
                    className={styles.input}
                    placeholder="Password (min 8 chars)"
                    minLength={8}
                    required
                  />
                  <span 
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: "absolute",
                      right: "15px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      cursor: "pointer",
                      color: "#a1a1aa",
                      zIndex: 10
                    }}
                  >
                    <i className={showPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}></i>
                  </span>
                </div>

                <div className={styles.fieldGroup} style={{ position: "relative" }}>
                  <input
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    value={confirmPassword}
                    type={showConfirmPassword ? "text" : "password"}
                    className={styles.input}
                    placeholder="Confirm Password"
                    minLength={8}
                    required
                  />
                  <span 
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{
                      position: "absolute",
                      right: "15px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      cursor: "pointer",
                      color: "#a1a1aa",
                      zIndex: 10
                    }}
                  >
                    <i className={showConfirmPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}></i>
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>Email Address</label>
                  <input
                    onChange={(e) => setEmail(e.target.value)}
                    value={email}
                    type="email"
                    className={styles.input}
                    placeholder="name@example.com"
                    required
                  />
                </div>

                 <div className={styles.fieldGroup}>
                  <div className={styles.passRow}>
                    <label className={styles.label}>Password</label>
                    <span onClick={() => {}} className={styles.forgot}>
                      Forgot password?
                    </span>
                  </div>
                  <div style={{ position: "relative" }}>
                    <input
                      onChange={(e) => setPassword(e.target.value)}
                      value={password}
                      type={showLoginPassword ? "text" : "password"}
                      className={styles.input}
                      placeholder="Enter password"
                      required
                    />
                    <span 
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      style={{
                        position: "absolute",
                        right: "15px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        cursor: "pointer",
                        color: "#a1a1aa",
                        zIndex: 10
                      }}
                    >
                      <i className={showLoginPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}></i>
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Submit Button */}
          <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
            {isSubmitting
              ? currentState === "Login"
                ? "SIGNING IN..."
                : "CREATING ACCOUNT..."
              : currentState === "Login"
                ? "SIGN IN"
                : "Register"}
          </button>

          {/* Toggle Screen Links */}
          <div className={styles.toggleArea}>
            {currentState === "Login" ? (
              <p className={styles.toggleText}>
                New to StrideX?{" "}
                <span
                  onClick={() => setCurrentState("Sign Up")}
                  className={styles.toggleLink}
                >
                  Create an account
                </span>
              </p>
            ) : (
              <p className={styles.toggleText}>
                Already have an account?{" "}
                <span
                  onClick={() => setCurrentState("Login")}
                  className={styles.toggleLink}
                >
                  Login Now
                </span>
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;