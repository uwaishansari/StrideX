import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";
import { toast } from "react-toastify";
import styles from "./MyAccount.module.css";

const MyAccount = () => {
  const {
    token,
    userName,
    setUserName,
    userEmail,
    products,
    wishlist,
    toggleWishlist,
    addToCart,
    backendUrl,
    currency,
    logout
  } = useContext(ShopContext);

  const navigate = useNavigate();

  // Tab State
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem("activeAccountTab") || "Dashboard";
  });

  const getAddressStorageKey = (email) =>
    email ? `addresses_${email.toLowerCase()}` : null;

  const loadStoredAddresses = (email) => {
    const key = getAddressStorageKey(email);
    if (!key) return [];
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  };

  // Data States
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [addresses, setAddresses] = useState(() => loadStoredAddresses(userEmail));

  // Form States
  const [profileName, setProfileName] = useState(userName || "");
  const [profileEmail, setProfileEmail] = useState(userEmail || "");
  const [profilePhone, setProfilePhone] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [addressForm, setAddressForm] = useState({
    id: null,
    fullName: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "India"
  });
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  // Selected Order for Details Overlay
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [isCancellingOrder, setIsCancellingOrder] = useState(false);

  const canCancelOrder = (status) => status === "Order Placed" || status === "Packing";

  const handleCancelOrder = async (orderId) => {
    if (!orderId || !token) return;
    setIsCancellingOrder(true);
    try {
      const response = await fetch(`${backendUrl}/api/order/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token,
        },
        body: JSON.stringify({ orderId }),
      });
      const data = await response.json();
      if (data.success) {
        toast.success(data.message || "Order cancelled successfully");
        setConfirmCancel(false);
        setSelectedOrder((prev) => (prev ? { ...prev, status: "Cancelled" } : null));
        await fetchUserOrders();
      } else {
        toast.error(data.message || "Failed to cancel order");
      }
    } catch (error) {
      console.error("Cancel Order Error:", error);
      toast.error("Failed to cancel order. Please try again.");
    } finally {
      setIsCancellingOrder(false);
    }
  };

  // Sync Active Tab in localStorage
  useEffect(() => {
    localStorage.setItem("activeAccountTab", activeTab);
  }, [activeTab]);

  // Guard: Redirect if not logged in
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (!token && !savedToken) {
      const justLoggedOut = sessionStorage.getItem("justLoggedOut") === "true";
      sessionStorage.removeItem("justLoggedOut");
      setOrders([]);
      setAddresses([]);
      if (!justLoggedOut) {
        toast.warning("Please sign in to access your account");
      }
      navigate("/login");
    }
  }, [token, navigate]);

  // Load User Orders
  const fetchUserOrders = async () => {
    if (!token) return;
    setLoadingOrders(true);
    try {
      const response = await fetch(`${backendUrl}/api/order/userorders`, {
        method: "POST",
        headers: {
          token: token
        }
      });
      const data = await response.json();
      if (data.success) {
        // Sort orders newest first
        const sorted = data.orders.sort((a, b) => new Date(b.date) - new Date(a.date));
        setOrders(sorted);

        // If user has no saved addresses yet, seed unique addresses from their real orders
        const stored = loadStoredAddresses(userEmail);
        if (stored.length === 0 && sorted.length > 0) {
          const seen = new Set();
          const derived = [];
          sorted.forEach((ord) => {
            if (!ord.address) return;
            const fullName = `${ord.address.firstName || ""} ${ord.address.lastName || ""}`.trim();
            const street = ord.address.street || "";
            const city = ord.address.city || "";
            const state = ord.address.state || "";
            const zipCode = ord.address.zipcode || ord.address.zipCode || "";
            const country = ord.address.country || "India";
            const phone = ord.address.phone || "";
            const sig = `${street}|${city}|${zipCode}`.toLowerCase();
            if (street && !seen.has(sig)) {
              seen.add(sig);
              derived.push({
                id: ord._id || Date.now() + derived.length,
                fullName: fullName || userName || "Customer",
                phone,
                street,
                city,
                state,
                zipCode,
                country,
                isDefault: derived.length === 0
              });
            }
          });
          if (derived.length > 0) {
            setAddresses(derived);
            const key = getAddressStorageKey(userEmail);
            if (key) localStorage.setItem(key, JSON.stringify(derived));
          }
        }
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchUserOrders();
  }, [token]);

  // Load user phone number from backend profile info if needed
  useEffect(() => {
    setProfileName(userName || "");
    setProfileEmail(userEmail || "");
    const localPhone = localStorage.getItem("userPhone") || "";
    setProfilePhone(localPhone);
  }, [userName, userEmail]);

  // Profile Update Handler
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${backendUrl}/api/user/update-profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token: token
        },
        body: JSON.stringify({
          name: profileName,
          phone: profilePhone,
          password: newPassword || undefined
        })
      });
      const data = await response.json();
      if (data.success) {
        // Update local context and localStorage
        setUserName(data.user.name);
        localStorage.setItem("userName", data.user.name);
        localStorage.setItem("userPhone", data.user.phone);
        
        toast.success("Profile settings updated successfully!");
        if (newPassword) {
          toast.info("Password updated successfully!");
          setNewPassword("");
        }
      } else {
        toast.error(data.message || "Failed to update profile settings");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update profile details");
    }
  };

  // Address Handlers (persisted per user in localStorage)
  const persistAddresses = (next) => {
    setAddresses(next);
    const key = getAddressStorageKey(userEmail);
    if (key) localStorage.setItem(key, JSON.stringify(next));
  };

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    if (addressForm.id) {
      // Edit
      const updated = addresses.map(addr => (addr.id === addressForm.id ? { ...addressForm } : addr));
      persistAddresses(updated);
      toast.success("Address updated!");
    } else {
      // Create
      const newAddr = {
        ...addressForm,
        id: Date.now(),
        isDefault: addresses.length === 0
      };
      persistAddresses([...addresses, newAddr]);
      toast.success("New address added!");
    }
    resetAddressForm();
  };

  const deleteAddress = (id) => {
    const updated = addresses.filter(addr => addr.id !== id);
    if (updated.length > 0 && !updated.some(a => a.isDefault)) {
      updated[0] = { ...updated[0], isDefault: true };
    }
    persistAddresses(updated);
    toast.info("Address removed");
  };

  const setAddressDefault = (id) => {
    const updated = addresses.map(addr => ({ ...addr, isDefault: addr.id === id }));
    persistAddresses(updated);
    toast.success("Default address updated");
  };

  const resetAddressForm = () => {
    setAddressForm({
      id: null,
      fullName: "",
      phone: "",
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: "India"
    });
    setIsEditingAddress(false);
  };

  const editAddress = (addr) => {
    setAddressForm({ ...addr });
    setIsEditingAddress(true);
  };

  // Format Dates Helper
  const formatDate = (dateStr) => {
    const options = { year: "numeric", month: "short", day: "numeric" };
    return new Date(dateStr).toLocaleDateString("en-IN", options);
  };

  // Status Pill Badges Styles Helper
  const getStatusClass = (status) => {
    const s = status.toLowerCase();
    if (s.includes("deliv")) return styles.statusDelivered;
    if (s.includes("cancell") || s.includes("fail")) return styles.statusCancelled;
    return styles.statusShipped; // Shipped, Placed, Pending
  };

  // Map products of order to readable list
  const getWishlistedProducts = () => {
    if (!products) return [];
    return products.filter(p => wishlist.includes(p.id));
  };

  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        
        {/* LEFT SIDEBAR: PROFILE & TABS */}
        <aside className={styles.sidebar}>
          <div className={styles.profileHeader}>
            <div className={styles.sidebarAvatarCircle}>
              {(userName || "U").trim().charAt(0).toUpperCase()}
            </div>
            <div className={styles.sidebarProfileMeta}>
              <h3 className={styles.sidebarName}>{userName || "User"}</h3>
              <p className={styles.sidebarEmail}>{userEmail || "user@example.com"}</p>
              <span className={styles.memberBadge}>
                <span className={styles.memberBadgeDot}></span> Member
              </span>
            </div>
          </div>
          
          <ul className={styles.menu}>
            {["Dashboard", "Profile Settings", "My Orders", "My Wishlist", "Saved Addresses"].map((tab) => (
              <li
                key={tab}
                className={`${styles.menuItem} ${activeTab === tab ? styles.activeItem : ""}`}
                onClick={() => {
                  setActiveTab(tab);
                  resetAddressForm();
                }}
              >
                {tab === "Dashboard" && <i className="fa-solid fa-gauge-high"></i>}
                {tab === "Profile Settings" && <i className="fa-solid fa-user-gear"></i>}
                {tab === "My Orders" && <i className="fa-solid fa-box-open"></i>}
                {tab === "My Wishlist" && <i className="fa-solid fa-heart"></i>}
                {tab === "Saved Addresses" && <i className="fa-solid fa-location-dot"></i>}
                <span>{tab}</span>
              </li>
            ))}
          </ul>
          
          <div className={styles.logoutWrapper}>
            <button className={styles.logoutBtn} onClick={logout}>
              <i className="fa-solid fa-power-off"></i>
              Logout
            </button>
          </div>
        </aside>

        {/* RIGHT MAIN CONTENT AREA */}
        <main className={styles.mainContent}>
          
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === "Dashboard" && (
            <div className={styles.dashboardSection}>
              <h2 className={styles.tabTitle}>Dashboard</h2>
              <p className={styles.tabSubtitle}>
                Welcome back, {userName || "User"}. Keep track of your premium shoe collections and orders.
              </p>

              {/* STATS TILES GRID */}
              <div className={styles.statsGrid}>
                <div className={styles.statCard} onClick={() => setActiveTab("My Orders")}>
                  <p className={styles.statLabel}>TOTAL ORDERS</p>
                  <p className={styles.statValue}>{orders.length}</p>
                </div>
                <div className={styles.statCard} onClick={() => setActiveTab("My Wishlist")}>
                  <p className={styles.statLabel}>WISHLIST SHOES</p>
                  <p className={styles.statValue}>{wishlist.length}</p>
                </div>
                <div className={styles.statCard} onClick={() => setActiveTab("Saved Addresses")}>
                  <p className={styles.statLabel}>SAVED ADDRESSES</p>
                  <p className={styles.statValue}>{addresses.length}</p>
                </div>
              </div>

              {/* RECENT ORDERS LIST */}
              <div className={styles.recentOrdersSec}>
                <div className={styles.recentHeader}>
                  <h3>Recent Orders</h3>
                  <button className={styles.viewAllLink} onClick={() => setActiveTab("My Orders")}>
                    View All Orders →
                  </button>
                </div>

                {loadingOrders ? (
                  <p className={styles.infoText}>Loading recent orders...</p>
                ) : orders.length === 0 ? (
                  <p className={styles.infoText}>No orders placed yet. Steal some kicks today!</p>
                ) : (
                  <div className={styles.tableWrapper}>
                    <table className={styles.ordersTable}>
                      <thead>
                        <tr>
                          <th>Order #</th>
                          <th>Date</th>
                          <th>Method</th>
                          <th>Total</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 3).map((order) => (
                          <tr key={order._id}>
                            <td className={styles.orderNo}>STX-{order.date ? new Date(order.date).getTime().toString().slice(-8) : order._id.slice(-8)}</td>
                            <td>{formatDate(order.date)}</td>
                            <td>{order.paymentMethod || "COD"}</td>
                            <td className={styles.orderTotal}>{currency}{Number(order.amount).toLocaleString("en-IN")}.00</td>
                            <td>
                              <span className={`${styles.statusBadge} ${getStatusClass(order.status)}`}>
                                {order.status}
                              </span>
                            </td>
                            <td>
                              <button
                                className={styles.detailsBtn}
                                onClick={() => setSelectedOrder(order)}
                              >
                                Details
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PROFILE SETTINGS */}
          {activeTab === "Profile Settings" && (
            <div className={styles.profileSection}>
              <h2 className={styles.tabTitle}>Profile Settings</h2>
              <p className={styles.tabSubtitle}>Update your personal profile details and passwords.</p>

              <form onSubmit={handleProfileUpdate} className={styles.accountForm}>
                <div className={styles.formGrid}>
                  <div className={styles.inputGroup}>
                    <label>Full Name</label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      required
                    />
                  </div>
                  <div className={styles.inputGroup}>
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={profileEmail}
                      disabled
                      title="Email cannot be changed."
                      style={{ opacity: 0.6, cursor: "not-allowed" }}
                    />
                  </div>
                  <div className={styles.inputGroup}>
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                    />
                  </div>
                  <div className={styles.inputGroup}>
                    <label>New Password (Optional)</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Leave blank to keep same"
                    />
                  </div>
                </div>
                <button type="submit" className={styles.saveBtn}>Save Settings</button>
              </form>
            </div>
          )}

          {/* TAB 3: MY ORDERS */}
          {activeTab === "My Orders" && (
            <div className={styles.ordersSection}>
              <h2 className={styles.tabTitle}>My Orders</h2>
              <p className={styles.tabSubtitle}>View details, receipts and status updates of all your purchases.</p>

              {loadingOrders ? (
                <p className={styles.infoText}>Loading purchase history...</p>
              ) : orders.length === 0 ? (
                <p className={styles.infoText}>You haven't ordered anything yet.</p>
              ) : (
                <div className={styles.tableWrapper}>
                  <table className={styles.ordersTable}>
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Date</th>
                        <th>Method</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order._id}>
                          <td className={styles.orderNo}>STX-{order.date ? new Date(order.date).getTime().toString().slice(-8) : order._id.slice(-8)}</td>
                          <td>{formatDate(order.date)}</td>
                          <td>{order.paymentMethod || "COD"}</td>
                          <td className={styles.orderTotal}>{currency}{Number(order.amount).toLocaleString("en-IN")}.00</td>
                          <td>
                            <span className={`${styles.statusBadge} ${getStatusClass(order.status)}`}>
                              {order.status}
                            </span>
                          </td>
                          <td>
                            <button
                              className={styles.detailsBtn}
                              onClick={() => setSelectedOrder(order)}
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: MY WISHLIST */}
          {activeTab === "My Wishlist" && (
            <div className={styles.wishlistSection}>
              <h2 className={styles.tabTitle}>My Wishlist</h2>
              <p className={styles.tabSubtitle}>Products you've saved to your wishlist collections.</p>

              {getWishlistedProducts().length === 0 ? (
                <p className={styles.infoText}>Your wishlist is empty. Add some luxury items!</p>
              ) : (
                <div className={styles.wishlistGrid}>
                  {getWishlistedProducts().map((product) => (
                    <div key={product.id} className={styles.wishlistCard}>
                      <div
                        className={styles.wishlistClickableArea}
                        onClick={() => navigate(`/product/${product.id}`)}
                        title={`View details for ${product.name}`}
                        style={{ cursor: "pointer", display: "flex", flexDirection: "column", gap: "12px" }}
                      >
                        <img
                          src={product.images && product.images[0] ? product.images[0] : ""}
                          alt={product.name}
                          className={product.images && product.images[0] ? styles.wishlistImage : styles.placeholderImg}
                        />
                        <div className={styles.wishlistInfo}>
                          <h4>{product.name}</h4>
                          <p className={styles.wishlistBrand}>{product.brand}</p>
                          <p className={styles.wishlistPrice}>{currency}{product.price.toLocaleString("en-IN")}.00</p>
                        </div>
                      </div>
                      <div className={styles.wishlistActions}>
                        <button
                          className={styles.wishlistCartBtn}
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(product.id, product.sizes ? product.sizes[0] : "8");
                          }}
                        >
                          Add to Cart
                        </button>
                        <button
                          className={styles.wishlistRemoveBtn}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(product.id);
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: SAVED ADDRESSES */}
          {activeTab === "Saved Addresses" && (
            <div className={styles.addressSection}>
              <div className={styles.tabHeaderWithBtn}>
                <div>
                  <h2 className={styles.tabTitle}>Saved Addresses</h2>
                  <p className={styles.tabSubtitle}>Manage your shipping locations and billing addresses.</p>
                </div>
                {!isEditingAddress && (
                  <button
                    className={styles.addNewAddrBtn}
                    onClick={() => {
                      resetAddressForm();
                      setIsEditingAddress(true);
                    }}
                  >
                    + Add Address
                  </button>
                )}
              </div>

              {/* ADDRESS FORM FOR ADD/EDIT */}
              {isEditingAddress && (
                <form onSubmit={handleAddressSubmit} className={styles.addressForm}>
                  <h3>{addressForm.id ? "Edit Address" : "Add New Address"}</h3>
                  <div className={styles.formGrid}>
                    <div className={styles.inputGroup}>
                      <label>Recipient Name</label>
                      <input
                        type="text"
                        value={addressForm.fullName}
                        onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                        required
                      />
                    </div>
                    <div className={styles.inputGroup}>
                      <label>Phone Number</label>
                      <input
                        type="tel"
                        value={addressForm.phone}
                        onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                        required
                      />
                    </div>
                    <div className={styles.inputGroup} style={{ gridColumn: "1 / -1" }}>
                      <label>Street Address</label>
                      <input
                        type="text"
                        value={addressForm.street}
                        onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                        required
                      />
                    </div>
                    <div className={styles.inputGroup}>
                      <label>City</label>
                      <input
                        type="text"
                        value={addressForm.city}
                        onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                        required
                      />
                    </div>
                    <div className={styles.inputGroup}>
                      <label>State</label>
                      <input
                        type="text"
                        value={addressForm.state}
                        onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                        required
                      />
                    </div>
                    <div className={styles.inputGroup}>
                      <label>ZIP/Postal Code</label>
                      <input
                        type="text"
                        value={addressForm.zipCode}
                        onChange={(e) => setAddressForm({ ...addressForm, zipCode: e.target.value })}
                        required
                      />
                    </div>
                    <div className={styles.inputGroup}>
                      <label>Country</label>
                      <input
                        type="text"
                        value={addressForm.country}
                        onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className={styles.formButtons}>
                    <button type="submit" className={styles.saveBtn}>Save Address</button>
                    <button type="button" className={styles.cancelBtn} onClick={resetAddressForm}>Cancel</button>
                  </div>
                </form>
              )}

              {/* LIST OF ADDRESSES */}
              {!isEditingAddress && (
                <div className={styles.addressesList}>
                  {addresses.length === 0 ? (
                    <p className={styles.infoText}>No saved addresses found. Add one now!</p>
                  ) : (
                    <div className={styles.addressesGrid}>
                      {addresses.map((addr) => (
                        <div
                          key={addr.id}
                          className={`${styles.addressCard} ${addr.isDefault ? styles.defaultAddress : ""}`}
                        >
                          {addr.isDefault && <span className={styles.defaultBadge}>Default</span>}
                          <h4>{addr.fullName}</h4>
                          <p>{addr.street}</p>
                          <p>{addr.city}, {addr.state} - {addr.zipCode}</p>
                          <p>{addr.country}</p>
                          <p className={styles.addrPhone}>Phone: {addr.phone}</p>

                          <div className={styles.addressActions}>
                            <button onClick={() => editAddress(addr)}>Edit</button>
                            <button onClick={() => deleteAddress(addr.id)}>Delete</button>
                            {!addr.isDefault && (
                              <button onClick={() => setAddressDefault(addr.id)}>Set as Default</button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </main>
      </div>

      {/* DETAIL OVERLAY POPUP MODAL (RECEIPT / TRACKING DETAIL) */}
      {selectedOrder && (
        <div className={styles.overlay} onClick={() => { setSelectedOrder(null); setConfirmCancel(false); }}>
          <div className={styles.overlayCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.overlayHeader}>
              <h3>Order Receipt & Tracker</h3>
              <button className={styles.closeBtn} onClick={() => { setSelectedOrder(null); setConfirmCancel(false); }}>×</button>
            </div>
            
            <div className={styles.receiptContent}>
              <div className={styles.receiptGrid}>
                <div>
                  <p className={styles.receiptLabel}>ORDER NUMBER</p>
                  <p className={styles.receiptValue}>STX-{selectedOrder.date ? new Date(selectedOrder.date).getTime().toString().slice(-8) : selectedOrder._id.slice(-8)}</p>
                </div>
                <div>
                  <p className={styles.receiptLabel}>DATE PLACED</p>
                  <p className={styles.receiptValue}>{formatDate(selectedOrder.date)}</p>
                </div>
                <div>
                  <p className={styles.receiptLabel}>DELIVERY STATUS</p>
                  <p className={`${styles.receiptValue} ${getStatusClass(selectedOrder.status)}`} style={{ textTransform: "uppercase", fontWeight: "800" }}>
                    {selectedOrder.status}
                  </p>
                </div>
                <div>
                  <p className={styles.receiptLabel}>PAYMENT METHOD</p>
                  <p className={styles.receiptValue}>{selectedOrder.paymentMethod || "Cash On Delivery (COD)"}</p>
                </div>
              </div>

              <div className={styles.receiptSection}>
                <h4>Items Ordered</h4>
                <div className={styles.overlayItems}>
                  {Object.keys(selectedOrder.items || {}).map((itemId) => {
                    const prod = products.find(p => p.id === Number(itemId));
                    if (!prod) return null;
                    const sizesObj = selectedOrder.items[itemId];
                    return Object.keys(sizesObj).map((sz) => (
                      <div key={`${itemId}-${sz}`} className={styles.receiptItemRow}>
                        <div>
                          <p className={styles.itemName}>{prod.name}</p>
                          <p className={styles.itemMeta}>Size: {sz} | Qty: {sizesObj[sz]}</p>
                        </div>
                        <p className={styles.itemPrice}>{currency}{(prod.price * sizesObj[sz]).toLocaleString("en-IN")}.00</p>
                      </div>
                    ));
                  })}
                </div>
              </div>

              <div className={styles.receiptSummary}>
                <div className={styles.summaryRow}>
                  <p>Subtotal</p>
                  <p>{currency}{(Number(selectedOrder.amount) - 99).toLocaleString("en-IN")}.00</p>
                </div>
                <div className={styles.summaryRow}>
                  <p>Delivery Fee</p>
                  <p>{currency}99.00</p>
                </div>
                <div className={`${styles.summaryRow} ${styles.summaryTotal}`}>
                  <p>Grand Total</p>
                  <p>{currency}{Number(selectedOrder.amount).toLocaleString("en-IN")}.00</p>
                </div>
              </div>

              {selectedOrder.address && (
                <div className={styles.receiptSection}>
                  <h4>Shipping Address</h4>
                  <p className={styles.addressName}>{selectedOrder.address.firstName} {selectedOrder.address.lastName}</p>
                  <p className={styles.addressText}>{selectedOrder.address.street}, {selectedOrder.address.city}, {selectedOrder.address.state} - {selectedOrder.address.zipcode}</p>
                  <p className={styles.addressText}>Phone: {selectedOrder.address.phone}</p>
                </div>
              )}
            </div>

            <div className={styles.overlayFooter}>
              {canCancelOrder(selectedOrder.status) && !confirmCancel && (
                <button
                  className={styles.cancelOrderBtn}
                  onClick={() => setConfirmCancel(true)}
                >
                  <i className="fa-solid fa-ban"></i> Cancel Order
                </button>
              )}
              {canCancelOrder(selectedOrder.status) && confirmCancel && (
                <button
                  className={styles.cancelOrderConfirmBtn}
                  disabled={isCancellingOrder}
                  onClick={() => handleCancelOrder(selectedOrder._id)}
                >
                  {isCancellingOrder ? "Cancelling..." : "Confirm Cancel?"}
                </button>
              )}
              <button className={styles.printBtn} onClick={() => window.print()}>
                <i className="fa-solid fa-print"></i> Print Invoice
              </button>
              <button className={styles.closeOverlayBtn} onClick={() => { setSelectedOrder(null); setConfirmCancel(false); }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyAccount;
