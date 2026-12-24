import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";
import Title from "../../Components/Title/Title";
import { toast } from "react-toastify";
import styles from "./Order.module.css";

const Order = () => {
  const { backendUrl, token, currency } = useContext(ShopContext);
  const navigate = useNavigate();
  const [orderData, setOrderData] = useState([]);
  const [activeTracker, setActiveTracker] = useState(null);
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const canCancelOrder = (status) => status === "Order Placed" || status === "Packing";

  const handleCancelOrder = async () => {
    if (!cancelModalOrder || !token) return;
    setIsCancelling(true);
    try {
      const response = await fetch(`${backendUrl}/api/order/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token,
        },
        body: JSON.stringify({ orderId: cancelModalOrder.orderId }),
      });
      const data = await response.json();
      if (data.success) {
        toast.success(data.message || "Order cancelled successfully");
        setCancelModalOrder(null);
        await loadOrderData();
      } else {
        toast.error(data.message || "Failed to cancel order");
      }
    } catch (error) {
      console.error("Cancel Order Error:", error);
      toast.error("Failed to cancel order. Please try again.");
    } finally {
      setIsCancelling(false);
    }
  };

  const steps = ["Order Placed", "Packing", "Shipped", "Out for delivery", "Delivered"];

  const getStepIndex = (status) => {
    switch (status) {
      case "Order Placed": return 0;
      case "Packing": return 1;
      case "Shipped": return 2;
      case "Out for delivery": return 3;
      case "Delivered": return 4;
      default: return 0;
    }
  };

  const toggleTracker = (orderId) => {
    if (activeTracker === orderId) {
      setActiveTracker(null);
    } else {
      setActiveTracker(orderId);
      loadOrderData();
    }
  };

  const handlePrintInvoice = (item) => {
    const orderItems = orderData.filter((o) => o.orderId === item.orderId);
    const printWindow = window.open("", "_blank");
    
    const itemsHTML = orderItems.map((oi) => `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #eee;">${oi.name}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee;">${oi.brand}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${oi.size}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">${currency}${oi.price}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${oi.quantity}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">${currency}${oi.price * oi.quantity}</td>
      </tr>
    `).join("");
    
    const subtotal = orderItems.reduce((acc, oi) => acc + oi.price * oi.quantity, 0);
    const deliveryFee = 99; // configured shipping fee
    const discount = item.discount || 0;
    const grandTotal = item.totalAmount || (subtotal - discount + deliveryFee);
    const discountHTML = discount > 0 ? `
      <tr>
        <td style="color: #10b981;">Coupon Discount (${item.couponCode}):</td>
        <td style="text-align: right; color: #10b981;">-${currency}${discount}</td>
      </tr>
    ` : "";

    const invoiceHTML = `
      <html>
        <head>
          <title>Invoice - Order #${item.orderId}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 40px; color: #333; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #ea580c; padding-bottom: 20px; margin-bottom: 30px; }
            .logo { font-size: 24px; font-weight: 800; color: #ea580c; text-transform: uppercase; letter-spacing: 1px; }
            .invoice-title { font-size: 28px; font-weight: 700; color: #111; }
            .details { display: flex; justify-content: space-between; margin-bottom: 40px; }
            .details h3 { margin-bottom: 10px; color: #111; font-size: 16px; border-bottom: 1px solid #eee; padding-bottom: 5px; }
            .details p { margin: 5px 0; color: #555; font-size: 14px; line-height: 1.5; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th { background-color: #f7f7f7; text-align: left; padding: 12px; border-bottom: 2px solid #ddd; font-weight: 600; color: #555; }
            .total-section { display: flex; justify-content: flex-end; }
            .total-table { width: 300px; font-size: 15px; }
            .total-table td { border: none; padding: 8px 12px; }
            .total-row { font-weight: bold; font-size: 18px; color: #ea580c; border-top: 1.5px solid #ea580c !important; }
            .footer { text-align: center; margin-top: 60px; font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">StrideX</div>
            <div class="invoice-title">INVOICE</div>
          </div>
          
          <div class="details">
            <div style="width: 45%;">
              <h3>Delivery Address</h3>
              <p><strong>${item.address.firstName} ${item.address.lastName}</strong></p>
              <p>${item.address.street}</p>
              <p>${item.address.city}, ${item.address.state} - ${item.address.zipcode}</p>
              <p>${item.address.country}</p>
              <p>Phone: ${item.address.phone}</p>
            </div>
            <div style="width: 45%; text-align: right;">
              <h3>Order details</h3>
              <p><strong>Order ID:</strong> ${item.orderId}</p>
              <p><strong>Date:</strong> ${new Date(item.date).toLocaleDateString()}</p>
              <p><strong>Payment Method:</strong> ${item.paymentMethod}</p>
              <p><strong>Payment Status:</strong> ${item.payment ? "Paid" : "Pending (COD)"}</p>
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th style="width: 40%;">Product Details</th>
                <th style="width: 15%;">Brand</th>
                <th style="width: 10%; text-align: center;">Size</th>
                <th style="width: 15%; text-align: right;">Price</th>
                <th style="width: 10%; text-align: center;">Qty</th>
                <th style="width: 15%; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHTML}
            </tbody>
          </table>
          
          <div class="total-section">
            <table class="total-table">
              <tr>
                <td>Subtotal:</td>
                <td style="text-align: right;">${currency}${subtotal}</td>
              </tr>
              ${discountHTML}
              <tr>
                <td>Delivery Fee:</td>
                <td style="text-align: right;">${currency}${deliveryFee}</td>
              </tr>
              <tr class="total-row">
                <td>Grand Total:</td>
                <td style="text-align: right;">${currency}${grandTotal}</td>
              </tr>
            </table>
          </div>
          
          <div class="footer">
            <p>Thank you for shopping with StrideX!</p>
            <p>If you have any questions, contact us at support@stridex.com</p>
          </div>
          
          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `;
    
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
  };

  const loadOrderData = async () => {
    try {
      if (!token) return;

      const response = await fetch(`${backendUrl}/api/order/userorders`, {
        method: "POST",
        headers: {
          token: token,
        },
      });

      const data = await response.json();
      if (data.success) {
        let allOrdersItem = [];
        data.orders.forEach((order) => {
          order.items.forEach((item) => {
            item["status"] = order.status;
            item["payment"] = order.payment;
            item["paymentMethod"] = order.paymentMethod;
            item["date"] = order.date;
            item["orderId"] = order._id;
            item["address"] = order.address;
            item["totalAmount"] = order.amount;
            item["couponCode"] = order.couponCode || "";
            item["discount"] = order.discount || 0;
            allOrdersItem.push(item);
          });
        });
        setOrderData(allOrdersItem);
      }
    } catch (error) {
      console.error("Fetch Orders Error:", error);
      toast.error("Failed to load orders");
    }
  };

  useEffect(() => {
    if (!token) {
      setOrderData([]);
      setActiveTracker(null);
      if (sessionStorage.getItem("justLoggedOut") === "true") {
        sessionStorage.removeItem("justLoggedOut");
        navigate("/login");
      }
      return;
    }
    loadOrderData();
  }, [token]);

  return (
    <div className={styles.container}>
      <div className={styles.titleWrapper}>
        <Title text1={"MY"} text2={"ORDERS"} />
      </div>

      {orderData.length === 0 ? (
        <div className={styles.emptyState}>
          <i className={`fa-solid fa-box-open ${styles.emptyIcon}`}></i>
          <p className={styles.emptyText}>No orders placed yet</p>
        </div>
      ) : (
        <div className={styles.ordersList}>
          {orderData.map((item, index) => (
            <div
              key={index}
              className={styles.orderCard}
            >
              <div className={styles.itemInfo}>
                <img
                  className={styles.itemImg}
                  src={item.images[0]}
                  alt={item.name}
                />
                <div className={styles.detailsArea}>
                  <p className={styles.brandName}>
                    {item.brand}
                  </p>
                  <h3 className={styles.itemName}>{item.name}</h3>
                  <div className={styles.metaRow}>
                    <p>
                      Price:{" "}
                      <span className={styles.boldVal}>
                        {currency}
                        {item.price}
                      </span>
                    </p>
                    <p>
                      Quantity: <span className={styles.boldVal}>{item.quantity}</span>
                    </p>
                    <p className={styles.sizeBubble}>
                      Size: <span className={styles.boldVal}>{item.size}</span>
                    </p>
                  </div>
                  <p className={styles.dateText}>
                    Date:{" "}
                    <span className={styles.lightText}>
                      {new Date(item.date).toDateString()}
                    </span>
                  </p>
                  <p className={styles.paymentText}>
                    Payment Method:{" "}
                    <span className={styles.lightBoldText}>
                      {item.paymentMethod}
                    </span>
                  </p>
                </div>
              </div>

              <div className={styles.statusControls}>
                <div className={styles.statusIndicator}>
                  <span
                    className={`${styles.statusDot} ${
                      item.status === "Cancelled" ? styles.statusDotCancelled : ""
                    }`}
                  ></span>
                  <p
                    className={`${styles.statusLabel} ${
                      item.status === "Cancelled" ? styles.statusLabelCancelled : ""
                    }`}
                  >
                    {item.status}
                  </p>
                </div>
                <div className={styles.btnGroup}>
                  {canCancelOrder(item.status) && (
                    <button
                      onClick={() => setCancelModalOrder(item)}
                      className={styles.cancelCardBtn}
                    >
                      <i className="fa-solid fa-ban"></i> Cancel
                    </button>
                  )}
                  <button
                    onClick={() => handlePrintInvoice(item)}
                    className={styles.printCardBtn}
                  >
                    <i className="fa-solid fa-print"></i> Print
                  </button>
                  <button
                    onClick={() => toggleTracker(item.orderId)}
                    className={styles.trackBtn}
                  >
                    {activeTracker === item.orderId ? "Hide Tracker" : "Track Order"}
                  </button>
                </div>
              </div>

              {activeTracker === item.orderId && (
                <div className={styles.trackerContainer}>
                  {item.status === "Cancelled" ? (
                    <div className={styles.cancelledBanner}>
                      <i className="fa-solid fa-circle-xmark"></i>
                      <div>
                        <h4>Order Cancelled</h4>
                        <p>
                          This order has been cancelled.
                          {item.payment ? " If payment was made online, your refund will be processed." : ""}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className={styles.stepper}>
                      {steps.map((step, idx) => {
                        const activeIdx = getStepIndex(item.status);
                        const isCompleted = idx <= activeIdx;
                        const isCurrent = idx === activeIdx;

                        return (
                          <div key={idx} className={`${styles.step} ${isCompleted ? styles.stepCompleted : ""} ${isCurrent ? styles.stepCurrent : ""}`}>
                            <div className={styles.stepCircle}>
                              {isCompleted ? (
                                <i className="fa-solid fa-circle-check"></i>
                              ) : (
                                <span>{idx + 1}</span>
                              )}
                            </div>
                            <span className={styles.stepLabel}>{step}</span>
                            {idx < steps.length - 1 && (
                              <div className={`${styles.stepLine} ${idx < activeIdx ? styles.lineCompleted : ""}`} />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  
                  <div className={styles.trackerActions}>
                    <button 
                      onClick={() => handlePrintInvoice(item)} 
                      className={styles.printBtn}
                    >
                      <i className="fa-solid fa-print"></i> Print Invoice
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Cancel Order Confirmation Modal */}
      {cancelModalOrder && (
        <div
          className={styles.modalOverlay}
          onClick={() => !isCancelling && setCancelModalOrder(null)}
        >
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalIcon}>
              <i className="fa-solid fa-triangle-exclamation"></i>
            </div>
            <h3 className={styles.modalTitle}>Cancel Order?</h3>
            <p className={styles.modalText}>
              Are you sure you want to cancel your order for{" "}
              <strong>{cancelModalOrder.name}</strong>? This action cannot be undone.
            </p>
            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.modalKeepBtn}
                disabled={isCancelling}
                onClick={() => setCancelModalOrder(null)}
              >
                Keep Order
              </button>
              <button
                type="button"
                className={styles.modalConfirmBtn}
                disabled={isCancelling}
                onClick={handleCancelOrder}
              >
                {isCancelling ? "Cancelling..." : "Yes, Cancel Order"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Order;