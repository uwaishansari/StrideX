import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";
import { toast } from "react-toastify";
import styles from "./Product.module.css";
import RelatedProduct from "../../Components/RelatedProduct/RelatedProduct";

const Product = () => {
  const { productId } = useParams();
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

  const fetchProductData = () => {
    const matched = products.find((item) => item.id === Number(productId));
    if (matched) {
      setProductData(matched);
      setImage(matched.images[0]);
      setSize("");
      setSizeError(false);
    }
  };

  useEffect(() => {
    fetchProductData();
    if (productId) {
      fetchReviews();
    }
  }, [productId, products]);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : Number(productData?.rating || 5).toFixed(1);

  const totalReviewsCount = reviews.length;
  const isWishlisted = wishlist ? wishlist.includes(productData?.id) : false;
  const activeImageIndex = productData?.images ? productData.images.indexOf(image) : -1;

  const formattedPrice = productData
    ? Number(productData.price).toLocaleString("en-IN")
    : "";

  const jumpToReviews = () => {
    setActiveTab("reviews");
    const el = document.getElementById("product-tabs-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (!productData) {
    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <div className={styles.loadingState}>
            <div className={styles.loadingSpinner}></div>
            <p>Loading sneaker details...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        {/* Breadcrumb Bar */}
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/" className={styles.crumbLink}>Home</Link>
          <i className={`fa-solid fa-chevron-right ${styles.crumbSep}`} aria-hidden="true"></i>
          <Link to="/collection" className={styles.crumbLink}>Collection</Link>
          <i className={`fa-solid fa-chevron-right ${styles.crumbSep}`} aria-hidden="true"></i>
          <button
            type="button"
            className={styles.crumbLinkBtn}
            onClick={() => navigate("/collection", { state: { category: productData.category } })}
          >
            {productData.category}
          </button>
          <i className={`fa-solid fa-chevron-right ${styles.crumbSep}`} aria-hidden="true"></i>
          <span className={styles.crumbCurrent}>{productData.name}</span>
        </nav>

        {/* Main Product Grid */}
        <div className={styles.productData}>
          {/* Left Side: Gallery Stage */}
          <div className={styles.leftContent}>
            <div className={styles.productImg}>
              <div className={styles.subImg}>
                {productData.images.map((item, index) => (
                  <button
                    type="button"
                    key={index}
                    onClick={() => setImage(item)}
                    className={`${styles.thumbBtn} ${image === item ? styles.thumbActive : ""}`}
                    aria-label={`View image ${index + 1}`}
                  >
                    <img
                      src={item}
                      alt={`${productData.name} view ${index + 1}`}
                      loading="eager"
                    />
                  </button>
                ))}
              </div>

              <div className={styles.MainImg}>
                <div className={styles.cardTopBeam} aria-hidden="true"></div>
                <div className={styles.stageGlow} aria-hidden="true"></div>
                <div className={styles.stageRing} aria-hidden="true"></div>
                <span className={styles.stageBadge}>{productData.category}</span>
                {productData.images.length > 1 && (
                  <span className={styles.stageCounter}>
                    {String(activeImageIndex >= 0 ? activeImageIndex + 1 : 1).padStart(2, "0")} /{" "}
                    {String(productData.images.length).padStart(2, "0")}
                  </span>
                )}
                <div className={styles.shoeStageWrap}>
                  <img
                    key={image}
                    src={image}
                    alt={productData.name}
                    loading="eager"
                    className={styles.heroProductImg}
                  />
                </div>
                <div className={styles.stageFloorShadow} aria-hidden="true"></div>
                <span className={styles.stageStamp}>AUTHENTIC</span>
                {productData.images.length > 1 && (
                  <div className={styles.stageDots} role="tablist" aria-label="Product views">
                    {productData.images.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setImage(item)}
                        className={`${styles.stageDot} ${image === item ? styles.stageDotActive : ""}`}
                        aria-label={`Show image ${idx + 1}`}
                        aria-selected={image === item}
                      ></button>
                    ))}
                  </div>
                )}
                <span className={styles.stageModel}>STX-{String(productData.id).padStart(3, "0")}</span>
              </div>
            </div>
          </div>

          {/* Right Side: Product Purchase Card */}
          <div className={styles.rightContent}>
            <div className={styles.productInfo}>
              <div className={styles.cardTopBeam} aria-hidden="true"></div>
              <div className={styles.cardSpotlight} aria-hidden="true"></div>
              <div className={styles.topMetaRow}>
                <span className={styles.brandName}>{productData.brand}</span>
                <span
                  className={`${styles.availableStock} ${
                    productData.stock <= 5 ? styles.lowStock : ""
                  }`}
                >
                  <span className={styles.stockDot} aria-hidden="true"></span>
                  {productData.stock > 0
                    ? `In Stock · ${productData.stock} left`
                    : "Out of Stock"}
                </span>
              </div>

              <h1 className={styles.productName}>{productData.name}</h1>

              <button type="button" onClick={jumpToReviews} className={styles.reviewPill}>
                <span className={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <i
                      key={star}
                      className={
                        star <= Math.round(Number(avgRating))
                          ? "fa-solid fa-star"
                          : "fa-regular fa-star"
                      }
                    ></i>
                  ))}
                </span>
                <strong className={styles.ratingNum}>{avgRating}</strong>
                <span className={styles.ratingCount}>
                  ({totalReviewsCount} review{totalReviewsCount === 1 ? "" : "s"})
                </span>
              </button>

              <div className={styles.pricing}>
                <span className={styles.priceValue}>
                  {currency}
                  {formattedPrice}
                </span>
                <div className={styles.priceMeta}>
                  <span className={styles.taxNote}>Inclusive of all taxes</span>
                  <span className={styles.codTag}>
                    <i className="fa-solid fa-check" aria-hidden="true"></i> COD Available
                  </span>
                </div>
              </div>

              <div className={styles.divider}></div>

              <p className={styles.description}>{productData.description}</p>

              {/* Size Selector */}
              <div className={`${styles.sizes} ${sizeError ? styles.sizesError : ""}`}>
                <div className={styles.sizeHeader}>
                  <h3>Select US Size</h3>
                  <span className={size ? styles.sizePicked : styles.sizeHint}>
                    {size ? `Selected: US ${size}` : "Choose your fit"}
                  </span>
                </div>
                <div className={styles.productSizes}>
                  {productData.sizes.map((item, index) => (
                    <button
                      type="button"
                      onClick={() => {
                        setSize(item);
                        setSizeError(false);
                      }}
                      key={index}
                      className={`${styles.sizeTile} ${item === size ? styles.selected : ""}`}
                      aria-pressed={item === size}
                    >
                      <span className={styles.sizeUnit}>US</span>
                      <span className={styles.sizeNum}>{item}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className={styles.bottom}>
                <div className={styles.buttonGroup}>
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className={styles.addToCart}
                  >
                    <span className={styles.addToCartBeam} aria-hidden="true"></span>
                    <span className={styles.addToCartInner}>
                      <i className={`fa-solid fa-bag-shopping ${styles.cartIcon}`} aria-hidden="true"></i>
                      <span className={styles.btnTextLayer}>Add to Cart</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className={styles.buyNow}
                  >
                    <span className={styles.buyNowShimmer} aria-hidden="true"></span>
                    <span className={styles.btnTextLayer}>Buy Now</span>
                    <i className={`fa-solid fa-arrow-right ${styles.buyIcon}`} aria-hidden="true"></i>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(productData.id)}
                    className={`${styles.wishlistBtnDetail} ${
                      isWishlisted ? styles.wishlistBtnDetailActive : ""
                    }`}
                    title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                    aria-label={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                    aria-pressed={isWishlisted}
                  >
                    {isWishlisted && (
                      <span className={styles.wishlistBurst} aria-hidden="true"></span>
                    )}
                    <i
                      key={isWishlisted ? "liked" : "unliked"}
                      className={`${isWishlisted ? "fa-solid fa-heart" : "fa-regular fa-heart"} ${styles.heartIcon}`}
                    ></i>
                  </button>
                </div>

                {/* Trust Perks Strip */}
                <div className={styles.perksGrid}>
                  <div className={styles.perkItem}>
                    <span className={styles.perkIcon}>
                      <i className="fa-solid fa-shield-halved" aria-hidden="true"></i>
                    </span>
                    <div>
                      <strong>100% Original</strong>
                      <small>Verified authentic</small>
                    </div>
                  </div>
                  <div className={styles.perkItem}>
                    <span className={styles.perkIcon}>
                      <i className="fa-solid fa-truck-fast" aria-hidden="true"></i>
                    </span>
                    <div>
                      <strong>Cash on Delivery</strong>
                      <small>Fast dispatch</small>
                    </div>
                  </div>
                  <div className={styles.perkItem}>
                    <span className={styles.perkIcon}>
                      <i className="fa-solid fa-rotate-left" aria-hidden="true"></i>
                    </span>
                    <div>
                      <strong>7-Day Returns</strong>
                      <small>Easy exchange</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Container */}
        <div id="product-tabs-section" className={styles.tabsWrapper}>
          <div className={styles.tabsContainer}>
            <button
              type="button"
              className={`${styles.tabButton} ${activeTab === "description" ? styles.activeTab : ""}`}
              onClick={() => setActiveTab("description")}
            >
              <i className={`fa-solid fa-layer-group ${styles.tabIcon}`} aria-hidden="true"></i>
              <span>Story &amp; Specs</span>
            </button>
            <button
              type="button"
              className={`${styles.tabButton} ${activeTab === "reviews" ? styles.activeTab : ""}`}
              onClick={() => setActiveTab("reviews")}
            >
              <i className={`fa-solid fa-star ${styles.tabIcon}`} aria-hidden="true"></i>
              <span>Reviews</span>
              <span className={styles.tabBadge}>{totalReviewsCount}</span>
            </button>
          </div>
          <div className={styles.tabsDividerLine} aria-hidden="true"></div>
        </div>

        {/* Tab Content */}
        {activeTab === "description" ? (
          <div className={styles.specsCard}>
            <div className={styles.cardTopBeam} aria-hidden="true"></div>
            <div className={styles.specsSpotlight} aria-hidden="true"></div>

            <div className={styles.specsHeader}>
              <div>
                <span className={styles.specsEyebrow}>
                  <i className="fa-solid fa-sliders" aria-hidden="true"></i>
                  Engineered Details
                </span>
                <h3 className={styles.specsTitle}>Product Story &amp; Specifications</h3>
              </div>
              <span className={styles.specsModelPill}>
                <span className={styles.modelDot} aria-hidden="true"></span>
                STX-{String(productData.id).padStart(3, "0")}
              </span>
            </div>

            <div className={styles.specsStoryBox}>
              <p className={styles.specsText}>{productData.description}</p>
            </div>

            <div className={styles.specsGrid}>
              {[
                { icon: "fa-solid fa-tag", label: "Brand", value: productData.brand },
                { icon: "fa-solid fa-shoe-prints", label: "Category", value: productData.category },
                { icon: "fa-solid fa-user", label: "Gender", value: productData.gender || "Unisex" },
                { icon: "fa-solid fa-barcode", label: "Model No", value: `STX-00${productData.id}` },
                { icon: "fa-solid fa-grip", label: "Outsole", value: "Dynamic traction rubber" },
                { icon: "fa-solid fa-wind", label: "Upper", value: "Breathable premium mesh/knit" },
              ].map((spec, idx) => (
                <div
                  key={spec.label}
                  className={styles.specsItem}
                  style={{ animationDelay: `${idx * 0.055}s` }}
                >
                  <span className={styles.specIndex} aria-hidden="true">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className={styles.specIconBox}>
                    <i className={spec.icon} aria-hidden="true"></i>
                  </span>
                  <div className={styles.specMeta}>
                    <small>{spec.label}</small>
                    <strong>{spec.value}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className={styles.reviewsContainer}>
            <div className={styles.reviewsList}>
              <div className={styles.ratingSummaryCard}>
                <div className={styles.summaryScore}>
                  <span className={styles.bigScore}>{avgRating}</span>
                  <div>
                    <div className={styles.reviewStars}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <i
                          key={star}
                          className={
                            star <= Math.round(Number(avgRating))
                              ? "fa-solid fa-star"
                              : "fa-regular fa-star"
                          }
                        ></i>
                      ))}
                    </div>
                    <p className={styles.summarySubtitle}>
                      Based on {totalReviewsCount} customer review{totalReviewsCount === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                <span className={styles.summaryPill}>Verified Buyers</span>
              </div>

              {reviews.length === 0 ? (
                <div className={styles.emptyReviewsCard}>
                  <i className="fa-regular fa-comment-dots" aria-hidden="true"></i>
                  <h4>No reviews yet</h4>
                  <p>Be the first sneakerhead to share your experience with this pair!</p>
                </div>
              ) : (
                reviews.map((review) => (
                  <div key={review._id} className={styles.reviewCard}>
                    <div className={styles.reviewHeader}>
                      <div className={styles.reviewerProfile}>
                        <span className={styles.reviewerAvatar}>
                          {(review.customerName || "U").trim().charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <span className={styles.reviewerName}>{review.customerName}</span>
                          <div className={styles.reviewStars}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <i
                                key={star}
                                className={
                                  star <= review.rating
                                    ? "fa-solid fa-star"
                                    : "fa-regular fa-star"
                                }
                              ></i>
                            ))}
                          </div>
                        </div>
                      </div>
                      <span className={styles.reviewDate}>
                        {new Date(review.date).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <p className={styles.reviewComment}>{review.comment}</p>
                  </div>
                ))
              )}
            </div>

            <div className={styles.reviewForm}>
              <div className={styles.cardTopBeam} aria-hidden="true"></div>
              <div className={styles.formHeader}>
                <h3 className={styles.formTitle}>Write a Review</h3>
                <p className={styles.formSubtitle}>Share fit, comfort &amp; styling notes.</p>
              </div>
              <form onSubmit={handleReviewSubmit}>
                <div className={styles.fieldWrapperReview}>
                  <label>Your Name</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Aarav Sharma"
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
                        className={`${styles.starBtn} ${
                          star <= newReviewRating ? styles.starBtnActive : ""
                        }`}
                        aria-label={`Rate ${star} stars`}
                      >
                        <i className="fa-solid fa-star"></i>
                      </button>
                    ))}
                    <span className={styles.ratingLabelText}>{newReviewRating}.0 / 5</span>
                  </div>
                </div>
                <div className={styles.fieldWrapperReview}>
                  <label>Comment</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="How's the cushioning, sizing & overall look?"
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
                  <span className={styles.submitShimmer} aria-hidden="true"></span>
                  <i className={`fa-solid fa-paper-plane ${styles.submitIcon}`} aria-hidden="true"></i>
                  <span className={styles.btnTextLayer}>{isSubmittingReview ? "Submitting..." : "Submit Review"}</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Related Products */}
        <div className={styles.relatedWrap}>
          <RelatedProduct category={productData.category} currentId={productData.id} />
        </div>
      </div>
    </div>
  );
};

export default Product;
