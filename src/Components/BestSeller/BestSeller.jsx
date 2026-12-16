import React, { useContext, useEffect, useState } from "react";
import styles from "./BestSeller.module.css";
import { ShopContext } from "../../Context/ShopContext";
import Title from "../Title/Title";
import ProductItems from "../ProductItems/ProductItems";

const BestSeller = () => {
  const { products } = useContext(ShopContext);
  const [bestSeller, setBestSeller] = useState([]);

  useEffect(() => {
    const bestProduct = products.filter((item) => item.bestSeller);
    setBestSeller(bestProduct.slice(0, 8));
  }, [products]);

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.heading}>
          <Title text1={"Best"} text2={"Seller"} />
          <p className={styles.description}>
            Explore our best-selling sneakers loved by thousands of customers.{" "}
            <span className={styles.highlight}>
              Combining premium quality, exceptional comfort, and iconic style,
            </span>{" "}
            these top picks are made to keep you moving with confidence every
            day.
          </p>
        </div>

        <div className={styles.card}>
          {bestSeller.map((item, index) => (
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

export default BestSeller;
