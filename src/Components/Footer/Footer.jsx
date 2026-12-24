import React from "react";
import styles from "./Footer.module.css";
import { assets } from "../../assets/assets";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.left}>
          <div className={styles.logo}>
            <Link to={"/"}>
              <img src={assets.bagRemoveLogo} alt="Logo" />
            </Link>
          </div>

          <div className={styles.details}>
            <p>
              Elevate your game and street style with our handpicked collection
              of premium high-performance sneakers.
            </p>
          </div>

          <div className={styles.socialMedia}>
            <a href="#">
              <i className="fa-brands fa-instagram"></i>
            </a>
            <a href="#">
              <i className="fa-brands fa-x-twitter"></i>
            </a>
            <a href="#">
              <i className="fa-brands fa-youtube"></i>
            </a>
          </div>
        </div>

        <div className={styles.center}>
          <div className={styles.shop}>
            <h4>Shop</h4>

            <ul>
              <li>
                <Link to={"/collection"} state={{ category: "Running" }}>Running</Link>
              </li>

              <li>
                <Link to={"/collection"} state={{ category: "Casual" }}>Casual</Link>
              </li>

              <li>
                <Link to={"/collection"} state={{ category: "Sports" }}>Sports</Link>
              </li>

              <li>
                <Link to={"/collection"} state={{ category: "Luxury" }}>Luxury</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.right}>
          <h4>Support</h4>

          <ul>
            <li>
              <Link to={"/contact"}>Contact us</Link>
            </li>

            <li>
              <a href="tel:+918780602231">For Call : 8780602231</a>
            </li>

            <li>
              <a href="mailto:auwaish87@gmail.com">
                For Mail : auwaish87@gmail.com
              </a>
            </li>

            <li>
              <Link to={"/order"}>Order & Return</Link>
            </li>
          </ul>
        </div>

        <div className={styles.copyRights}>
          <div className={styles.cleft}>
            © 2026 StrideX. All rights reserved.
          </div>

          <div className={styles.cright}>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Footer;
