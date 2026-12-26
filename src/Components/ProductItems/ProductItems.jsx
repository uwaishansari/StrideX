import React, { useContext } from "react";
import { ShopContext } from "../../Context/ShopContext";
import { Link } from "react-router-dom";
import styles from "./ProductItems.module.css";

const ProductItems = ({ id, image, name, price, brand, category }) => {
  const { currency, wishlist, toggleWishlist } = useContext(ShopContext);

  const isWishlisted = wishlist ? wishlist.includes(id) : false;

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(id);
  };

  return (
    <Link className={styles.container} to={`/product/${id}`}>
      <div className={styles.content}>
        <img className={styles.img} src={image[0]} alt="" />
        <button
          className={`${styles.wishlistBtn} ${isWishlisted ? styles.wishlistBtnLiked : ""}`}
          onClick={handleWishlistClick}
          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          <i className={`${isWishlisted ? "fa-solid fa-heart" : "fa-regular fa-heart"} ${isWishlisted ? styles.liked : ""}`}></i>
        </button>
      </div>
      <p className={styles.brand}>{brand}</p>
      <p className={styles.category}>{category}</p>
      <p className={styles.name}>{name}</p>

      <div className={styles.bottom}>
        <p className={styles.price}>
          {currency}
          {price.toLocaleString("en-IN")}
        </p>

        <p className={styles.details}>Check Details →</p>
      </div>
    </Link>
  );
};

export default ProductItems;
