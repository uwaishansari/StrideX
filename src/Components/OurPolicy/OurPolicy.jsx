import React from "react";
import styles from "./OurPolicy.module.css";
import Title from "../Title/Title";

const OurPolicy = () => {
  return (
    <div className={styles.container}>
      <Title text1={"Our"} text2={"Policies"} />
      <div className={styles.content}>
        {/* <h2>Our Policies</h2> */}

        <div className={styles.policy}>
          <img
            src="https://img.icons8.com/?size=100&id=LeS5bIxWv2Kc&format=png&color=FFFFFF"
            alt=""
          />
          <p>Easy Exchange policy.</p>
          <p>We offer hassle free Exchange policy.</p>
        </div>

        <div className={styles.policy}>
          <img
            src="https://img.icons8.com/?size=100&id=ArnyPPrIBxsg&format=png&color=FFFFFF"
            alt=""
          />
          <p>7 Days return policy</p>
          <p>We provide 7 days free Return policy.</p>
        </div>

        <div className={styles.policy}>
          <img
            src="https://img.icons8.com/?size=100&id=fcWTgFC6IyCr&format=png&color=FFFFFF"
            alt=""
          />
          <p>Best customer support.</p>
          <p>We provide 24/7 customer support.</p>
        </div>
      </div>
    </div>
  );
};

export default OurPolicy;
