import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./ShopByBrand.module.css";

const ShopByBrand = () => {
  const navigate = useNavigate();

  return (
    <div className={styles.container}>
      <div className={styles.shopByBrand}>
        <div className={styles.content}>
          <div className={styles.heading}>
            <h2>shop by brand</h2>
          </div>

          <div className={styles.brands}>
            <button 
              className={`${styles.brand} ${styles.nike}`}
              onClick={() => navigate("/collection", { state: { brand: "Nike" } })}
            >
              <h2>
                Nike{" "}
                <img
                  src="https://cdn.brandfetch.io/id_0dwKPKT/theme/light/logo.svg?c=1dxbfHSJFAPEGdCLU4o5B"
                  alt="Nike Logo"
                  className={styles.logo}
                />
              </h2>
              <p>just do it</p>
            </button>

            <button 
              className={`${styles.brand} ${styles.adidas}`}
              onClick={() => navigate("/collection", { state: { brand: "Adidas" } })}
            >
              <h2>
                Adidas
                <img
                  src="https://cdn.brandfetch.io/idyqQWKFVE/theme/light/logo.svg?c=1dxbfHSJFAPEGdCLU4o5B"
                  alt="Adidas Logo"
                  className={styles.logo}
                />
              </h2>
              <p>Impossible is nothing</p>
            </button>

            <button 
              className={`${styles.brand} ${styles.jordan}`}
              onClick={() => navigate("/collection", { state: { brand: "Jordan" } })}
            >
              <h2>
                Jordan
                <img
                  src="https://cdn.brandfetch.io/id6wb-J1GM/theme/dark/logo.svg?c=1dxbfHSJFAPEGdCLU4o5B"
                  alt="Jordan Logo"
                  className={styles.logo}
                />
              </h2>
              <p>Flight status</p>
            </button>

            <button 
              className={`${styles.brand} ${styles.puma}`}
              onClick={() => navigate("/collection", { state: { brand: "Puma" } })}
            >
              <h2>
                Puma
                <img
                  src="https://cdn.brandfetch.io/idDV9AjI6R/theme/light/symbol.svg?c=1dxbfHSJFAPEGdCLU4o5B"
                  alt="Puma Logo"
                  className={styles.logo}        
                />
              </h2>
              <p>Forever Faster</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopByBrand;
