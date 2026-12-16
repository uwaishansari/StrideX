import React from "react";
import Title from "../../Components/Title/Title";
import styles from "./About.module.css";

const About = () => {
  return (
    <div className={styles.container}>
      <div className={styles.titleSection}>
        <Title text1="ABOUT" text2="US" />
      </div>

      {/* Our Story Block */}
      <div className={styles.storySection}>
        <div className={styles.storyContent}>
          <h2>Our Story</h2>
          <p>
            StrideX was born out of a passion for performance, style, and unmatched comfort. We believe that the right pair of shoes can transform not just your workout, but your entire day. Our journey started with a simple goal: to curate the finest athletic and casual footwear from global brands and make them accessible to everyone.
          </p>
          <p>
            Since our inception, we have consistently expanded our collection to cater to runners, basketball players, fitness enthusiasts, and style-conscious individuals. We don't just sell shoes; we power your strides, elevate your lifestyle, and help you cross your limits.
          </p>
          <h3>Our Mission</h3>
          <p>
            Our mission is to empower individuals to live active, confident lives through high-quality, scientifically designed footwear that provides comfort, support, and cutting-edge style.
          </p>
        </div>
      </div>

      {/* Why Choose Us Block */}
      <div className={styles.whySection}>
        <div className={styles.whyHeader}>
          <Title text1="WHY" text2="CHOOSE US" />
        </div>
        <div className={styles.grid}>
          <div className={styles.card}>
            <div className={styles.iconWrapper}>
              <i className="fa-solid fa-shield-halved"></i>
            </div>
            <h4>Quality Assurance</h4>
            <p>
              Every pair undergoes strict quality standards to ensure durability, premium comfort, and optimal performance on any terrain.
            </p>
          </div>

          <div className={styles.card}>
            <div className={styles.iconWrapper}>
              <i className="fa-solid fa-truck-fast"></i>
            </div>
            <h4>Express Delivery</h4>
            <p>
              Enjoy fast, reliable shipping right to your doorstep. We pack and dispatch all orders with care and precision.
            </p>
          </div>

          <div className={styles.card}>
            <div className={styles.iconWrapper}>
              <i className="fa-solid fa-headset"></i>
            </div>
            <h4>24/7 Support</h4>
            <p>
              Our dedicated customer support team is always ready to assist you with sizing, order tracking, and returns.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;