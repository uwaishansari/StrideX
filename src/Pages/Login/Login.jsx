import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";
import { assets } from "../../assets/assets";
import { toast } from "react-toastify";
import styles from "./Login.module.css";

const Login = () => {
  const [currentState, setCurrentState] = useState("Login");
  const {
    token,
    setToken,
    setAdminToken,
    setUserName,
    setUserEmail,
    setWishlist,
    loadWishlistForEmail,
    backendUrl,
    getUserCart,
  } = useContext(ShopContext);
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

  const isSignUp = currentState === "Sign Up";

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: "", cls: "" };
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd) || pwd.length >= 12) score += 1;
    if (score <= 1) return { score: 1, label: "Weak", cls: styles.strengthWeak };
    if (score === 2) return { score: 2, label: "Medium", cls: styles.strengthMedium };
    return { score: 3, label: "Strong", cls: styles.strengthStrong };
  };

  const strength = getPasswordStrength(password);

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
      if (isSignUp) {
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
      {/* Animated Ambient Stage */}
      <div className={styles.bgGrid} aria-hidden="true"></div>
      <div className={styles.orbPrimary} aria-hidden="true"></div>
      <div className={styles.orbSecondary} aria-hidden="true"></div>
      <div className={styles.sparks} aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
      </div>

      {/* Split Glass Showcase Card */}
      <div className={styles.authShell}>
        <div className={styles.topBeam} aria-hidden="true"></div>

        {/* Left Animated Brand Showcase */}
        <div className={styles.showcasePanel}>
          <div className={styles.showcaseTop}>
            <span className={styles.accessBadge}>
              <span className={styles.liveDot}></span>
              {isSignUp ? "MEMBERSHIP OPEN" : "EXCLUSIVE ACCESS"}
            </span>
          </div>

          <div className={styles.sneakerStage}>
            <div className={styles.haloGlow}></div>
            <div className={styles.orbitRingOuter}></div>
            <div className={styles.orbitRingInner}></div>
            <img
              src={assets.shoe2_2}
              alt="StrideX Featured Sneaker"
              className={styles.showcaseShoe}
            />
          </div>

          <div key={`copy-${currentState}`} className={styles.showcaseCopy}>
            <h1 className={styles.showcaseHeading}>
              {isSignUp ? (
                <>
                  JOIN THE <span>MOVEMENT</span>
                </>
              ) : (
                <>
                  STEP INTO THE <span>FUTURE</span>
                </>
              )}
            </h1>
            <p className={styles.showcaseDesc}>
              {isSignUp
                ? "Unlock member drops, instant order tracking, wishlist sync, and exclusive launch pricing."
                : "Sign in to access your orders, saved wishlist, faster checkout, and curated sneaker drops."}
            </p>

            <div className={styles.trustRow}>
              <div className={styles.trustStat}>
                <strong>20+</strong>
                <span>Brands</span>
              </div>
              <div className={styles.trustDivider}></div>
              <div className={styles.trustStat}>
                <strong>98%</strong>
                <span>Rated</span>
              </div>
              <div className={styles.trustDivider}></div>
              <div className={styles.trustStat}>
                <strong>24H</strong>
                <span>Express</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Animated Auth Form */}
        <div className={styles.card}>
          <form onSubmit={onSubmitHandler} className={styles.form}>
            {/* Header Branding */}
            <div className={styles.header}>
              <img
                src={assets.logo}
                alt="StrideX"
                className={styles.logo}
                onClick={() => navigate("/")}
              />
              <div key={`title-${currentState}`} className={styles.titleArea}>
                <h2 className={styles.title}>
                  {isSignUp ? "Create Account" : "Welcome Back"}
                </h2>
                <p className={styles.subtitle}>
                  {isSignUp
                    ? "Step into premium footwear luxury"
                    : "Sign in to your StrideX account"}
                </p>
              </div>
            </div>

            {/* Animated Sliding Tab Switcher */}
            <div className={styles.modeSwitcher} role="tablist" aria-label="Authentication mode">
              <div
                className={`${styles.modeSlider} ${isSignUp ? styles.modeSliderRight : ""}`}
                aria-hidden="true"
              ></div>
              <button
                type="button"
                role="tab"
                aria-selected={!isSignUp}
                onClick={() => setCurrentState("Login")}
                className={`${styles.modeBtn} ${!isSignUp ? styles.modeBtnActive : ""}`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isSignUp}
                onClick={() => setCurrentState("Sign Up")}
                className={`${styles.modeBtn} ${isSignUp ? styles.modeBtnActive : ""}`}
              >
                Register
              </button>
            </div>

            {/* Form Fields with Staggered Entrance */}
            <div key={`fields-${currentState}`} className={styles.fields}>
              {isSignUp ? (
                <>
                  <div className={`${styles.fieldGroup} ${styles.stagger1}`}>
                    <div className={styles.inputWrap}>
                      <span className={styles.iconCapsule} aria-hidden="true">
                        <i className={`fa-regular fa-user ${styles.inputIcon}`}></i>
                      </span>
                      <input
                        id="signup-name"
                        onChange={(e) => setName(e.target.value)}
                        value={name}
                        type="text"
                        className={styles.input}
                        placeholder=" "
                        autoComplete="name"
                        required
                      />
                      <label htmlFor="signup-name" className={styles.floatLabel}>
                        Full Name
                      </label>
                      <span className={styles.focusBeam} aria-hidden="true"></span>
                    </div>
                  </div>

                  <div className={`${styles.fieldGroup} ${styles.stagger2}`}>
                    <div className={styles.inputWrap}>
                      <span className={styles.iconCapsule} aria-hidden="true">
                        <i className={`fa-regular fa-envelope ${styles.inputIcon}`}></i>
                      </span>
                      <input
                        id="signup-email"
                        onChange={(e) => setEmail(e.target.value)}
                        value={email}
                        type="email"
                        className={styles.input}
                        placeholder=" "
                        autoComplete="email"
                        required
                      />
                      <label htmlFor="signup-email" className={styles.floatLabel}>
                        Email Address
                      </label>
                      <span className={styles.focusBeam} aria-hidden="true"></span>
                    </div>
                  </div>

                  <div className={`${styles.fieldGroup} ${styles.stagger3}`}>
                    <div className={styles.inputWrap}>
                      <span className={styles.iconCapsule} aria-hidden="true">
                        <i className={`fa-solid fa-phone ${styles.inputIcon}`}></i>
                      </span>
                      <input
                        id="signup-phone"
                        onChange={(e) => setPhone(e.target.value)}
                        value={phone}
                        type="tel"
                        className={styles.input}
                        placeholder=" "
                        autoComplete="tel"
                        required
                      />
                      <label htmlFor="signup-phone" className={styles.floatLabel}>
                        Phone Number
                      </label>
                      <span className={styles.focusBeam} aria-hidden="true"></span>
                    </div>
                  </div>

                  <div className={`${styles.fieldGroup} ${styles.stagger4}`}>
                    <div className={styles.inputWrap}>
                      <span className={styles.iconCapsule} aria-hidden="true">
                        <i className={`fa-solid fa-lock ${styles.inputIcon}`}></i>
                      </span>
                      <input
                        id="signup-password"
                        onChange={(e) => setPassword(e.target.value)}
                        value={password}
                        type={showPassword ? "text" : "password"}
                        className={`${styles.input} ${styles.inputWithEye}`}
                        placeholder=" "
                        autoComplete="new-password"
                        minLength={8}
                        required
                      />
                      <label htmlFor="signup-password" className={styles.floatLabel}>
                        Password (min 8 chars)
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className={styles.eyeBtn}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        <i className={showPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}></i>
                      </button>
                      <span className={styles.focusBeam} aria-hidden="true"></span>
                    </div>
                    {password && (
                      <div className={styles.strengthRow}>
                        <div className={styles.strengthTrack}>
                          <div
                            className={`${styles.strengthFill} ${strength.cls}`}
                            style={{ width: `${(strength.score / 3) * 100}%` }}
                          ></div>
                        </div>
                        <span className={styles.strengthLabel}>{strength.label}</span>
                      </div>
                    )}
                  </div>

                  <div className={`${styles.fieldGroup} ${styles.stagger5}`}>
                    <div className={styles.inputWrap}>
                      <span className={styles.iconCapsule} aria-hidden="true">
                        <i className={`fa-solid fa-shield-halved ${styles.inputIcon}`}></i>
                      </span>
                      <input
                        id="signup-confirm-password"
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        value={confirmPassword}
                        type={showConfirmPassword ? "text" : "password"}
                        className={`${styles.input} ${styles.inputWithEye}`}
                        placeholder=" "
                        autoComplete="new-password"
                        minLength={8}
                        required
                      />
                      <label htmlFor="signup-confirm-password" className={styles.floatLabel}>
                        Confirm Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className={styles.eyeBtn}
                        aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                      >
                        <i className={showConfirmPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}></i>
                      </button>
                      <span className={styles.focusBeam} aria-hidden="true"></span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className={`${styles.fieldGroup} ${styles.stagger1}`}>
                    <div className={styles.inputWrap}>
                      <span className={styles.iconCapsule} aria-hidden="true">
                        <i className={`fa-regular fa-envelope ${styles.inputIcon}`}></i>
                      </span>
                      <input
                        id="login-email"
                        onChange={(e) => setEmail(e.target.value)}
                        value={email}
                        type="email"
                        className={styles.input}
                        placeholder=" "
                        autoComplete="email"
                        required
                      />
                      <label htmlFor="login-email" className={styles.floatLabel}>
                        Email Address
                      </label>
                      <span className={styles.focusBeam} aria-hidden="true"></span>
                    </div>
                  </div>

                  <div className={`${styles.fieldGroup} ${styles.stagger2}`}>
                    <div className={styles.inputWrap}>
                      <span className={styles.iconCapsule} aria-hidden="true">
                        <i className={`fa-solid fa-lock ${styles.inputIcon}`}></i>
                      </span>
                      <input
                        id="login-password"
                        onChange={(e) => setPassword(e.target.value)}
                        value={password}
                        type={showLoginPassword ? "text" : "password"}
                        className={`${styles.input} ${styles.inputWithEye}`}
                        placeholder=" "
                        autoComplete="current-password"
                        required
                      />
                      <label htmlFor="login-password" className={styles.floatLabel}>
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className={styles.eyeBtn}
                        aria-label={showLoginPassword ? "Hide password" : "Show password"}
                      >
                        <i className={showLoginPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}></i>
                      </button>
                      <span className={styles.focusBeam} aria-hidden="true"></span>
                    </div>
                    <div className={styles.forgotRow}>
                      <button
                        type="button"
                        onClick={() =>
                          toast.info("Contact support@stridex.com to reset your password.")
                        }
                        className={styles.forgot}
                      >
                        Forgot password?
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Animated Submit Button */}
            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              <span className={styles.btnSheen} aria-hidden="true"></span>
              {isSubmitting ? (
                <>
                  <i className={`fa-solid fa-circle-notch ${styles.spinner}`}></i>
                  {isSignUp ? "CREATING ACCOUNT..." : "SIGNING IN..."}
                </>
              ) : (
                <>
                  <span>{isSignUp ? "CREATE ACCOUNT" : "SIGN IN"}</span>
                  <i className="fa-solid fa-arrow-right"></i>
                </>
              )}
            </button>

            {/* Footer Switch Link */}
            <div className={styles.toggleArea}>
              <p className={styles.toggleText}>
                {isSignUp ? "Already have an account?" : "New to StrideX?"}
                <button
                  type="button"
                  onClick={() => setCurrentState(isSignUp ? "Login" : "Sign Up")}
                  className={styles.toggleLink}
                >
                  {isSignUp ? "Sign In Now" : "Create an Account"}
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
