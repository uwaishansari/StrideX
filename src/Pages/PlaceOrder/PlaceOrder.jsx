import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";
import Title from "../../Components/Title/Title";
import { toast } from "react-toastify";
import styles from "./PlaceOrder.module.css";

const PlaceOrder = () => {
  const {
    products,
    cartItems,
    setCartItems,
    getCartAmount,
    delivery_fee,
    currency,
    backendUrl,
    token,
    appliedCoupon,
    setAppliedCoupon,
    getDiscountAmount,
    getTotalAmount,
  } = useContext(ShopContext);

  const navigate = useNavigate();
  const [method, setMethod] = useState("cod");

  // Credit Card Form State
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Form State
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: "",
  });

  const onChangeHandler = (event) => {
    const { name, value } = event.target;
    setFormData((data) => ({ ...data, [name]: value }));
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    try {
      let orderItems = [];

      for (const items in cartItems) {
        for (const size in cartItems[items]) {
          if (cartItems[items][size] > 0) {
            const itemInfo = structuredClone(
              products.find((product) => product.id === Number(items))
            );
            if (itemInfo) {
              itemInfo.size = Number(size);
              itemInfo.quantity = cartItems[items][size];
              orderItems.push(itemInfo);
            }
          }
        }
      }

      if (orderItems.length === 0) {
        toast.error("Your cart is empty!");
        return;
      }

      let subtotal = getCartAmount();
      let discount = getDiscountAmount();
      let amount = getTotalAmount();

      const orderData = {
        address: formData,
        items: orderItems,
        subtotal: subtotal,
        discount: discount,
        couponCode: appliedCoupon ? appliedCoupon.code : "",
        amount: amount,
        paymentMethod: method === "cod" ? "COD" : "Card",
        payment: method === "cod" ? false : true,
      };

      if (method === "online") {
        if (!cardName.trim() || !cardNumber.trim() || !cardExpiry.trim() || !cardCvv.trim()) {
          toast.warning("Please fill in all credit card details!");
          return;
        }
        if (cardNumber.replace(/\s/g, "").length !== 16) {
          toast.warning("Please enter a valid 16-digit card number!");
          return;
        }
        if (cardExpiry.length !== 5 || !cardExpiry.includes("/")) {
          toast.warning("Please enter a valid expiry date (MM/YY)!");
          return;
        }
        if (cardCvv.length !== 3) {
          toast.warning("Please enter a valid 3-digit CVV!");
          return;
        }

        const resolveToast = toast.loading("Processing credit card payment...");
        await new Promise((resolve) => setTimeout(resolve, 1500));
        toast.dismiss(resolveToast);
      }

      const response = await fetch(`${backendUrl}/api/order/place`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token: token,
        },
        body: JSON.stringify(orderData),
      });

      const data = await response.json();
      if (data.success) {
        setCartItems({});
        setAppliedCoupon(null);
        localStorage.removeItem("appliedCoupon");
        toast.success(data.message || "Order Placed Successfully!");
        navigate("/order");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Place Order Error:", error);
      toast.error("Failed to place order.");
    }
  };

  const subtotal = getCartAmount();
  const discount = getDiscountAmount();
  const total = getTotalAmount();

  return (
    <form
      onSubmit={onSubmitHandler}
      className={styles.formContainer}
    >
      {/* Delivery Information */}
      <div className={styles.section}>
        <div className={styles.titleArea}>
          <Title text1={"DELIVERY"} text2={"INFORMATION"} />
        </div>

        <div className={styles.rowInputs}>
          <input
            required
            name="firstName"
            onChange={onChangeHandler}
            value={formData.firstName}
            type="text"
            placeholder="First name"
            className={styles.inputField}
          />
          <input
            required
            name="lastName"
            onChange={onChangeHandler}
            value={formData.lastName}
            type="text"
            placeholder="Last name"
            className={styles.inputField}
          />
        </div>

        <input
          required
          name="email"
          onChange={onChangeHandler}
          value={formData.email}
          type="email"
          placeholder="Email address"
          className={styles.inputField}
        />

        <input
          required
          name="street"
          onChange={onChangeHandler}
          value={formData.street}
          type="text"
          placeholder="Street"
          className={styles.inputField}
        />

        <div className={styles.rowInputs}>
          <input
            required
            name="city"
            onChange={onChangeHandler}
            value={formData.city}
            type="text"
            placeholder="City"
            className={styles.inputField}
          />
          <input
            required
            name="state"
            onChange={onChangeHandler}
            value={formData.state}
            type="text"
            placeholder="State"
            className={styles.inputField}
          />
        </div>

        <div className={styles.rowInputs}>
          <input
            required
            name="zipcode"
            onChange={onChangeHandler}
            value={formData.zipcode}
            type="number"
            placeholder="Pincode"
            className={styles.inputField}
          />
          <input
            required
            name="country"
            onChange={onChangeHandler}
            value={formData.country}
            type="text"
            placeholder="Country"
            className={styles.inputField}
          />
        </div>

        <input
          required
          name="phone"
          onChange={onChangeHandler}
          value={formData.phone}
          type="number"
          placeholder="Phone number"
          className={styles.inputField}
        />
      </div>

      {/* Payment & Summary */}
      <div className={styles.rightCol}>
        {/* Cart Total Summary */}
        <div className={styles.summaryBox}>
          <h3 className={styles.summaryTitle}>
            Order Summary
          </h3>
          <div className={styles.summaryDetails}>
            <div className={styles.summaryRow}>
              <p>Subtotal</p>
              <p className={styles.whiteText}>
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
            <div className={styles.summaryRow}>
              <p>Delivery Fee</p>
              <p className={styles.whiteText}>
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
            {appliedCoupon && (
              <div className={styles.couponBox}>
                <div>
                  <div className={styles.couponCode}>
                    <i className="fa-solid fa-circle-check"></i>
                    <span>COUPON: {appliedCoupon.code}</span>
                  </div>
                  <div className={styles.couponSavings}>
                    Savings: {currency}{discount}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Payment Method Selection */}
        <div className={styles.paymentBox}>
          <h3 className={styles.paymentTitle}>
            Payment Method
          </h3>
          <div className={styles.paymentOptions}>
            <div
              onClick={() => setMethod("cod")}
              className={`${styles.optionCard} ${
                method === "cod" ? styles.selectedOption : ""
              }`}
            >
              <span
                className={`${styles.outerRadio} ${
                  method === "cod" ? styles.selectedRadio : ""
                }`}
              >
                {method === "cod" && (
                  <span className={styles.innerRadio}></span>
                )}
              </span>
              <p className={styles.optionText}>CASH ON DELIVERY</p>
            </div>

            <div
              onClick={() => setMethod("online")}
              className={`${styles.optionCard} ${
                method === "online" ? styles.selectedOption : ""
              }`}
            >
              <span
                className={`${styles.outerRadio} ${
                  method === "online" ? styles.selectedRadio : ""
                }`}
              >
                {method === "online" && (
                  <span className={styles.innerRadio}></span>
                )}
              </span>
              <p className={styles.optionText}>CARD / NET BANKING</p>
            </div>
          </div>

          {/* Credit Card Details Form */}
          {method === "online" && (
            <div className={styles.cardDetailsForm}>
              <h4 className={styles.cardFormTitle}>Card Information</h4>
              <div className={styles.cardField}>
                <label>Cardholder Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. John Doe"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className={styles.cardInput}
                />
              </div>
              <div className={styles.cardField}>
                <label>Card Number</label>
                <input
                  required
                  type="text"
                  maxLength={19}
                  placeholder="1234 5678 1234 5678"
                  value={cardNumber}
                  onChange={(e) => {
                    let val = e.target.value.replace(/\D/g, "");
                    let formatted = val.match(/.{1,4}/g)?.join(" ") || val;
                    setCardNumber(formatted);
                  }}
                  className={styles.cardInput}
                />
              </div>
              <div className={styles.cardRow}>
                <div className={styles.cardField} style={{ flex: 1 }}>
                  <label>Expiry Date</label>
                  <input
                    required
                    type="text"
                    maxLength={5}
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => {
                      let val = e.target.value.replace(/\D/g, "");
                      if (val.length > 2) {
                        setCardExpiry(val.slice(0, 2) + "/" + val.slice(2, 4));
                      } else {
                        setCardExpiry(val);
                      }
                    }}
                    className={styles.cardInput}
                  />
                </div>
                <div className={styles.cardField} style={{ flex: 1 }}>
                  <label>CVV</label>
                  <input
                    required
                    type="password"
                    maxLength={3}
                    placeholder="•••"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                    className={styles.cardInput}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          className={styles.submitBtn}
        >
          PLACE ORDER
        </button>
      </div>
    </form>
  );
};

export default PlaceOrder;