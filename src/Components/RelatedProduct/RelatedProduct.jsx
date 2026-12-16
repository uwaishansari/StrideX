import React, { useContext, useMemo } from "react";
import { ShopContext } from "../../Context/ShopContext";
import Title from "../Title/Title";
import ProductItems from "../ProductItems/ProductItems";
import styles from "./RelatedProduct.module.css";

const RelatedProduct = ({ category, currentId }) => {
  const { products } = useContext(ShopContext);

  const related = useMemo(() => {
    if (!products || products.length === 0) return [];
    return products
      .filter((item) => (!category || item.category === category) && item.id !== Number(currentId))
      .slice(0, 4);
  }, [products, category, currentId]);

  if (related.length === 0) return null;

  return (
    <div className={styles.relatedContainer}>
      <div className={styles.heading}>
        <Title text1={"RELATED"} text2={"PRODUCTS"} />
      </div>
      <div className={styles.grid}>
        {related.map((item) => (
          <ProductItems
            key={item.id}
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
  );
};

export default RelatedProduct;
