import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";
import Title from "../../Components/Title/Title";
import { toast } from "react-toastify";
import styles from "./Cart.module.css";

const Cart = () => {
  const {
    products,
    cartItems,
    updateQuantity,
    getCartAmount,
    currency,
    delivery_fee,
    token,
    backendUrl,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    getDiscountAmount,
    getTotalAmount,
  } = useContext(ShopContext);

  const [cartData, setCartData] = useState([]);
  const [couponInput, setCouponInput] = useState("");
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (products.length > 0) {
      const tempData = [];
      for (const items in cartItems) {
        for (const size in cartItems[items]) {
          if (cartItems[items][size] > 0) {
            tempData.push({
              id: Number(items),
              size: Number(size),
              quantity: cartItems[items][size],
            });
          }
        }
      }
      setCartData(tempData);
    }
  }, [cartItems, products]);

  // Fetch available coupons
  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const response = await fetch(`${backendUrl}/api/coupon/active`);
        const data = await response.json();
        if (data.success) {
          setAvailableCoupons(data.coupons);
        }
      } catch (err) {
        console.error("Error fetching available coupons:", err);
      }
    };
    fetchCoupons();
  }, [backendUrl]);

  const handleCheckout = () => {
    if (!token) {
      toast.warning("Please sign in to place an order!");
      navigate("/login");
      return;
    }
    if (cartData.length === 0) {
      toast.warning("Your cart is empty!");
      return;
    }
    navigate("/place-order");
  };

  const handleApplyCoupon = async (e) => {
    if (e) e.preventDefault();
    if (!couponInput.trim()) {
      toast.warning("Please enter a coupon code");
      return;
    }
    const res = await applyCoupon(couponInput.trim());
    if (res.success) {
      setCouponInput("");
      setShowDropdown(false);
    }
  };

  const selectCouponFromList = async (code) => {
    setCouponInput(code);
    setShowDropdown(false);
    await applyCoupon(code);
  };

  const subtotal = getCartAmount();
  const discount = getDiscountAmount();
  const total = getTotalAmount();

  return (
    <div className={styles.container}>
      <div className={styles.titleWrapper}>
        <Title text1={"YOUR"} text2={"CART"} />
      </div>

      {cartData.length === 0 ? (
        <div className={styles.emptyState}>
          <i className={`fa-solid fa-cart-shopping ${styles.emptyIcon}`}></i>
          <p className={styles.emptyText}>Your cart is currently empty</p>
          <button
            onClick={() => navigate("/collection")}
            className={styles.shopBtn}
          >
            CONTINUE SHOPPING
          </button>
        </div>
      ) : (
        <div className={styles.layout}>
          {/* Cart Items List */}
          <div className={styles.itemsList}>
            {cartData.map((item, index) => {
              const product = products.find((p) => p.id === item.id);
              if (!product) return null;

              return (
                <div
                  key={index}
                  className={styles.itemCard}
                >
                  <div className={styles.itemDetails}>
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className={styles.itemImg}
                    />
                    <div className={styles.infoArea}>
                      <p className={styles.brand}>
                        {product.brand}
                      </p>
                      <h3 className={styles.name}>{product.name}</h3>
                      <div className={styles.meta}>
                        <p className={styles.sizeBubble}>
                          Size: <span className={styles.boldVal}>{item.size}</span>
                        </p>
                        <p>
                          Price:{" "}
                          <span className={styles.boldVal}>
                            {currency}
                            {product.price}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className={styles.actions}>
                    <div className={styles.qtyWrapper}>
                      <button
                        type="button"
                        onClick={() => {
                          if (item.quantity > 1) {
                            updateQuantity(item.id, item.size, item.quantity - 1);
                          }
                        }}
                        className={styles.qtyBtn}
                        disabled={item.quantity <= 1}
                      >
                        <i className="fa-solid fa-chevron-down"></i>
                      </button>
                      <span className={styles.qtyText}>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => {
                          updateQuantity(item.id, item.size, item.quantity + 1);
                        }}
                        className={styles.qtyBtn}
                      >
                        <i className="fa-solid fa-chevron-up"></i>
                      </button>
                    </div>
                    <button
                      onClick={() => updateQuantity(item.id, item.size, 0)}
                      className={styles.trashBtn}
                    >
                      <i className="fa-regular fa-trash-can text-lg"></i>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cart Summary */}
          <div className={styles.summaryCard}>
            <h3 className={styles.summaryTitle}>
              Order Summary
            </h3>

            <div className={styles.summaryDetails}>
              <div className={styles.row}>
                <p>Subtotal</p>
                <p className={styles.whiteVal}>
                  {currency}
                  {subtotal}
                </p>
              </div>

              {discount > 0 && (
                <div className={styles.discountRow}>
                  <p>Coupon Discount</p>
                  <p>-{currency}{discount}</p>
                </div>
              )}

              <div className={styles.row}>
                <p>Delivery Fee</p>
                <p className={styles.whiteVal}>
                  {currency}
                  {delivery_fee}
                </p>
              </div>

              <hr className={styles.divider} />
              
              <div className={styles.totalRow}>
                <p>Total</p>
                <p className={styles.totalPrice}>
                  {currency}
                  {total}
                </p>
              </div>
            </div>

            {/* Coupon Code Section */}
            <div className={styles.couponSection}>
              {appliedCoupon ? (
                <div className={styles.couponBadge}>
                  <div className={styles.couponBadgeLeft}>
                    <div className={styles.couponBadgeCode}>
                      <i className="fa-solid fa-circle-check"></i>
                      <span>CODE: {appliedCoupon.code}</span>
                    </div>
                    <div className={styles.couponBadgeDesc}>
                      {appliedCoupon.description || `Discount Applied: -${currency}${discount}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className={styles.couponRemoveBtn}
                  >
                    Remove &times;
                  </button>
                </div>
              ) : (
                <div className={styles.couponInputRow}>
                  <div className={styles.couponInputWrapper}>
                    <input
                      type="text"
                      placeholder="Enter or select coupon"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      onFocus={() => setShowDropdown(true)}
                      className={styles.couponInput}
                    />
                    {availableCoupons.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowDropdown(!showDropdown)}
                        className={styles.couponArrowBtn}
                        title="Available Coupons"
                      >
                        <i className={`fa-solid fa-chevron-${showDropdown ? "up" : "down"}`}></i>
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className={styles.couponApplyBtn}
                  >
                    Apply
                  </button>

                  {/* Dropdown list of active coupons */}
                  {showDropdown && availableCoupons.length > 0 && (
                    <div className={styles.couponDropdownList}>
                      {availableCoupons.map((coupon) => (
                        <div
                          key={coupon._id}
                          className={styles.couponDropdownItem}
                          onClick={() => selectCouponFromList(coupon.code)}
                        >
                          <div>
                            <div className={styles.couponItemCode}>{coupon.code}</div>
                            <div className={styles.couponItemDesc}>
                              {coupon.description || `Min spend: ${currency}${coupon.minSpend}`}
                            </div>
                          </div>
                          <span className={styles.couponItemBadge}>
                            {coupon.discountType === "percentage"
                              ? `${coupon.discountValue}% OFF`
                              : `FLAT ${currency}${coupon.discountValue}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={handleCheckout}
              className={styles.checkoutBtn}
            >
              PROCEED TO CHECKOUT
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
