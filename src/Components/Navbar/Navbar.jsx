import React, { useState, useContext, useEffect, useRef } from "react";
import { assets } from "../../assets/assets";
import { Link, NavLink, useNavigate } from "react-router-dom";
import styles from "./Navbar.module.css";
import { ShopContext } from "../../Context/ShopContext";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [dropdownDismissed, setDropdownDismissed] = useState(false);
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const { getCartCount, token, userName, wishlist, logout } = useContext(ShopContext);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `${styles.navLink} ${isActive ? styles.activeNavLink : ""}`;

  const handleSearchClick = () => {
    navigate("/collection", { state: { focusSearch: Date.now() } });
  };

  return (
    <nav className={styles.nav}>
      <div className={styles.container}>
        {/* Logo */}
        <div className={styles.logoWrapper}>
          <Link to={'/'}>
            <img
              src={assets.logo}
              alt="logo"
              className={styles.logo}
            />
          </Link>
        </div>

        {/* Desktop Menu */}
        <ul className={styles.menu}>
          <NavLink to="/" className={navLinkClass}>
            HOME
          </NavLink>

          <NavLink to="/collection" className={navLinkClass}>
            COLLECTION
          </NavLink>

          <NavLink to="/about" className={navLinkClass}>
            ABOUT
          </NavLink>

          <NavLink to="/contact" className={navLinkClass}>
            CONTACT
          </NavLink>
        </ul>

        {/* Right Side */}
        <div className={styles.rightSide}>
          {/* Search */}
          <i
            onClick={handleSearchClick}
            className={`fa-solid fa-magnifying-glass ${styles.icon}`}
            style={{ cursor: "pointer" }}
          ></i>

          {/* Wishlist */}
          <Link to="/my-account" className={styles.cartLink} onClick={() => localStorage.setItem("activeAccountTab", "My Wishlist")}>
            <i className={`fa-regular fa-heart ${styles.icon}`}></i>
            <span className={styles.badge}>
              {wishlist ? wishlist.length : 0}
            </span>
          </Link>

          {/* Cart */}
          <Link to="/cart" className={styles.cartLink}>
            <i className={`fa-solid fa-cart-shopping ${styles.icon}`}></i>

            <span className={styles.badge}>
              {getCartCount()}
            </span>
          </Link>

          {/* User Profile / Sign In */}
          {token ? (
            <div
              ref={profileRef}
              className={`${styles.profileGroup} ${profileOpen ? styles.profileGroupOpen : ""} ${dropdownDismissed ? styles.dropdownDismissed : ""}`}
              onClick={() => {
                setDropdownDismissed(false);
                setProfileOpen((prev) => !prev);
              }}
              onMouseLeave={() => setDropdownDismissed(false)}
            >
              <i className={`fa-regular fa-user ${styles.icon}`}></i>
              <span className={styles.profileName}>{userName || "User"}</span>
              <div className={styles.dropdownMenu} onClick={(e) => e.stopPropagation()}>
                <p className={styles.dropdownHeader}>Hello, {userName || "User"}</p>
                <p
                  onClick={() => {
                    setProfileOpen(false);
                    setDropdownDismissed(true);
                    navigate("/my-account");
                  }}
                  className={styles.dropdownItem}
                >
                  My Account
                </p>
                <p
                  onClick={() => {
                    setProfileOpen(false);
                    setDropdownDismissed(true);
                    navigate("/order");
                  }}
                  className={styles.dropdownItem}
                >
                  My Orders
                </p>
                <p
                  onClick={() => {
                    setProfileOpen(false);
                    setDropdownDismissed(true);
                    logout();
                  }}
                  className={`${styles.dropdownItem} ${styles.dropdownLogout}`}
                >
                  Logout
                </p>
              </div>
            </div>
          ) : (
            <button onClick={() => navigate("/login")} className={styles.signInButton}>
              SIGN IN
            </button>
          )}

          {/* Hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={styles.hamburger}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <i className={`fa-solid ${menuOpen ? "fa-xmark" : "fa-bars"}`}></i>
          </button>
        </div>
      </div>
      <hr className={styles.divider} />

      {/* Mobile Menu */}
      <div
        className={`${styles.mobileMenu} ${menuOpen ? styles.mobileMenuOpen : ""}`}
      >
        <ul className={styles.mobileMenuList}>
          <NavLink
            to="/"
            className={navLinkClass}
            onClick={() => setMenuOpen(false)}
          >
            HOME
          </NavLink>

          <NavLink
            to="/collection"
            className={navLinkClass}
            onClick={() => setMenuOpen(false)}
          >
            COLLECTION
          </NavLink>

          <NavLink
            to="/about"
            className={navLinkClass}
            onClick={() => setMenuOpen(false)}
          >
            ABOUT
          </NavLink>

          <NavLink
            to="/contact"
            className={navLinkClass}
            onClick={() => setMenuOpen(false)}
          >
            CONTACT
          </NavLink>

          {token ? (
            <>
              <p className={styles.mobileUserHeader}>Hello, {userName || "User"}</p>
              <hr style={{ borderColor: "rgba(255,255,255,0.08)", width: "80%", margin: "4px 0" }} />
              <NavLink to="/my-account" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                MY ACCOUNT
              </NavLink>
              <NavLink to="/order" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                MY ORDERS
              </NavLink>
              <button onClick={() => { logout(); setMenuOpen(false); }} className={styles.mobileSignIn}>
                LOGOUT
              </button>
            </>
          ) : (
            <button onClick={() => { navigate("/login"); setMenuOpen(false); }} className={styles.mobileSignIn}>
              SIGN IN
            </button>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
