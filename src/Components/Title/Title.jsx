import React from "react";
import styles from './Title.module.css'

const Title = ({ text1, text2 }) => {
  return (
    <div className={styles.container}>
      <p className={styles.title}>
        {text1} <span className={styles.text2}>{text2}</span>
      </p>
      {/* <p className="w-8 sm:w-12 h-px sm:h-0.5 bg-gray-700"></p> */}
    </div>
  );
};

export default Title;
