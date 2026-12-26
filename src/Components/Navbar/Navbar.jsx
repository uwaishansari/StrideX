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
  const { getCartCount, token, userName, userEmail, wishlist, logout } = useContext(ShopContext);
  const userInitial = (userName || "U").trim().charAt(0).toUpperCase();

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
              src={assets.bagRemoveLogo}
              alt="StrideX Logo"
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
              <span className={styles.avatarTrigger} aria-hidden="true">
                {userInitial}
              </span>
              <span className={styles.profileName}>{userName || "User"}</span>
              <i className={`fa-solid fa-chevron-down ${styles.profileChevron}`}></i>
              <div className={styles.dropdownMenu} onClick={(e) => e.stopPropagation()}>
                <div className={styles.dropdownTopBeam} aria-hidden="true"></div>
                <div className={styles.dropdownHeaderCard}>
                  <span className={styles.dropdownAvatar}>{userInitial}</span>
                  <div className={styles.dropdownUserMeta}>
                    <p className={styles.dropdownHeader}>{userName || "User"}</p>
                    <p className={styles.dropdownEmail}>{userEmail || "Member Account"}</p>
                    <span className={styles.dropdownMemberPill}>
                      <span className={styles.memberDot}></span> StrideX Member
                    </span>
                  </div>
                </div>

                <div className={styles.dropdownBody}>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setDropdownDismissed(true);
                      localStorage.setItem("activeAccountTab", "Dashboard");
                      navigate("/my-account");
                    }}
                    className={styles.dropdownItem}
                  >
                    <span className={styles.dropdownIconBox}>
                      <i className="fa-solid fa-gauge-high"></i>
                    </span>
                    <span className={styles.dropdownItemText}>
                      <strong>My Account</strong>
                      <small>Dashboard, profile &amp; addresses</small>
                    </span>
                    <i className={`fa-solid fa-chevron-right ${styles.dropdownArrow}`}></i>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setDropdownDismissed(true);
                      navigate("/order");
                    }}
                    className={styles.dropdownItem}
                  >
                    <span className={`${styles.dropdownIconBox} ${styles.iconAmber}`}>
                      <i className="fa-solid fa-truck-fast"></i>
                    </span>
                    <span className={styles.dropdownItemText}>
                      <strong>My Orders</strong>
                      <small>Track shipments &amp; invoices</small>
                    </span>
                    <i className={`fa-solid fa-chevron-right ${styles.dropdownArrow}`}></i>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setDropdownDismissed(true);
                      localStorage.setItem("activeAccountTab", "My Wishlist");
                      navigate("/my-account");
                    }}
                    className={styles.dropdownItem}
                  >
                    <span className={`${styles.dropdownIconBox} ${styles.iconRose}`}>
                      <i className="fa-solid fa-heart"></i>
                    </span>
                    <span className={styles.dropdownItemText}>
                      <strong>My Wishlist</strong>
                      <small>{wishlist ? wishlist.length : 0} saved sneaker{wishlist?.length === 1 ? "" : "s"}</small>
                    </span>
                    <span className={styles.dropdownCountPill}>{wishlist ? wishlist.length : 0}</span>
                  </button>
                </div>

                <div className={styles.dropdownFooter}>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setDropdownDismissed(true);
                      logout();
                    }}
                    className={styles.dropdownLogoutBtn}
                  >
                    <i className="fa-solid fa-right-from-bracket"></i>
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button onClick={() => navigate("/login")} className={styles.signInButton}>
              <span className={styles.signInBeam} aria-hidden="true"></span>
              <span className={styles.signInInner}>
                <span className={styles.signInLabel}>SIGN IN</span>
                <span className={styles.signInIconWrap} aria-hidden="true">
                  <i className={`fa-solid fa-arrow-right-to-bracket ${styles.signInIcon}`}></i>
                </span>
              </span>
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
              <div className={styles.mobileUserCard}>
                <span className={styles.dropdownAvatar}>{userInitial}</span>
                <div>
                  <p className={styles.mobileUserHeader}>{userName || "User"}</p>
                  {userEmail && <p className={styles.mobileUserEmail}>{userEmail}</p>}
                </div>
              </div>
              <hr style={{ borderColor: "rgba(255,255,255,0.08)", width: "85%", margin: "2px 0" }} />
              <NavLink to="/my-account" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                MY ACCOUNT
              </NavLink>
              <NavLink to="/order" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                MY ORDERS
              </NavLink>
              <button onClick={() => { logout(); setMenuOpen(false); }} className={styles.mobileSignIn}>
                SIGN OUT
              </button>
            </>
          ) : (
            <button onClick={() => { navigate("/login"); setMenuOpen(false); }} className={styles.mobileSignInButton}>
              <span className={styles.signInBeam} aria-hidden="true"></span>
              <span className={`${styles.signInInner} ${styles.mobileSignInInner}`}>
                <span className={styles.signInLabel}>SIGN IN</span>
                <span className={styles.signInIconWrap} aria-hidden="true">
                  <i className={`fa-solid fa-arrow-right-to-bracket ${styles.signInIcon}`}></i>
                </span>
              </span>
            </button>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
