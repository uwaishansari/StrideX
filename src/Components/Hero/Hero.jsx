import React from "react";
import styles from "./Hero.module.css";
import { useNavigate } from "react-router-dom";
import { assets } from "../../assets/assets";

const Hero = () => {
  const navigate = useNavigate();
  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroTop}>
            <h4>EXCLUSIVE DROP 2026</h4>
          </div>

          <div className={styles.heading}>
            <h2>
              <div>STEP INTO THE</div> FUTURE
            </h2>
            <h5 className={styles.subheading}>
              Discover next-generation comfort, engineered performance, and bold
              style with StrideX. Every step takes you beyond limits.
            </h5>
          </div>

          <div className={styles.buttons}>
            <button
              className={styles.explore}
              onClick={() => navigate("/collection")}
            >
              <span className={styles.exploreShimmer} aria-hidden="true"></span>
              <span className={styles.btnLabel}>EXPLORE SHOES</span>
              <span className={styles.exploreIconWrap} aria-hidden="true">
                <i className={`fa-solid fa-chevron-right ${styles.exploreIcon} ${styles.exploreIconFirst}`}></i>
                <i className={`fa-solid fa-chevron-right ${styles.exploreIcon} ${styles.exploreIconSecond}`}></i>
              </span>
            </button>
            <button
              className={styles.series}
              onClick={() => navigate("/collection", { state: { category: "Running" } })}
            >
              <span className={styles.seriesBeam} aria-hidden="true"></span>
              <span className={styles.seriesInner}>
                <i className={`fa-solid fa-bolt ${styles.seriesIcon}`} aria-hidden="true"></i>
                <span className={styles.btnLabel}>RUNNING SERIES</span>
                <i className={`fa-solid fa-arrow-right ${styles.seriesArrow}`} aria-hidden="true"></i>
              </span>
            </button>
          </div>

          <div className={styles.bottom}>
            <div className={styles.brands}>
              <div className={styles.statBox}>
                <span className={styles.numbers}>20+</span>
                <span className={styles.numberLabels}>premium brands</span>
              </div>

              <div className={styles.statBox}>
                <span className={styles.numbers}>98%</span>
                <span className={styles.numberLabels}>Positive Reviews</span>
              </div>

              <div className={styles.statBox}>
                <span className={styles.numbers}>24h</span>
                <span className={styles.numberLabels}>Fast Shipping</span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.heroImage}>
          <div className={styles.glowCircle}></div>
          <div className={styles.ringCircle}></div>
          <img src={assets.shoe2_2} className={styles.shoeImg} alt="StrideX Hero Shoe" />
        </div>

      </div>
    </div>
  );
};

export default Hero;
