import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";

export const ShopContext = createContext();

const ShopContextProvider = (props) => {
  const currency = "₹";
  const delivery_fee = 99;
  const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:5001";
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cartItems, setCartItems] = useState({});
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [adminToken, setAdminToken] = useState(() => sessionStorage.getItem("adminToken") || "");
  const [userName, setUserName] = useState(() => localStorage.getItem("userName") || "");
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem("userEmail") || "");
  const getWishlistStorageKey = (email) =>
    email ? `wishlist_${email.toLowerCase()}` : "wishlist_guest";

  const loadWishlistForEmail = (email) => {
    try {
      const saved = localStorage.getItem(getWishlistStorageKey(email));
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  };

  const [wishlist, setWishlist] = useState(() => {
    const savedEmail = localStorage.getItem("userEmail") || "";
    return loadWishlistForEmail(savedEmail);
  });
  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      const saved = localStorage.getItem("appliedCoupon");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/products`);
      const data = await response.json();
      if (data.success) {
        setProducts(data.products);
      } else {
        toast.error("Failed to fetch products");
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error("Failed to fetch products");
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/category/list`);
      const data = await response.json();
      if (data.success) {
        setCategories(data.categories);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const addToCart = async (itemId, size) => {
    if (!size) {
      toast.warning("Select Product Size First!");
      return;
    }

    let cartData = structuredClone(cartItems);

    if (!cartData[itemId]) {
      cartData[itemId] = {};
    }

    if (cartData[itemId][size]) {
      cartData[itemId][size] += 1;
    } else {
      cartData[itemId][size] = 1;
    }

    setCartItems(cartData);
    toast.success("Added to Cart!");

    if (token) {
      try {
        const response = await fetch(`${backendUrl}/api/cart/add`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            token: token,
          },
          body: JSON.stringify({ itemId, size }),
        });
        const data = await response.json();
        if (!data.success) {
          toast.error(data.message);
        }
      } catch (error) {
        console.error("Error adding to cart:", error);
        toast.error("Failed to sync cart with server");
      }
    }
  };

  const getCartCount = () => {
    let totalCount = 0;
    for (const items in cartItems) {
      for (const item in cartItems[items]) {
        try {
          if (cartItems[items][item] > 0) {
            totalCount += cartItems[items][item];
          }
        } catch (error) {
          console.error(error);
        }
      }
    }
    return totalCount;
  };

  const updateQuantity = async (itemId, size, quantity) => {
    let cartData = structuredClone(cartItems);

    if (quantity <= 0) {
      if (cartData[itemId]) {
        delete cartData[itemId][size];
        if (Object.keys(cartData[itemId]).length === 0) {
          delete cartData[itemId];
        }
      }
    } else {
      if (!cartData[itemId]) {
        cartData[itemId] = {};
      }
      cartData[itemId][size] = quantity;
    }

    setCartItems(cartData);

    if (token) {
      try {
        const response = await fetch(`${backendUrl}/api/cart/update`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            token: token,
          },
          body: JSON.stringify({ itemId, size, quantity }),
        });
        const data = await response.json();
        if (!data.success) {
          toast.error(data.message);
        }
      } catch (error) {
        console.error("Error updating cart:", error);
        toast.error("Failed to sync cart with server");
      }
    }
  };

  const getCartAmount = () => {
    let totalAmount = 0;
    for (const items in cartItems) {
      let itemInfo = products.find((product) => product.id === Number(items));
      if (itemInfo) {
        for (const item in cartItems[items]) {
          try {
            if (cartItems[items][item] > 0) {
              totalAmount += itemInfo.price * cartItems[items][item];
            }
          } catch (error) {
            console.error(error);
          }
        }
      }
    }
    return totalAmount;
  };

  const getUserCart = async (userToken) => {
    try {
      const response = await fetch(`${backendUrl}/api/cart/get`, {
        method: "POST",
        headers: {
          token: userToken,
        },
      });
      const data = await response.json();
      if (data.success) {
        setCartItems(data.cartData);
      }
    } catch (error) {
      console.error("Error fetching user cart:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    const localToken = localStorage.getItem("token");
    if (localToken) {
      getUserCart(localToken);
    }
    // Clean up any legacy adminToken from localStorage so it never leaks across tabs
    localStorage.removeItem("adminToken");
  }, []);

  const getDiscountAmount = () => {
    if (!appliedCoupon) return 0;
    const subtotal = getCartAmount();
    if (subtotal === 0 || (appliedCoupon.minSpend && subtotal < appliedCoupon.minSpend)) {
      return 0;
    }
    let discount;
    if (appliedCoupon.discountType === "percentage") {
      discount = Math.round((subtotal * appliedCoupon.discountValue) / 100);
      if (appliedCoupon.maxDiscount && discount > appliedCoupon.maxDiscount) {
        discount = appliedCoupon.maxDiscount;
      }
    } else {
      discount = Math.min(appliedCoupon.discountValue, subtotal);
    }
    return discount || 0;
  };

  const getTotalAmount = () => {
    const subtotal = getCartAmount();
    if (subtotal === 0) return 0;
    const discount = getDiscountAmount();
    return Math.max(0, subtotal - discount + delivery_fee);
  };

  const applyCoupon = async (code) => {
    const subtotal = getCartAmount();
    if (subtotal === 0) {
      toast.warning("Your cart is empty!");
      return { success: false, message: "Cart is empty" };
    }
    try {
      const response = await fetch(`${backendUrl}/api/coupon/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await response.json();
      if (data.success) {
        const couponData = {
          ...data.coupon,
          discount: data.discount,
        };
        setAppliedCoupon(couponData);
        localStorage.setItem("appliedCoupon", JSON.stringify(couponData));
        toast.success(data.message);
        return { success: true };
      } else {
        toast.error(data.message);
        return { success: false, message: data.message };
      }
    } catch (err) {
      console.error("Apply coupon error:", err);
      toast.error("Failed to apply coupon");
      return { success: false, message: "Network error" };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    localStorage.removeItem("appliedCoupon");
    toast.info("Coupon removed.");
  };

  const toggleWishlist = (productId) => {
    let updated = [...wishlist];
    if (updated.includes(productId)) {
      updated = updated.filter((id) => id !== productId);
      toast.info("Removed from Wishlist");
    } else {
      updated.push(productId);
      toast.success("Added to Wishlist!");
    }
    setWishlist(updated);
    localStorage.setItem(getWishlistStorageKey(userEmail), JSON.stringify(updated));
  };

  const logout = () => {
    setToken("");
    setAdminToken("");
    setUserName("");
    setUserEmail("");
    setCartItems({});
    setWishlist([]);
    setAppliedCoupon(null);
    sessionStorage.setItem("justLoggedOut", "true");
    setTimeout(() => sessionStorage.removeItem("justLoggedOut"), 1500);
    localStorage.removeItem("token");
    localStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminToken");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("appliedCoupon");
    toast.info("Logged Out Successfully");
  };

  const adminLogout = () => {
    setAdminToken("");
    sessionStorage.removeItem("adminToken");
    localStorage.removeItem("adminToken");
    toast.info("Admin Logged Out");
  };

  const value = {
    products,
    categories,
    fetchCategories,
    currency,
    delivery_fee,
    backendUrl,
    cartItems,
    setCartItems,
    addToCart,
    getCartCount,
    updateQuantity,
    getCartAmount,
    appliedCoupon,
    setAppliedCoupon,
    applyCoupon,
    removeCoupon,
    getDiscountAmount,
    getTotalAmount,
    token,
    setToken,
    adminToken,
    setAdminToken,
    userName,
    setUserName,
    userEmail,
    setUserEmail,
    wishlist,
    setWishlist,
    loadWishlistForEmail,
    toggleWishlist,
    getUserCart,
    logout,
    adminLogout,
  };

  return (
    <ShopContext.Provider value={value}>{props.children}</ShopContext.Provider>
  );
};

export default ShopContextProvider;
