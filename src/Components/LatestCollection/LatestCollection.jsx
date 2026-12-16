import React, { useContext, useEffect, useState } from "react";
import styles from "./LatestCollection.module.css";
import { ShopContext } from "../../Context/ShopContext";
import Title from "../Title/Title";
import ProductItems from "../ProductItems/ProductItems";
const LatestCollection = () => {
  const { products } = useContext(ShopContext);
  const [latestProducts, setLatestProducts] = useState([]);

  useEffect(() => {
    setLatestProducts([...products].reverse().slice(0, 12));
  }, [products]);

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.heading}>
          <Title text1={"LATEST"} text2={"COLLECTION"} />
          <p className={styles.description}>
            Discover our latest collection of{" "}
            <span className={styles.highlight}>
              premium sneakers, crafted for comfort, performance, and timeless
              style
            </span>
            . From everyday essentials to exclusive releases, find the perfect
            pair to elevate your look.
          </p>
        </div>

        {/* Rendering products */}
        <div className={styles.card}>
          {latestProducts.map((item, index) => (
            <ProductItems
              key={index}
              id={item.id}
              image={item.images}
              name={item.name}
              price={item.price}
              brand={item.brand}
              category={item.category}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default LatestCollection;
