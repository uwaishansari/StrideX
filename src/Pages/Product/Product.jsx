import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";
import { toast } from "react-toastify";
import styles from "./Product.module.css";
import RelatedProduct from "../../Components/RelatedProduct/RelatedProduct";

const Product = () => {
  const { productId } = useParams();
  // console.log(productId);
  const { products, currency, addToCart, wishlist, toggleWishlist, backendUrl, userName } = useContext(ShopContext);
  const [productData, setProductData] = useState(false);
  const [image, setImage] = useState("");
  const [size, setSize] = useState("");
  const [sizeError, setSizeError] = useState(false);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("description");
  const [reviews, setReviews] = useState([]);
  const [newReviewName, setNewReviewName] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Set default name if user is logged in
  useEffect(() => {
    if (userName) {
      setNewReviewName(userName);
    }
  }, [userName]);

  const fetchReviews = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/review/product/${productId}`);
      const data = await response.json();
      if (data.success) {
        setReviews(data.reviews);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewComment.trim()) {
      toast.warning("Please fill out name and comment fields!");
      return;
    }
    setIsSubmittingReview(true);
    try {
      const response = await fetch(`${backendUrl}/api/review/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: Number(productId),
          productName: productData.name,
          customerName: newReviewName,
          rating: newReviewRating,
          comment: newReviewComment,
        }),
      });
      const data = await response.json();
      if (data.success) {
        toast.success("Review submitted successfully!");
        setNewReviewComment("");
        if (!userName) setNewReviewName("");
        setNewReviewRating(5);
        fetchReviews();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error("Failed to submit review");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleAddToCart = () => {
    if (!size) {
      setSizeError(true);
      toast.warning("Please Select Product Size First!");
      setTimeout(() => setSizeError(false), 2000);
      return;
    }
    addToCart(productData.id, size);
  };

  const handleBuyNow = async () => {
    if (!size) {
      setSizeError(true);
      toast.warning("Please Select Product Size First!");
      setTimeout(() => setSizeError(false), 2000);
      return;
    }
    await addToCart(productData.id, size);
    navigate("/cart");
  };

  const fetchProductData = async () => {
    // console.log(products);

    products.map((item) => {
      if (item.id === Number(productId)) {
        setProductData(item);
        setImage(item.images[0]);
        // console.log(item);

        return null;
      }
    });
  };

  useEffect(() => {
    fetchProductData();
    if (productId) {
      fetchReviews();
    }
  }, [productId, products]);

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : productData.rating || 5;

  const totalReviewsCount = reviews.length;

  return productData ? (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.productData}>
          {/* product data */}
          <div className={styles.leftContent}>
            <div className={styles.productImg}>
              {/* product imgs */}
              <div className={styles.MainImg}>
                <img src={image} alt={productData.name} loading="eager" />
              </div>

              <div className={styles.subImg}>
                {productData.images.map((item, index) => (
                  <img
                    onClick={() => setImage(item)}
                    src={item}
                    key={index}
                    alt={`${productData.name} view ${index + 1}`}
                    loading="eager"
                    style={image === item ? { borderColor: "#ea580c" } : undefined}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* product info */}

          <div className={styles.rightContent}>
            <div className={styles.productInfo}>
              <div className={styles.heading}>
                <h4 className={styles.brandName}>{productData.brand}</h4>
                <h1 className={styles.productName}>{productData.name}</h1>
                <div className={styles.review}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <i
                      key={star}
                      className={star <= Math.round(avgRating) ? "fa-solid fa-star" : "fa-regular fa-star"}
                      style={{ color: "#ea580c", fontSize: "14px", marginRight: "2px" }}
                    ></i>
                  ))}
                  <p>
                    {avgRating}{" "}
                    <span>({totalReviewsCount} customer reviews)</span>
                  </p>
                </div>

                <div className={styles.pricing}>
                  <h1>
                    {currency}
                    {productData.price}
                  </h1>
                </div>
              </div>

              <p className={styles.availableStock}>
                In Stock ({productData.stock} available)
              </p>

              <div className={styles.center}>
                <div className={styles.description}>
                  <p>{productData.description}</p>
                </div>

                <div className={`${styles.sizes} ${sizeError ? styles.sizesError : ""}`}>
                  <h3>Select US Size</h3>
                  <div className={styles.productSizes}>
                    {productData.sizes.map((item, index) => (
                      <button
                        onClick={() => {
                          setSize(item);
                          setSizeError(false);
                        }}
                        key={index}
                        className={item === size ? styles.selected : ""}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.bottom}>
                <div className={styles.buttonGroup}>
                  <button onClick={handleAddToCart} className={styles.addToCart}>Add to cart</button>
                  <button onClick={handleBuyNow} className={styles.buyNow}>Buy Now</button>
                  <button
                    onClick={() => toggleWishlist(productData.id)}
                    className={styles.wishlistBtnDetail}
                    title={wishlist && wishlist.includes(productData.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                  >
                    <i
                      className={wishlist && wishlist.includes(productData.id) ? "fa-solid fa-heart" : "fa-regular fa-heart"}
                      style={{ color: wishlist && wishlist.includes(productData.id) ? "#ef4444" : "inherit" }}
                    ></i>
                  </button>
                </div>

                <div className={styles.aboutProduct}>
                  <p>100% Original Product.</p>
                  <p>Cash on delivery available on this product.</p>
                  <p>Easy return and exchange policy within 7 days.</p>
                </div>
              </div>
            </div>
          </div>
        </div> {/* close productData grid */}

        {/* Tabs Container */}
        <div className={styles.tabsContainer}>
          <button 
            className={`${styles.tabButton} ${activeTab === "description" ? styles.activeTab : ""}`}
            onClick={() => setActiveTab("description")}
          >
            Description
          </button>
          <button 
            className={`${styles.tabButton} ${activeTab === "reviews" ? styles.activeTab : ""}`}
            onClick={() => setActiveTab("reviews")}
          >
            Reviews ({totalReviewsCount})
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "description" ? (
          <div className={styles.specsCard}>
            <h3 className={styles.specsTitle}>Product Story & Specifications</h3>
            <p className={styles.specsText}>{productData.description}</p>
            <div className={styles.specsGrid}>
              <div className={styles.specsItem}>
                <span className={styles.bullet}>•</span>
                <span><strong>Brand:</strong> {productData.brand}</span>
              </div>
              <div className={styles.specsItem}>
                <span className={styles.bullet}>•</span>
                <span><strong>Category:</strong> {productData.category}</span>
              </div>
              <div className={styles.specsItem}>
                <span className={styles.bullet}>•</span>
                <span><strong>Gender:</strong> {productData.gender || "Unisex"}</span>
              </div>
              <div className={styles.specsItem}>
                <span className={styles.bullet}>•</span>
                <span><strong>Model No:</strong> STX-00{productData.id}</span>
              </div>
              <div className={styles.specsItem}>
                <span className={styles.bullet}>•</span>
                <span><strong>Outsole:</strong> Dynamic traction rubber</span>
              </div>
              <div className={styles.specsItem}>
                <span className={styles.bullet}>•</span>
                <span><strong>Upper:</strong> Breathable premium mesh/knit</span>
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.reviewsContainer}>
            <div className={styles.reviewsList}>
              <h3 className={styles.specsTitle}>Customer Reviews ({reviews.length})</h3>
              {reviews.length === 0 ? (
                <p className={styles.emptyReviewsText}>No reviews yet. Be the first to review this product!</p>
              ) : (
                reviews.map((review) => (
                  <div key={review._id} className={styles.reviewCard}>
                    <div className={styles.reviewHeader}>
                      <div>
                        <span className={styles.reviewerName}>{review.customerName}</span>
                        <div className={styles.reviewStars}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <i
                              key={star}
                              className={star <= review.rating ? "fa-solid fa-star" : "fa-regular fa-star"}
                              style={{ fontSize: "12px" }}
                            ></i>
                          ))}
                        </div>
                      </div>
                      <span className={styles.reviewDate}>
                        {new Date(review.date).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric"
                        })}
                      </span>
                    </div>
                    <p className={styles.reviewComment}>{review.comment}</p>
                  </div>
                ))
              )}
            </div>

            <div className={styles.reviewForm}>
              <h3 className={styles.formTitle}>Write a Review</h3>
              <form onSubmit={handleReviewSubmit}>
                <div className={styles.fieldWrapperReview}>
                  <label>Your Name</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. John Doe"
                    value={newReviewName}
                    onChange={(e) => setNewReviewName(e.target.value)}
                    className={styles.inputField}
                  />
                </div>
                <div className={styles.fieldWrapperReview}>
                  <label>Rating</label>
                  <div className={styles.starsInputContainer}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReviewRating(star)}
                        className={`${styles.starBtn} ${star <= newReviewRating ? styles.starBtnActive : ""}`}
                      >
                        <i className="fa-solid fa-star"></i>
                      </button>
                    ))}
                  </div>
                </div>
                <div className={styles.fieldWrapperReview}>
                  <label>Comment</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Share your thoughts about this product..."
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    className={styles.textareaField}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className={styles.submitReviewBtn}
                >
                  {isSubmittingReview ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* display related products */}
        <div style={{ marginTop: "50px" }}>
          <RelatedProduct category={productData.category} currentId={productData.id} />
        </div>
      </div>
    </div>
  ) : (
    <div></div>
  );
};

export default Product;
