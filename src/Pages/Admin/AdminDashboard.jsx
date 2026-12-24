import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";
import { toast } from "react-toastify";
import { assets } from "../../assets/assets";
import styles from "./AdminDashboard.module.css";

const getCategoryMeta = (cat = "") => {
  const c = cat.toLowerCase();
  if (c.includes("run")) return { icon: "fa-person-running", color: "#38bdf8", bg: "rgba(56, 189, 248, 0.12)", border: "rgba(56, 189, 248, 0.3)" };
  if (c.includes("casual")) return { icon: "fa-shoe-prints", color: "#c084fc", bg: "rgba(192, 132, 252, 0.12)", border: "rgba(192, 132, 252, 0.3)" };
  if (c.includes("train")) return { icon: "fa-dumbbell", color: "#fbbf24", bg: "rgba(251, 191, 36, 0.12)", border: "rgba(251, 191, 36, 0.3)" };
  if (c.includes("basket")) return { icon: "fa-basketball", color: "#fb923c", bg: "rgba(251, 146, 60, 0.12)", border: "rgba(251, 146, 60, 0.32)" };
  if (c.includes("walk")) return { icon: "fa-person-walking", color: "#34d399", bg: "rgba(52, 211, 153, 0.12)", border: "rgba(52, 211, 153, 0.3)" };
  if (c.includes("outdoor") || c.includes("trek")) return { icon: "fa-mountain", color: "#2dd4bf", bg: "rgba(45, 212, 191, 0.12)", border: "rgba(45, 212, 191, 0.3)" };
  if (c.includes("sport")) return { icon: "fa-bolt", color: "#fb7185", bg: "rgba(251, 113, 133, 0.12)", border: "rgba(251, 113, 133, 0.3)" };
  if (c.includes("skate")) return { icon: "fa-fire-flame-curved", color: "#f472b6", bg: "rgba(244, 114, 182, 0.12)", border: "rgba(244, 114, 182, 0.3)" };
  return { icon: "fa-tag", color: "#cbd5e1", bg: "rgba(255, 255, 255, 0.06)", border: "rgba(255, 255, 255, 0.14)" };
};

const getBrandAccent = (brand = "") => {
  const b = brand.toLowerCase();
  if (b.includes("nike")) return { color: "#fb923c", bg: "rgba(249, 115, 22, 0.14)", border: "rgba(249, 115, 22, 0.36)" };
  if (b.includes("adidas")) return { color: "#38bdf8", bg: "rgba(56, 189, 248, 0.13)", border: "rgba(56, 189, 248, 0.34)" };
  if (b.includes("puma")) return { color: "#facc15", bg: "rgba(250, 204, 21, 0.12)", border: "rgba(250, 204, 21, 0.32)" };
  if (b.includes("jordan")) return { color: "#f87171", bg: "rgba(248, 113, 113, 0.13)", border: "rgba(248, 113, 113, 0.34)" };
  if (b.includes("reebok")) return { color: "#a78bfa", bg: "rgba(167, 139, 250, 0.13)", border: "rgba(167, 139, 250, 0.34)" };
  if (b.includes("new balance")) return { color: "#cbd5e1", bg: "rgba(203, 213, 225, 0.11)", border: "rgba(203, 213, 225, 0.28)" };
  if (b.includes("asics")) return { color: "#2dd4bf", bg: "rgba(45, 212, 191, 0.13)", border: "rgba(45, 212, 191, 0.34)" };
  return { color: "#fdba74", bg: "rgba(251, 146, 60, 0.1)", border: "rgba(251, 146, 60, 0.26)" };
};

const AdminDashboard = () => {
  const { backendUrl, adminToken, setAdminToken } = useContext(ShopContext);
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState("dashboard"); // dashboard, catalog, orders, users, categories, brands
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDesc, setCategoryDesc] = useState("");
  const [categoryIsActive, setCategoryIsActive] = useState(true);
  const [editingCategory, setEditingCategory] = useState(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  
  // Brand CRUD State
  const [brandsList, setBrandsList] = useState([]);
  const [brandName, setBrandName] = useState("");
  const [brandDesc, setBrandDesc] = useState("");
  const [brandIsActive, setBrandIsActive] = useState(true);
  const [editingBrand, setEditingBrand] = useState(null);
  const [showBrandForm, setShowBrandForm] = useState(false);

  // Coupon CRUD State
  const [couponsList, setCouponsList] = useState([]);
  const [couponCode, setCouponCode] = useState("");
  const [couponDesc, setCouponDesc] = useState("");
  const [couponType, setCouponType] = useState("percentage");
  const [couponValue, setCouponValue] = useState("");
  const [couponMinSpend, setCouponMinSpend] = useState("0");
  const [couponMaxDiscount, setCouponMaxDiscount] = useState("");
  const [couponUsageLimit, setCouponUsageLimit] = useState("");
  const [couponExpiry, setCouponExpiry] = useState("");
  const [couponStatus, setCouponStatus] = useState(true);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [showCouponForm, setShowCouponForm] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [serverTime, setServerTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setServerTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Admin Credentials Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Admin Reset User Password Modal State
  const [resetPwdUser, setResetPwdUser] = useState(null);
  const [newUserPassword, setNewUserPassword] = useState("");
  const [confirmUserPassword, setConfirmUserPassword] = useState("");
  const [showResetPwd, setShowResetPwd] = useState(false);
  const [isResettingPwd, setIsResettingPwd] = useState(false);

  const openResetPwdModal = (user) => {
    setResetPwdUser(user);
    setNewUserPassword("");
    setConfirmUserPassword("");
    setShowResetPwd(false);
  };

  const closeResetPwdModal = () => {
    if (isResettingPwd) return;
    setResetPwdUser(null);
    setNewUserPassword("");
    setConfirmUserPassword("");
    setShowResetPwd(false);
  };

  const handleGenerateTempPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
    const symbols = "@#$!";
    let generated = "";
    for (let i = 0; i < 10; i++) {
      generated += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    generated += symbols.charAt(Math.floor(Math.random() * symbols.length));
    generated += Math.floor(Math.random() * 9);
    setNewUserPassword(generated);
    setConfirmUserPassword(generated);
    setShowResetPwd(true);
    toast.info("Strong password generated! Copy and share it securely with the user.");
  };

  const handleCopyTempPassword = async () => {
    if (!newUserPassword) return;
    try {
      await navigator.clipboard.writeText(newUserPassword);
      toast.success("Password copied to clipboard!");
    } catch {
      toast.error("Could not copy automatically. Please select and copy it manually.");
    }
  };

  const handleAdminResetPassword = async (e) => {
    e.preventDefault();
    if (!resetPwdUser) return;
    if (newUserPassword.length < 8) {
      toast.error("Password must be at least 8 characters long!");
      return;
    }
    if (newUserPassword !== confirmUserPassword) {
      toast.error("Passwords do not match!");
      return;
    }
    setIsResettingPwd(true);
    try {
      const response = await fetch(`${backendUrl}/api/user/admin-reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token: adminToken,
        },
        body: JSON.stringify({
          userId: resetPwdUser._id,
          newPassword: newUserPassword,
        }),
      });
      const data = await response.json();
      if (data.success) {
        toast.success(data.message || "User password updated successfully!");
        setResetPwdUser(null);
        setNewUserPassword("");
        setConfirmUserPassword("");
        setShowResetPwd(false);
      } else {
        toast.error(data.message || "Failed to update password");
      }
    } catch (error) {
      console.error("Admin Reset Password Error:", error);
      toast.error("Network error while updating password");
    } finally {
      setIsResettingPwd(false);
    }
  };

  // Add Product Form State
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("Running");
  const [gender, setGender] = useState("Men");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [stock, setStock] = useState("20");
  const [sizes, setSizes] = useState([]);
  const [imageUrl1, setImageUrl1] = useState("");
  const [imageUrl2, setImageUrl2] = useState("");
  const [imageUrl3, setImageUrl3] = useState("");
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [bestSeller, setBestSeller] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // List & Orders State
  const [productList, setProductList] = useState([]);
  const [orderList, setOrderList] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [subscribersList, setSubscribersList] = useState([]);
  const [reviewsList, setReviewsList] = useState([]);

  // Scroll to top when tab or sub-view changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab, showAddForm, showCategoryForm, showBrandForm, selectedOrder]);

  const activeOrders = orderList.filter((order) => order.status !== "Cancelled");
  const totalRevenue = activeOrders.reduce((acc, order) => acc + order.amount, 0);
  const totalOrders = orderList.length;
  const totalProducts = productList.length;
  const averageOrderValue = activeOrders.length > 0 ? Math.round(totalRevenue / activeOrders.length) : 0;

  // Login handler
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${backendUrl}/api/user/admin`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (data.success) {
        setAdminToken(data.token);
        sessionStorage.setItem("adminToken", data.token);
        localStorage.removeItem("adminToken");
        toast.success("Admin Logged In Successfully!");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Admin Login Error:", error);
      toast.error("Login failed");
    }
  };

  // Logout handler
  const handleLogout = () => {
    setAdminToken("");
    sessionStorage.removeItem("adminToken");
    localStorage.removeItem("adminToken");
    toast.info("Admin Logged Out");
  };

  // Save/Add/Update Product handler
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const imagesArray = [imageUrl1, imageUrl2, imageUrl3].filter((url) => url !== "");

      if (imagesArray.length === 0) {
        toast.warning("Please add at least one image URL or path (e.g. /shoes/shoe1-1.jpeg)");
        return;
      }

      if (sizes.length === 0) {
        toast.warning("Please select at least one size");
        return;
      }

      const productData = {
        name,
        brand,
        category,
        gender,
        price: Number(price),
        stock: Number(stock),
        description,
        sizes: sizes.map(Number),
        images: imagesArray,
        isNew: isNewProduct,
        bestSeller,
      };

      let url = `${backendUrl}/api/products/add`;
      if (editingProduct) {
        url = `${backendUrl}/api/products/update`;
        productData.id = editingProduct.id;
      }

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token: adminToken,
        },
        body: JSON.stringify(productData),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(data.message);
        // Reset form
        setName("");
        setBrand("");
        setPrice("");
        setDescription("");
        setStock("20");
        setImageUrl1("");
        setImageUrl2("");
        setImageUrl3("");
        setSizes([]);
        setIsNewProduct(false);
        setBestSeller(false);
        setEditingProduct(null);
        fetchProducts();
        setActiveTab("catalog");
        setShowAddForm(false);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Save Product Error:", error);
      toast.error("Failed to save product");
    }
  };

  const handleStartEdit = (product) => {
    setEditingProduct(product);
    setName(product.name || "");
    setBrand(product.brand || "");
    setCategory(product.category || "Running");
    setGender(product.gender || "Men");
    setPrice(product.price || "");
    setDescription(product.description || "");
    setStock(product.stock || "20");
    setSizes(product.sizes || []);
    setImageUrl1(product.images && product.images[0] ? product.images[0] : "");
    setImageUrl2(product.images && product.images[1] ? product.images[1] : "");
    setImageUrl3(product.images && product.images[2] ? product.images[2] : "");
    setIsNewProduct(!!product.isNew);
    setBestSeller(!!product.bestSeller);
    setActiveTab("catalog");
    setShowAddForm(true);
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setName("");
    setBrand("");
    setCategory("Running");
    setGender("Men");
    setPrice("");
    setDescription("");
    setStock("20");
    setSizes([]);
    setImageUrl1("");
    setImageUrl2("");
    setImageUrl3("");
    setIsNewProduct(false);
    setBestSeller(false);
    setActiveTab("catalog");
    setShowAddForm(false);
  };

  // Fetch products
  const fetchProducts = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/products`);
      const data = await response.json();
      if (data.success) {
        setProductList(data.products);
      }
    } catch (error) {
      console.error("Fetch Products Error:", error);
    }
  };

  // Remove product
  const handleRemoveProduct = async (id) => {
    if (window.confirm("Are you sure you want to remove this product?")) {
      try {
        const response = await fetch(`${backendUrl}/api/products/remove`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            token: adminToken,
          },
          body: JSON.stringify({ id }),
        });
        const data = await response.json();
        if (data.success) {
          toast.success(data.message);
          fetchProducts();
        } else {
          toast.error(data.message);
        }
      } catch (error) {
        console.error("Remove Product Error:", error);
        toast.error("Failed to remove product");
      }
    }
  };

  // Fetch orders
  const fetchOrders = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/order/list`, {
        method: "GET",
        headers: {
          token: adminToken,
        },
      });
      const data = await response.json();
      if (data.success) {
        setOrderList(data.orders);
      }
    } catch (error) {
      console.error("Fetch Orders Error:", error);
    }
  };

  // Fetch newsletter subscribers
  const fetchSubscribers = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/subscriber/list`, {
        method: "GET",
        headers: {
          token: adminToken,
        },
      });
      const data = await response.json();
      if (data.success) {
        setSubscribersList(data.subscribers);
      }
    } catch (error) {
      console.error("Fetch Subscribers Error:", error);
    }
  };

  // Remove subscriber
  const handleRemoveSubscriber = async (subscriberId) => {
    if (window.confirm("Are you sure you want to remove this subscriber?")) {
      try {
        const response = await fetch(`${backendUrl}/api/subscriber/remove`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            token: adminToken,
          },
          body: JSON.stringify({ subscriberId }),
        });
        const data = await response.json();
        if (data.success) {
          toast.success(data.message);
          fetchSubscribers();
        } else {
          toast.error(data.message);
        }
      } catch (error) {
        console.error("Remove Subscriber Error:", error);
        toast.error("Failed to remove subscriber");
      }
    }
  };

  // Fetch all product reviews
  const fetchReviews = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/review/list`, {
        method: "GET",
        headers: {
          token: adminToken,
        },
      });
      const data = await response.json();
      if (data.success) {
        setReviewsList(data.reviews);
      }
    } catch (error) {
      console.error("Fetch Reviews Error:", error);
    }
  };

  // Update review status (Approve/Reject)
  const handleUpdateReviewStatus = async (reviewId, newStatus) => {
    try {
      const response = await fetch(`${backendUrl}/api/review/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token: adminToken,
        },
        body: JSON.stringify({ reviewId, status: newStatus }),
      });
      const data = await response.json();
      if (data.success) {
        toast.success(data.message);
        fetchReviews();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Update Review Status Error:", error);
      toast.error("Failed to update review status");
    }
  };

  // Delete review
  const handleDeleteReview = async (reviewId) => {
    if (window.confirm("Are you sure you want to delete this review?")) {
      try {
        const response = await fetch(`${backendUrl}/api/review/delete`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            token: adminToken,
          },
          body: JSON.stringify({ reviewId }),
        });
        const data = await response.json();
        if (data.success) {
          toast.success(data.message);
          fetchReviews();
        } else {
          toast.error(data.message);
        }
      } catch (error) {
        console.error("Delete Review Error:", error);
        toast.error("Failed to delete review");
      }
    }
  };

  // Update order status / payment details
  const handleStatusChange = async (orderId, newStatus, paymentStatus) => {
    try {
      const payload = { orderId };
      if (newStatus !== undefined) payload.status = newStatus;
      if (paymentStatus !== undefined) payload.payment = paymentStatus;

      const response = await fetch(`${backendUrl}/api/order/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token: adminToken,
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (data.success) {
        toast.success("Order updated successfully!");
        fetchOrders();
        setSelectedOrder(null);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Update Status Error:", error);
      toast.error("Failed to update order");
    }
  };

  // Delete user account
  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user account? This action cannot be undone.")) {
      return;
    }
    try {
      const response = await fetch(`${backendUrl}/api/user/delete`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token: adminToken,
        },
        body: JSON.stringify({ userId }),
      });
      const data = await response.json();
      if (data.success) {
        toast.success(data.message);
        fetchUsers();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Delete User Error:", error);
      toast.error("Failed to delete user account");
    }
  };

  // Handle size selections
  const toggleSize = (size) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const getGraphPoints = () => {
    if (orderList.length === 0) return null;
    const sortedOrders = [...orderList].reverse(); // oldest to newest
    const lastOrders = sortedOrders.slice(-8);
    
    const width = 500;
    const height = 200;
    const paddingX = 45;
    const paddingY = 30;
    
    const amounts = lastOrders.map(o => o.amount);
    const maxAmount = Math.max(...amounts, 100);
    const minAmount = Math.min(...amounts, 0);
    const range = maxAmount - minAmount || 1;

    const points = lastOrders.map((order, index) => {
      const x = paddingX + (index / (lastOrders.length - 1 || 1)) * (width - 2 * paddingX);
      const y = height - paddingY - ((order.amount - minAmount) / range) * (height - 2 * paddingY);
      return { 
        x, 
        y, 
        amount: order.amount, 
        id: order._id,
        date: new Date(order.date).toLocaleDateString(),
        customer: `${order.address.firstName} ${order.address.lastName}`
      };
    });

    const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    const areaPath = points.length > 0 
      ? `${linePath} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`
      : "";

    return { points, linePath, areaPath, width, height, paddingX, paddingY, minAmount, maxAmount };
  };

  const getMonthlyRevenue = () => {
    const months = [];
    const today = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      months.push({
        label: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
        monthNum: d.getMonth(),
        yearNum: d.getFullYear(),
        revenue: 0
      });
    }

    orderList.forEach(order => {
      const orderDate = new Date(order.date);
      const orderMonth = orderDate.getMonth();
      const orderYear = orderDate.getFullYear();
      
      months.forEach(m => {
        if (m.monthNum === orderMonth && m.yearNum === orderYear) {
          m.revenue += order.amount;
        }
      });
    });

    const maxRevenue = Math.max(...months.map(m => m.revenue), 1000);
    return { months, maxRevenue };
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/user/list`, {
        headers: {
          token: adminToken,
        },
      });
      const data = await response.json();
      if (data.success) {
        setUsersList(data.users);
      }
    } catch (error) {
      console.error("Fetch Users Error:", error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/category/list`);
      const data = await response.json();
      if (data.success) {
        setCategoriesList(data.categories);
      }
    } catch (error) {
      console.error("Fetch Categories Error:", error);
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      const categoryData = {
        name: categoryName,
        description: categoryDesc,
        isActive: categoryIsActive,
      };

      let url = `${backendUrl}/api/category/add`;
      if (editingCategory) {
        url = `${backendUrl}/api/category/update`;
        categoryData.id = editingCategory._id;
      }

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token: adminToken,
        },
        body: JSON.stringify(categoryData),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(data.message);
        setCategoryName("");
        setCategoryDesc("");
        setCategoryIsActive(true);
        setEditingCategory(null);
        setShowCategoryForm(false);
        fetchCategories();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Save Category Error:", error);
      toast.error("Failed to save category");
    }
  };

  const handleStartEditCategory = (cat) => {
    setEditingCategory(cat);
    setCategoryName(cat.name);
    setCategoryDesc(cat.description || "");
    setCategoryIsActive(cat.isActive !== undefined ? cat.isActive : true);
    setShowCategoryForm(true);
  };

  const handleCancelEditCategory = () => {
    setEditingCategory(null);
    setCategoryName("");
    setCategoryDesc("");
    setCategoryIsActive(true);
    setShowCategoryForm(false);
  };

  const handleRemoveCategory = async (id) => {
    if (window.confirm("Are you sure you want to remove this category?")) {
      try {
        const response = await fetch(`${backendUrl}/api/category/remove`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            token: adminToken,
          },
          body: JSON.stringify({ id }),
        });
        const data = await response.json();
        if (data.success) {
          toast.success(data.message);
          fetchCategories();
        } else {
          toast.error(data.message);
        }
      } catch (error) {
        console.error("Remove Category Error:", error);
        toast.error("Failed to remove category");
      }
    }
  };

  // Brands CRUD helper handlers
  const fetchBrands = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/brand/list`);
      const data = await response.json();
      if (data.success) {
        setBrandsList(data.brands);
      }
    } catch (error) {
      console.error("Fetch Brands Error:", error);
    }
  };

  const handleSaveBrand = async (e) => {
    e.preventDefault();
    try {
      const brandData = {
        name: brandName,
        description: brandDesc,
        isActive: brandIsActive,
      };

      let url = `${backendUrl}/api/brand/add`;
      if (editingBrand) {
        url = `${backendUrl}/api/brand/update`;
        brandData.id = editingBrand._id;
      }

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token: adminToken,
        },
        body: JSON.stringify(brandData),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(data.message);
        setBrandName("");
        setBrandDesc("");
        setBrandIsActive(true);
        setEditingBrand(null);
        setShowBrandForm(false);
        fetchBrands();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Save Brand Error:", error);
      toast.error("Failed to save brand");
    }
  };

  const handleStartEditBrand = (brand) => {
    setEditingBrand(brand);
    setBrandName(brand.name);
    setBrandDesc(brand.description || "");
    setBrandIsActive(brand.isActive !== undefined ? brand.isActive : true);
    setShowBrandForm(true);
  };

  const handleCancelEditBrand = () => {
    setEditingBrand(null);
    setBrandName("");
    setBrandDesc("");
    setBrandIsActive(true);
    setShowBrandForm(false);
  };

  const handleRemoveBrand = async (id) => {
    if (window.confirm("Are you sure you want to remove this brand?")) {
      try {
        const response = await fetch(`${backendUrl}/api/brand/remove`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            token: adminToken,
          },
          body: JSON.stringify({ id }),
        });
        const data = await response.json();
        if (data.success) {
          toast.success(data.message);
          fetchBrands();
        } else {
          toast.error(data.message);
        }
      } catch (error) {
        console.error("Remove Brand Error:", error);
        toast.error("Failed to remove brand");
      }
    }
  };

  // Coupon CRUD Handlers
  const fetchCoupons = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/coupon/list`, {
        headers: { token: adminToken },
      });
      const data = await response.json();
      if (data.success) {
        setCouponsList(data.coupons);
      }
    } catch (err) {
      console.error("Fetch Coupons Error:", err);
    }
  };

  const handleEditCoupon = (coupon) => {
    setEditingCoupon(coupon);
    setCouponCode(coupon.code);
    setCouponDesc(coupon.description || "");
    setCouponType(coupon.discountType || "percentage");
    setCouponValue(coupon.discountValue || "");
    setCouponMinSpend(coupon.minSpend !== undefined ? coupon.minSpend : "0");
    setCouponMaxDiscount(coupon.maxDiscount !== null && coupon.maxDiscount !== undefined ? coupon.maxDiscount : "");
    setCouponUsageLimit(coupon.usageLimit !== null && coupon.usageLimit !== undefined ? coupon.usageLimit : "");
    setCouponExpiry(coupon.expiryDate ? coupon.expiryDate.split("T")[0] : "");
    setCouponStatus(coupon.status !== undefined ? coupon.status : true);
    setShowCouponForm(true);
  };

  const handleCancelEditCoupon = () => {
    setEditingCoupon(null);
    setCouponCode("");
    setCouponDesc("");
    setCouponType("percentage");
    setCouponValue("");
    setCouponMinSpend("0");
    setCouponMaxDiscount("");
    setCouponUsageLimit("");
    setCouponExpiry("");
    setCouponStatus(true);
    setShowCouponForm(false);
  };

  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        code: couponCode.trim().toUpperCase(),
        description: couponDesc.trim(),
        discountType: couponType,
        discountValue: Number(couponValue),
        minSpend: Number(couponMinSpend) || 0,
        maxDiscount: couponMaxDiscount ? Number(couponMaxDiscount) : null,
        usageLimit: couponUsageLimit ? Number(couponUsageLimit) : null,
        expiryDate: couponExpiry || null,
        status: couponStatus,
      };

      let url = `${backendUrl}/api/coupon/add`;
      if (editingCoupon) {
        url = `${backendUrl}/api/coupon/update`;
        payload.id = editingCoupon._id;
      }

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token: adminToken,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(data.message);
        handleCancelEditCoupon();
        fetchCoupons();
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      console.error("Save Coupon Error:", err);
      toast.error("Failed to save coupon");
    }
  };

  const handleDeleteCoupon = async (id) => {
    if (window.confirm("Are you sure you want to delete this coupon?")) {
      try {
        const response = await fetch(`${backendUrl}/api/coupon/delete`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            token: adminToken,
          },
          body: JSON.stringify({ id }),
        });
        const data = await response.json();
        if (data.success) {
          toast.success(data.message);
          fetchCoupons();
        } else {
          toast.error(data.message);
        }
      } catch (err) {
        toast.error("Failed to delete coupon");
      }
    }
  };

  const handleToggleCoupon = async (id) => {
    try {
      const response = await fetch(`${backendUrl}/api/coupon/toggle`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token: adminToken,
        },
        body: JSON.stringify({ id }),
      });
      const data = await response.json();
      if (data.success) {
        toast.success(data.message);
        fetchCoupons();
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error("Failed to toggle coupon");
    }
  };

  useEffect(() => {
    if (adminToken) {
      fetchProducts();
      fetchOrders();
      fetchUsers();
      fetchCategories();
      fetchBrands();
      fetchSubscribers();
      fetchReviews();
      fetchCoupons();

      // Auto-poll new orders every 10 seconds in the background
      const interval = setInterval(() => {
        fetchOrders();
      }, 10000);

      return () => clearInterval(interval);
    }
  }, [adminToken]);

  // LOGIN SCREEN
  if (!adminToken) {
    return (
      <div className={styles.loginContainer}>
        <form
          onSubmit={handleLogin}
          className={styles.loginForm}
        >
          {/* Sleek top ambient glow line */}
          <div className={styles.loginTopGlow}></div>

          <div className={styles.loginHeader}>
            <h2 className={styles.loginTitle}>
              STRIDEX ADMIN
            </h2>
            <p className={styles.loginSubtitle}>
              Please enter your dashboard admin credentials
            </p>
          </div>

          <div className={styles.formFields}>
            <div className={styles.fieldWrapper}>
              <label className={styles.label}>Admin Email</label>
              <div className={styles.inputRelative}>
                <span className={styles.inputIcon}>
                  <i className="fa-regular fa-envelope"></i>
                </span>
                <input
                  required
                  type="email"
                  placeholder="admin@stridex.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={styles.input}
                />
              </div>
            </div>
            <div className={styles.fieldWrapper}>
              <label className={styles.label}>Password</label>
              <div className={styles.inputRelative}>
                <span className={styles.inputIcon}>
                  <i className="fa-solid fa-lock"></i>
                </span>
                <input
                  required
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={styles.input}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
          >
            LOGIN TO DASHBOARD
          </button>

          <div className={styles.loginFooter}>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className={styles.backBtn}
            >
              <i className="fa-solid fa-arrow-left"></i> Back to Customer Login
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className={styles.dashboardContainer}>
      {/* Sidebar */}
      <div className={styles.sidebar}>
        <div
          className={styles.sidebarLogo}
          onClick={() => setActiveTab("dashboard")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setActiveTab("dashboard");
          }}
          title="Go to Command Center"
        >
          <img
            src={assets.bagRemoveLogo}
            alt="StrideX Logo"
            className={styles.sidebarLogoImg}
          />
          <span className={styles.logoAdminText}>Admin</span>
        </div>
        
        <div className={styles.sidebarButtons}>
          <span className={styles.navSectionLabel}>Overview</span>
          <button
            onClick={() => setActiveTab("dashboard")}
            className={
              activeTab === "dashboard"
                ? `${styles.tabBtn} ${styles.activeTabBtn}`
                : `${styles.tabBtn} ${styles.inactiveTabBtn}`
            }
          >
            <i className="fa-solid fa-chart-line"></i> Dashboard Overview
          </button>

          <span className={styles.navSectionLabel}>Catalog</span>
          <button
            onClick={() => {
              setActiveTab("catalog");
              setShowAddForm(false);
              fetchProducts();
              fetchBrands(); // ensure we have brands list for adding product dropdown
            }}
            className={
              activeTab === "catalog"
                ? `${styles.tabBtn} ${styles.activeTabBtn}`
                : `${styles.tabBtn} ${styles.inactiveTabBtn}`
            }
          >
            <i className="fa-solid fa-box"></i> Product Catalog
          </button>
 
          <button
            onClick={() => {
              setActiveTab("categories");
              setShowCategoryForm(false);
              setEditingCategory(null);
              fetchCategories();
            }}
            className={
              activeTab === "categories"
                ? `${styles.tabBtn} ${styles.activeTabBtn}`
                : `${styles.tabBtn} ${styles.inactiveTabBtn}`
            }
          >
            <i className="fa-solid fa-tags"></i> Categories CRUD
          </button>
 
          <button
            onClick={() => {
              setActiveTab("brands");
              setShowBrandForm(false);
              setEditingBrand(null);
              fetchBrands();
            }}
            className={
              activeTab === "brands"
                ? `${styles.tabBtn} ${styles.activeTabBtn}`
                : `${styles.tabBtn} ${styles.inactiveTabBtn}`
            }
          >
            <i className="fa-solid fa-copyright"></i> Brands CRUD
          </button>

          <button
            onClick={() => {
              setActiveTab("coupons");
              setShowCouponForm(false);
              setEditingCoupon(null);
              fetchCoupons();
            }}
            className={
              activeTab === "coupons"
                ? `${styles.tabBtn} ${styles.activeTabBtn}`
                : `${styles.tabBtn} ${styles.inactiveTabBtn}`
            }
          >
            <i className="fa-solid fa-ticket"></i> Coupons CRUD
          </button>

          <span className={styles.navSectionLabel}>Sales & CRM</span>
          <button
            onClick={() => setActiveTab("orders")}
            className={
              activeTab === "orders"
                ? `${styles.tabBtn} ${styles.activeTabBtn}`
                : `${styles.tabBtn} ${styles.inactiveTabBtn}`
            }
          >
            <i className="fa-solid fa-truck-fast"></i> Order Management
          </button>

          <button
            onClick={() => setActiveTab("users")}
            className={
              activeTab === "users"
                ? `${styles.tabBtn} ${styles.activeTabBtn}`
                : `${styles.tabBtn} ${styles.inactiveTabBtn}`
            }
          >
            <i className="fa-solid fa-users"></i> User Accounts
          </button>

          <button
            onClick={() => {
              setActiveTab("reviews");
              fetchReviews();
            }}
            className={
              activeTab === "reviews"
                ? `${styles.tabBtn} ${styles.activeTabBtn}`
                : `${styles.tabBtn} ${styles.inactiveTabBtn}`
            }
          >
            <i className="fa-solid fa-comments"></i> Reviews Manager
          </button>

          <button
            onClick={() => {
              setActiveTab("subscribers");
              fetchSubscribers();
            }}
            className={
              activeTab === "subscribers"
                ? `${styles.tabBtn} ${styles.activeTabBtn}`
                : `${styles.tabBtn} ${styles.inactiveTabBtn}`
            }
          >
            <i className="fa-solid fa-envelope-open-text"></i> Subscribers List
          </button>

          <button
            onClick={() => {
              setActiveTab("reports");
              fetchOrders();
              fetchProducts();
            }}
            className={
              activeTab === "reports"
                ? `${styles.tabBtn} ${styles.activeTabBtn}`
                : `${styles.tabBtn} ${styles.inactiveTabBtn}`
            }
          >
            <i className="fa-solid fa-file-invoice-dollar"></i> Sales Reports
          </button>
        </div>

        <div className={styles.sidebarFooter}>
          <div className={styles.adminProfileMini}>
            <div className={styles.adminAvatar}>A</div>
            <div className={styles.adminMeta}>
              <span className={styles.adminName}>Administrator</span>
              <span className={styles.adminRoleText}>Super Admin</span>
            </div>
          </div>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            <span><i className="fa-solid fa-right-from-bracket" style={{ marginRight: "8px" }}></i>Log Out</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className={styles.mainWorkspace}>
        {/* Top Header */}
        <div className={styles.workspaceHeader}>
          <div className={styles.headerLeft}>
            <h1 className={styles.workspaceMainTitle}>
              {activeTab === "dashboard" && "Command Center"}
              {activeTab === "catalog" && "Product Catalog"}
              {activeTab === "categories" && "Categories"}
              {activeTab === "brands" && "Brands"}
              {activeTab === "coupons" && "Coupons & Offers"}
              {activeTab === "orders" && "Order Management"}
              {activeTab === "users" && "User Accounts"}
              {activeTab === "reviews" && "Reviews Manager"}
              {activeTab === "subscribers" && "Subscribers List"}
              {activeTab === "reports" && "Sales Reports"}
            </h1>
            <p className={styles.workspaceSubtitle}>
              {activeTab === "dashboard" && "Real-time revenue, orders, inventory, and customer insights."}
              {activeTab === "catalog" && "Manage items in stock, insert new designs, and edit details."}
              {activeTab === "categories" && "Manage footwear classifications, insert new collections, edit details, or remove categories."}
              {activeTab === "brands" && "Manage footwear brands, insert new collections, edit details, or remove brands."}
              {activeTab === "coupons" && "Manage discount promo codes, minimum cart spends, discount values, and validity."}
              {activeTab === "orders" && "Track customer purchases, packing status, and update shipment stages."}
              {activeTab === "users" && "Registered user accounts database and administration permissions."}
              {activeTab === "reviews" && "Moderate customer product ratings, feedback, and testimonials."}
              {activeTab === "subscribers" && "Newsletter audience list and campaign-ready email contacts."}
              {activeTab === "reports" && "Revenue breakdown, AOV metrics, and completed transaction ledger."}
            </p>
          </div>
          <div className={styles.headerRight}>
            <button
              type="button"
              onClick={() => window.open("/", "_blank")}
              title="Open Customer Store in New Tab"
              className={styles.viewStoreBtn}
            >
              <i className="fa-solid fa-arrow-up-right-from-square"></i> Open Storefront
            </button>
            <span className={styles.serverTimeLabel}>
              <span className={styles.liveDot}></span>
              <span className={styles.liveText}>LIVE</span>
              <strong className={styles.serverTimeValue}>
                {serverTime.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
              </strong>
            </span>
          </div>
        </div>

        {/* Panel wrapper */}
        <div className={activeTab === "dashboard" ? styles.panelTransparent : styles.panel}>
          {/* DASHBOARD OVERVIEW */}
          {activeTab === "dashboard" && (
            <div className={styles.dashboardTab}>
              
              {/* Hero KPI Bento Grid */}
              <div className={styles.statsGrid}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setActiveTab("reports");
                    fetchOrders();
                    fetchProducts();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveTab("reports");
                      fetchOrders();
                      fetchProducts();
                    }
                  }}
                  title="Open Sales Reports"
                  className={`${styles.statCard} ${styles.revenueCard} ${styles.clickableCard}`}
                >
                  <div className={styles.revenueGlow}></div>
                  <div className={styles.statTopRow}>
                    <span className={styles.statLabel}>TOTAL REVENUE</span>
                    <div className={`${styles.statIconBox} ${styles.iconOrange}`}>
                      <i className="fa-solid fa-indian-rupee-sign"></i>
                    </div>
                  </div>
                  <div className={styles.revenueHeroBody}>
                    <h3 className={styles.statValueHero}>₹{totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h3>
                    <div className={styles.revenueMetaRow}>
                      <span className={styles.revenuePill}>
                        <i className="fa-solid fa-arrow-trend-up"></i> Active Store
                      </span>
                      <span className={styles.revenueHint}>Paid &amp; Delivered Revenue</span>
                    </div>
                  </div>
                  <div className={styles.revenueBottomStrip}>
                    <div
                      className={styles.clickableMini}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTab("reports");
                        fetchOrders();
                        fetchProducts();
                      }}
                    >
                      <span className={styles.miniLabel}>PAID</span>
                      <strong className={styles.miniVal}>{orderList.filter(o => o.payment === true).length}</strong>
                    </div>
                    <div className={styles.miniDivider}></div>
                    <div
                      className={styles.clickableMini}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTab("orders");
                        setSelectedOrder(null);
                        fetchOrders();
                      }}
                    >
                      <span className={styles.miniLabel}>DELIVERED</span>
                      <strong className={styles.miniVal}>{orderList.filter(o => o.status === "Delivered").length}</strong>
                    </div>
                    <div className={styles.miniDivider}></div>
                    <div
                      className={styles.clickableMini}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTab("orders");
                        setSelectedOrder(null);
                        fetchOrders();
                      }}
                    >
                      <span className={styles.miniLabel}>PENDING</span>
                      <strong className={styles.miniVal}>{orderList.filter(o => o.status !== "Delivered" && o.status !== "Cancelled").length}</strong>
                    </div>
                  </div>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setActiveTab("catalog");
                    setShowAddForm(false);
                    fetchProducts();
                    fetchBrands();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveTab("catalog");
                      setShowAddForm(false);
                      fetchProducts();
                      fetchBrands();
                    }
                  }}
                  title="Open Product Catalog"
                  className={`${styles.statCard} ${styles.clickableCard}`}
                >
                  <div className={styles.statTopRow}>
                    <span className={styles.statLabel}>TOTAL PRODUCTS</span>
                    <div className={`${styles.statIconBox} ${styles.iconBlue}`}>
                      <i className="fa-solid fa-shoe-prints"></i>
                    </div>
                  </div>
                  <h3 className={styles.statValue}>{totalProducts}</h3>
                  <div className={styles.statFooterRow}>
                    <span className={styles.statSubtext}>Active catalog SKUs</span>
                    <span className={styles.cardArrowHint}><i className="fa-solid fa-arrow-up-right-from-square"></i></span>
                  </div>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setActiveTab("users");
                    fetchUsers();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveTab("users");
                      fetchUsers();
                    }
                  }}
                  title="Open User Accounts"
                  className={`${styles.statCard} ${styles.clickableCard}`}
                >
                  <div className={styles.statTopRow}>
                    <span className={styles.statLabel}>TOTAL USERS</span>
                    <div className={`${styles.statIconBox} ${styles.iconViolet}`}>
                      <i className="fa-solid fa-users"></i>
                    </div>
                  </div>
                  <h3 className={styles.statValue}>{usersList.length}</h3>
                  <div className={styles.statFooterRow}>
                    <span className={styles.statSubtext}>Registered customers</span>
                    <span className={styles.cardArrowHint}><i className="fa-solid fa-arrow-up-right-from-square"></i></span>
                  </div>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setActiveTab("orders");
                    setSelectedOrder(null);
                    fetchOrders();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveTab("orders");
                      setSelectedOrder(null);
                      fetchOrders();
                    }
                  }}
                  title="Open Order Management"
                  className={`${styles.statCard} ${styles.clickableCard}`}
                >
                  <div className={styles.statTopRow}>
                    <span className={styles.statLabel}>TOTAL ORDERS</span>
                    <div className={`${styles.statIconBox} ${styles.iconAmber}`}>
                      <i className="fa-solid fa-bag-shopping"></i>
                    </div>
                  </div>
                  <h3 className={styles.statValue}>{totalOrders}</h3>
                  <div className={styles.statFooterRow}>
                    <span className={styles.statSubtext}>All-time purchases</span>
                    <span className={styles.cardArrowHint}><i className="fa-solid fa-arrow-up-right-from-square"></i></span>
                  </div>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setActiveTab("reports");
                    fetchOrders();
                    fetchProducts();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveTab("reports");
                      fetchOrders();
                      fetchProducts();
                    }
                  }}
                  title="Open Sales Reports"
                  className={`${styles.statCard} ${styles.clickableCard}`}
                >
                  <div className={styles.statTopRow}>
                    <span className={styles.statLabel}>AVG ORDER VALUE</span>
                    <div className={`${styles.statIconBox} ${styles.iconEmerald}`}>
                      <i className="fa-solid fa-chart-line"></i>
                    </div>
                  </div>
                  <h3 className={styles.statValue}>₹{averageOrderValue.toLocaleString('en-IN')}</h3>
                  <div className={styles.statFooterRow}>
                    <span className={styles.statSubtext}>Per order average</span>
                    <span className={styles.cardArrowHint}><i className="fa-solid fa-arrow-up-right-from-square"></i></span>
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div className={styles.chartsGrid}>
                {/* Monthly Sales Analytics bar chart */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setActiveTab("reports");
                    fetchOrders();
                    fetchProducts();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveTab("reports");
                      fetchOrders();
                      fetchProducts();
                    }
                  }}
                  title="Open Sales Reports"
                  className={`${styles.chartCard} ${styles.clickableCard}`}
                >
                  <div className={styles.cardHeaderRow}>
                    <div className={styles.cardHeaderLeft}>
                      <div className={`${styles.miniIconBadge} ${styles.iconOrange}`}>
                        <i className="fa-solid fa-chart-column"></i>
                      </div>
                      <h3 className={styles.chartTitle}>Monthly Sales Analytics</h3>
                    </div>
                    <span className={styles.cardPill}>6M Window</span>
                  </div>
                  {orderList.length === 0 ? (
                    <div className={styles.emptyChart}>No sales data available</div>
                  ) : (
                    (() => {
                      const { months, maxRevenue } = getMonthlyRevenue();
                      return (
                        <div className={styles.barChartContainer}>
                          <div className={styles.barChartAxes}>
                            <span className={styles.axisLabel}>₹{(maxRevenue / 1000).toFixed(0)}K</span>
                            <span className={styles.axisLabel}>₹{(maxRevenue / 2000).toFixed(0)}K</span>
                            <span className={styles.axisLabel}>₹0</span>
                          </div>
                          <div className={styles.barsWrapper}>
                            {months.map((m, idx) => {
                              const pct = (m.revenue / maxRevenue) * 100;
                              return (
                                <div key={idx} className={styles.barColumn}>
                                  <div className={styles.barContainer}>
                                    <div 
                                      className={styles.barFill} 
                                      style={{ height: `${pct}%` }}
                                      title={`${m.label}: ₹${m.revenue.toLocaleString('en-IN')}`}
                                    />
                                  </div>
                                  <span className={styles.barLabel}>{m.label}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()
                  )}
                </div>

                {/* Sales Graph Card */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setActiveTab("reports");
                    fetchOrders();
                    fetchProducts();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveTab("reports");
                      fetchOrders();
                      fetchProducts();
                    }
                  }}
                  title="Open Sales Reports"
                  className={`${styles.chartCard} ${styles.clickableCard}`}
                >
                  <div className={styles.cardHeaderRow}>
                    <div className={styles.cardHeaderLeft}>
                      <div className={`${styles.miniIconBadge} ${styles.iconOrange}`}>
                        <i className="fa-solid fa-wave-square"></i>
                      </div>
                      <h3 className={styles.chartTitle}>Sales Trend</h3>
                    </div>
                    <span className={styles.cardPill}>Last 8 Orders</span>
                  </div>
                  {orderList.length === 0 ? (
                    <div className={styles.emptyChart}>No orders to plot</div>
                  ) : (
                    (() => {
                      const gp = getGraphPoints();
                      if (!gp) return null;
                      return (
                        <div className={styles.svgWrapper}>
                          <svg viewBox={`0 0 ${gp.width} ${gp.height}`} className={styles.salesSvg}>
                            <defs>
                              <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#ff6b1a" stopOpacity="0.45" />
                                <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
                              </linearGradient>
                              <linearGradient id="salesLineGrad" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="#f97316" />
                                <stop offset="50%" stopColor="#fb923c" />
                                <stop offset="100%" stopColor="#ea580c" />
                              </linearGradient>
                              <filter id="lineGlow" x="-20%" y="-20%" width="140%" height="140%">
                                <feGaussianBlur stdDeviation="3" result="blur" />
                                <feMerge>
                                  <feMergeNode in="blur" />
                                  <feMergeNode in="SourceGraphic" />
                                </feMerge>
                              </filter>
                            </defs>
                            
                            {/* Dashed Gridlines */}
                            <line x1={gp.paddingX} y1={gp.paddingY} x2={gp.width - gp.paddingX} y2={gp.paddingY} stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                            <line x1={gp.paddingX} y1={(gp.height) / 2} x2={gp.width - gp.paddingX} y2={(gp.height) / 2} stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                            <line x1={gp.paddingX} y1={gp.height - gp.paddingY} x2={gp.width - gp.paddingX} y2={gp.height - gp.paddingY} stroke="rgba(255,255,255,0.1)" />
                            
                            {/* Area Fill */}
                            <path d={gp.areaPath} fill="url(#salesGrad)" />
                            
                            {/* Glowing Line path */}
                            <path d={gp.linePath} fill="none" stroke="url(#salesLineGrad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" filter="url(#lineGlow)" />
                            
                            {/* Data points */}
                            {gp.points.map((p, idx) => (
                              <g key={idx}>
                                <circle
                                  cx={p.x}
                                  cy={p.y}
                                  r="9"
                                  fill="rgba(234, 88, 12, 0.16)"
                                  style={{ pointerEvents: "none" }}
                                />
                                <circle 
                                  cx={p.x} 
                                  cy={p.y} 
                                  r="4.5" 
                                  fill="#ffffff" 
                                  stroke="#ea580c" 
                                  strokeWidth="2.5" 
                                  style={{ cursor: "pointer" }}
                                  onMouseEnter={() => setHoveredPoint(p)}
                                  onMouseLeave={() => setHoveredPoint(null)}
                                />
                                <circle 
                                  cx={p.x} 
                                  cy={p.y} 
                                  r="14" 
                                  fill="transparent" 
                                  style={{ cursor: "pointer" }}
                                  onMouseEnter={() => setHoveredPoint(p)}
                                  onMouseLeave={() => setHoveredPoint(null)}
                                />
                              </g>
                            ))}
                            
                            {/* Tooltip inside SVG */}
                            {hoveredPoint && (
                              <g style={{ pointerEvents: "none" }}>
                                <rect 
                                  x={Math.max(10, Math.min(gp.width - 150, hoveredPoint.x - 70))} 
                                  y={Math.max(10, hoveredPoint.y - 65)} 
                                  width="140" 
                                  height="50" 
                                  rx="8" 
                                  fill="rgba(14, 15, 22, 0.96)" 
                                  stroke="#ea580c" 
                                  strokeWidth="1.2"
                                />
                                <text 
                                  x={Math.max(10, Math.min(gp.width - 150, hoveredPoint.x - 70)) + 12} 
                                  y={Math.max(10, hoveredPoint.y - 65) + 20} 
                                  fill="#e4e4e7" 
                                  fontSize="11" 
                                  fontWeight="700"
                                >
                                  {hoveredPoint.customer.length > 18 ? hoveredPoint.customer.substring(0, 16) + ".." : hoveredPoint.customer}
                                </text>
                                <text 
                                  x={Math.max(10, Math.min(gp.width - 150, hoveredPoint.x - 70)) + 12} 
                                  y={Math.max(10, hoveredPoint.y - 65) + 39} 
                                  fill="#fb923c" 
                                  fontSize="13" 
                                  fontWeight="800"
                                >
                                  ₹{Number(hoveredPoint.amount).toLocaleString('en-IN')}
                                </text>
                              </g>
                            )}
                          </svg>
                          <div className={styles.chartLegend}>Hover any point to inspect order value</div>
                        </div>
                      );
                    })()
                  )}
                </div>
              </div>

              {/* Bottom Row Activity grids */}
              <div className={styles.dashboardActivityGrid}>
                {/* Recent Orders table */}
                <div className={styles.activityCard}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setActiveTab("orders");
                      setSelectedOrder(null);
                      fetchOrders();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveTab("orders");
                        setSelectedOrder(null);
                        fetchOrders();
                      }
                    }}
                    className={`${styles.activityHeader} ${styles.clickableHeader}`}
                    title="Open Order Management"
                  >
                    <div className={styles.cardHeaderLeft}>
                      <div className={`${styles.miniIconBadge} ${styles.iconAmber}`}>
                        <i className="fa-solid fa-receipt"></i>
                      </div>
                      <h3 className={styles.chartTitle}>Recent Orders</h3>
                    </div>
                    <span className={styles.manageLink}>Manage <i className="fa-solid fa-arrow-right"></i></span>
                  </div>
                  {orderList.length === 0 ? (
                    <p className={styles.emptyText}>No orders placed yet</p>
                  ) : (
                    <div className={styles.tableWrapper}>
                      <table className={styles.table}>
                        <thead className={styles.tableHead}>
                          <tr>
                            <th className={styles.tableCell}>Order ID</th>
                            <th className={styles.tableCell}>Customer</th>
                            <th className={styles.tableCell}>Total</th>
                            <th className={styles.tableCell}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orderList.slice(0, 5).map((order) => (
                            <tr
                              key={order._id}
                              onClick={() => {
                                setActiveTab("orders");
                                setSelectedOrder(order);
                              }}
                              title="View Order Details"
                              className={`${styles.tableRow} ${styles.clickableRow}`}
                            >
                              <td className={`${styles.tableCell} ${styles.whiteMono} ${styles.nowrapCell}`}>
                                #{order._id.substring(0, 8).toUpperCase()}
                              </td>
                              <td className={`${styles.tableCell} ${styles.nowrapCell}`}>
                                {order.address.firstName} {order.address.lastName}
                              </td>
                              <td className={`${styles.tableCell} ${styles.whiteNormal} ${styles.nowrapCell}`}>
                                ₹{Number(order.amount).toLocaleString('en-IN')}
                              </td>
                              <td className={`${styles.tableCell} ${styles.nowrapCell}`}>
                                <span 
                                  className={styles.statusBadge}
                                  style={{ 
                                    backgroundColor: 
                                      order.status === "Delivered" ? "rgba(16, 185, 129, 0.14)" : 
                                      order.status === "Cancelled" ? "rgba(239, 68, 68, 0.14)" : 
                                      order.status === "Order Placed" ? "rgba(245, 158, 11, 0.14)" : 
                                      "rgba(59, 130, 246, 0.14)",
                                    color: 
                                      order.status === "Delivered" ? "#34d399" : 
                                      order.status === "Cancelled" ? "#f87171" : 
                                      order.status === "Order Placed" ? "#fbbf24" : 
                                      "#60a5fa",
                                    border:
                                      order.status === "Delivered" ? "1px solid rgba(16, 185, 129, 0.3)" :
                                      order.status === "Cancelled" ? "1px solid rgba(239, 68, 68, 0.3)" :
                                      order.status === "Order Placed" ? "1px solid rgba(245, 158, 11, 0.3)" :
                                      "1px solid rgba(59, 130, 246, 0.3)"
                                  }}
                                >
                                  <span
                                    className={styles.badgeDot}
                                    style={{
                                      backgroundColor:
                                        order.status === "Delivered" ? "#10b981" :
                                        order.status === "Cancelled" ? "#ef4444" :
                                        order.status === "Order Placed" ? "#f59e0b" :
                                        "#3b82f6"
                                    }}
                                  ></span>
                                  {order.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Recent Signups table */}
                <div className={styles.activityCard}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setActiveTab("users");
                      fetchUsers();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveTab("users");
                        fetchUsers();
                      }
                    }}
                    className={`${styles.activityHeader} ${styles.clickableHeader}`}
                    title="Open User Accounts"
                  >
                    <div className={styles.cardHeaderLeft}>
                      <div className={`${styles.miniIconBadge} ${styles.iconViolet}`}>
                        <i className="fa-solid fa-user-plus"></i>
                      </div>
                      <h3 className={styles.chartTitle}>Recent Signups</h3>
                    </div>
                    <span className={styles.manageLink}>Manage <i className="fa-solid fa-arrow-right"></i></span>
                  </div>
                  {usersList.length === 0 ? (
                    <p className={styles.emptyText}>No registered users yet</p>
                  ) : (
                    <div className={styles.tableWrapper}>
                      <table className={styles.table}>
                        <thead className={styles.tableHead}>
                          <tr>
                            <th className={styles.tableCell}>Customer</th>
                            <th className={styles.tableCell}>Email</th>
                            <th className={styles.tableCell}>Role</th>
                          </tr>
                        </thead>
                        <tbody>
                          {usersList.slice(-5).reverse().map((user) => (
                            <tr
                              key={user._id}
                              onClick={() => {
                                setActiveTab("users");
                                fetchUsers();
                              }}
                              title="Open User Accounts"
                              className={`${styles.tableRow} ${styles.clickableRow}`}
                            >
                              <td className={`${styles.tableCell} ${styles.whiteNormal} ${styles.nowrapCell}`}>
                                <div className={styles.userCellInline}>
                                  <span className={styles.userAvatarSmall}>
                                    {(user.name || "U").charAt(0).toUpperCase()}
                                  </span>
                                  <span>{user.name}</span>
                                </div>
                              </td>
                              <td className={styles.tableCell}>{user.email}</td>
                              <td className={`${styles.tableCell} ${styles.nowrapCell}`}>
                                <span
                                  className={styles.statusBadge}
                                  style={{
                                    backgroundColor: "rgba(59, 130, 246, 0.14)",
                                    color: "#60a5fa",
                                    border: "1px solid rgba(59, 130, 246, 0.3)"
                                  }}
                                >
                                  <span className={styles.badgeDot} style={{ backgroundColor: "#3b82f6" }}></span>
                                  Customer
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PRODUCT CATALOG */}
          {activeTab === "catalog" && (
            <div className={styles.catalogContainer}>
              {showAddForm ? (
                /* Add or Edit Product Form */
                <form onSubmit={handleSaveProduct} className={styles.addForm}>
                  <div className={styles.formHeaderBar}>
                    <div className={styles.unifiedTitleGroup}>
                      <div className={`${styles.miniIconBadge} ${styles.iconOrange}`}>
                        <i className={editingProduct ? "fa-solid fa-pen-to-square" : "fa-solid fa-plus"}></i>
                      </div>
                      <h2 className={styles.unifiedHeading}>
                        {editingProduct ? `Edit Product: ${editingProduct.name}` : "Add New Product"}
                      </h2>
                      <span className={editingProduct ? styles.modePillEdit : styles.modePillNew}>
                        <span className={styles.badgeDot} style={{ backgroundColor: editingProduct ? "#f59e0b" : "#10b981" }}></span>
                        {editingProduct ? "Editing" : "New Entry"}
                      </span>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => { setShowAddForm(false); setEditingProduct(null); }} 
                      className={styles.backBtn}
                    >
                      <i className="fa-solid fa-arrow-left"></i> Back to Catalog
                    </button>
                  </div>

                  {/* Section 1: Basic Information */}
                  <div className={styles.formSectionCard}>
                    <h4 className={styles.formSectionTitle}>
                      <i className="fa-solid fa-circle-info"></i> Basic Information
                    </h4>
                    <div className={styles.grid2}>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Product Name</label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. Nike Air Force 1"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className={styles.inputField}
                        />
                      </div>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Brand</label>
                        <select
                          required
                          value={brand}
                          onChange={(e) => setBrand(e.target.value)}
                          className={styles.selectField}
                        >
                          <option value="">Select Brand</option>
                          {brandsList.length > 0 ? (
                            brandsList.map((b) => (
                              <option key={b._id} value={b.name}>{b.name}</option>
                            ))
                          ) : (
                            <>
                              <option value="Nike">Nike</option>
                              <option value="Adidas">Adidas</option>
                              <option value="Puma">Puma</option>
                              <option value="Jordan">Jordan</option>
                            </>
                          )}
                        </select>
                      </div>
                    </div>

                    <div className={styles.grid3}>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Category</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className={styles.selectField}
                        >
                          {categoriesList.length > 0 ? (
                            categoriesList.map((cat) => (
                              <option key={cat._id} value={cat.name}>{cat.name}</option>
                            ))
                          ) : (
                            <>
                              <option value="Running">Running</option>
                              <option value="Casual">Casual</option>
                              <option value="Training">Training</option>
                              <option value="Basketball">Basketball</option>
                              <option value="Walking">Walking</option>
                              <option value="Outdoor">Outdoor</option>
                              <option value="Sports">Sports</option>
                            </>
                          )}
                        </select>
                      </div>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Gender</label>
                        <select
                          value={gender}
                          onChange={(e) => setGender(e.target.value)}
                          className={styles.selectField}
                        >
                          <option value="Men">Men</option>
                          <option value="Women">Women</option>
                          <option value="Unisex">Unisex</option>
                        </select>
                      </div>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Price (₹)</label>
                        <input
                          required
                          type="number"
                          placeholder="e.g. 8999"
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                          className={styles.inputField}
                        />
                      </div>
                    </div>

                    <div className={styles.fieldWrapper}>
                      <label className={styles.label}>Description</label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Product details and descriptions..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className={styles.textareaField}
                      />
                    </div>
                  </div>

                  {/* Section 2: Inventory & Labels */}
                  <div className={styles.formSectionCard}>
                    <h4 className={styles.formSectionTitle}>
                      <i className="fa-solid fa-boxes-stacked"></i> Inventory &amp; Merchandising
                    </h4>
                    <div className={styles.grid2}>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Stock Availability</label>
                        <input
                          required
                          type="number"
                          value={stock}
                          onChange={(e) => setStock(e.target.value)}
                          className={styles.inputField}
                        />
                      </div>
                      <div className={styles.checkboxGroup}>
                        <label className={styles.checkboxLabel}>
                          <input
                            type="checkbox"
                            checked={isNewProduct}
                            onChange={(e) => setIsNewProduct(e.target.checked)}
                            className={styles.checkboxInput}
                          />
                          <span>Mark as New</span>
                        </label>
                        <label className={styles.checkboxLabel}>
                          <input
                            type="checkbox"
                            checked={bestSeller}
                            onChange={(e) => setBestSeller(e.target.checked)}
                            className={styles.checkboxInput}
                          />
                          <span>Mark as Best Seller</span>
                        </label>
                      </div>
                    </div>

                    <div className={styles.fieldWrapper}>
                      <label className={styles.label}>Select Available Sizes (UK)</label>
                      <div className={styles.sizesContainer}>
                        {[5, 6, 7, 8, 9, 10, 11].map((size) => (
                          <button
                            key={size}
                            type="button"
                            onClick={() => toggleSize(size)}
                            className={
                              `${styles.sizeButton} ${
                                sizes.includes(size) ? styles.selectedSize : styles.unselectedSize
                              }`
                            }
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Product Images with Live Previews */}
                  <div className={styles.formSectionCard}>
                    <h4 className={styles.formSectionTitle}>
                      <i className="fa-solid fa-images"></i> Product Images URLs / Paths
                    </h4>
                    <div className={styles.imageInputRow}>
                      {imageUrl1 ? (
                        <img src={imageUrl1} alt="Preview 1" className={styles.imagePreviewThumb} />
                      ) : (
                        <div className={styles.imagePreviewPlaceholder}><i className="fa-regular fa-image"></i></div>
                      )}
                      <input
                        required
                        type="text"
                        placeholder="Image URL 1 (e.g. /shoes/shoe1-1.jpeg or web address)"
                        value={imageUrl1}
                        onChange={(e) => setImageUrl1(e.target.value)}
                        className={styles.smallInput}
                      />
                    </div>
                    <div className={styles.imageInputRow}>
                      {imageUrl2 ? (
                        <img src={imageUrl2} alt="Preview 2" className={styles.imagePreviewThumb} />
                      ) : (
                        <div className={styles.imagePreviewPlaceholder}><i className="fa-regular fa-image"></i></div>
                      )}
                      <input
                        type="text"
                        placeholder="Image URL 2 (Optional)"
                        value={imageUrl2}
                        onChange={(e) => setImageUrl2(e.target.value)}
                        className={styles.smallInput}
                      />
                    </div>
                    <div className={styles.imageInputRow}>
                      {imageUrl3 ? (
                        <img src={imageUrl3} alt="Preview 3" className={styles.imagePreviewThumb} />
                      ) : (
                        <div className={styles.imagePreviewPlaceholder}><i className="fa-regular fa-image"></i></div>
                      )}
                      <input
                        type="text"
                        placeholder="Image URL 3 (Optional)"
                        value={imageUrl3}
                        onChange={(e) => setImageUrl3(e.target.value)}
                        className={styles.smallInput}
                      />
                    </div>
                  </div>

                  <div className={styles.formActionBar}>
                    <button
                      type="submit"
                      className={styles.couponFormSubmitBtn}
                    >
                      <i className={editingProduct ? "fa-solid fa-floppy-disk" : "fa-solid fa-plus"}></i>
                      {editingProduct ? "UPDATE PRODUCT" : "ADD PRODUCT"}
                    </button>
                    {editingProduct && (
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className={styles.couponFormCancelBtn}
                      >
                        <i className="fa-solid fa-xmark"></i>
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                /* Catalog Table */
                <div className={styles.listContainer}>
                  <div className={styles.sectionHeaderRow}>
                    <div className={styles.unifiedTitleGroup}>
                      <div className={`${styles.miniIconBadge} ${styles.iconOrange}`}>
                        <i className="fa-solid fa-box"></i>
                      </div>
                      <h2 className={styles.unifiedHeading}>Inventory List</h2>
                      <span className={styles.countBadge}>{productList.length} Products</span>
                    </div>
                    <button 
                      onClick={() => { setShowAddForm(true); setEditingProduct(null); }} 
                      className={styles.couponAddBtn}
                    >
                      <i className="fa-solid fa-plus"></i> Add New Product
                    </button>
                  </div>

                  {productList.length === 0 ? (
                    <p className={styles.emptyText}>No products found</p>
                  ) : (
                    <div className={styles.tableWrapper}>
                      <table className={styles.table}>
                        <thead className={styles.tableHead}>
                          <tr>
                            <th className={styles.tableCell}>Image</th>
                            <th className={styles.tableCell}>Name</th>
                            <th className={styles.tableCell}>Brand</th>
                            <th className={styles.tableCell}>Category</th>
                            <th className={styles.tableCell}>Stock</th>
                            <th className={styles.tableCell}>Price</th>
                            <th className={styles.tableCell} style={{ textAlign: "right" }}>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {productList.map((product) => (
                            <tr key={product.id} className={styles.tableRow}>
                              <td className={styles.tableCell}>
                                <img
                                  src={product.images[0]}
                                  alt={product.name}
                                  className={styles.cellImage}
                                />
                              </td>
                              <td className={`${styles.tableCell} ${styles.cellName}`}>
                                {product.name}
                              </td>
                              <td className={styles.tableCell}>
                                {(() => {
                                  const b = getBrandAccent(product.brand);
                                  return (
                                    <span
                                      className={styles.brandBadge}
                                      style={{
                                        color: b.color,
                                        background: b.bg,
                                        borderColor: b.border,
                                      }}
                                    >
                                      <span
                                        className={styles.brandInitial}
                                        style={{ backgroundColor: b.color }}
                                      >
                                        {(product.brand || "S").charAt(0).toUpperCase()}
                                      </span>
                                      {product.brand}
                                    </span>
                                  );
                                })()}
                              </td>
                              <td className={styles.tableCell}>
                                {(() => {
                                  const cat = getCategoryMeta(product.category);
                                  return (
                                    <span
                                      className={styles.categoryBadge}
                                      style={{
                                        color: cat.color,
                                        background: cat.bg,
                                        borderColor: cat.border,
                                      }}
                                    >
                                      <i className={`fa-solid ${cat.icon}`}></i>
                                      {product.category}
                                    </span>
                                  );
                                })()}
                              </td>
                              <td className={styles.tableCell}>
                                <span className={`${styles.stockPill} ${product.stock < 5 ? styles.stockLow : styles.stockOk}`}>
                                  <span className={styles.badgeDot} style={{ backgroundColor: product.stock < 5 ? "#ef4444" : "#10b981" }}></span>
                                  {product.stock}
                                </span>
                              </td>
                              <td className={styles.tableCell}>
                                <span className={styles.priceValue}>₹{Number(product.price).toLocaleString("en-IN")}</span>
                              </td>
                              <td className={styles.tableCell} style={{ textAlign: "right" }}>
                                <div className={styles.couponActionsWrap}>
                                  <button
                                    onClick={() => handleStartEdit(product)}
                                    className={styles.couponEditBtn}
                                    title="Edit Product"
                                  >
                                    <i className="fa-solid fa-pen-to-square"></i>
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleRemoveProduct(product.id)}
                                    className={styles.couponDeleteBtn}
                                    title="Remove Product"
                                  >
                                    <i className="fa-solid fa-trash-can"></i>
                                    Remove
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* CATEGORIES CRUD */}
          {activeTab === "categories" && (
            <div className={styles.categoriesCrudContainer}>
              {showCategoryForm ? (
                /* Category Form */
                <div className={styles.plainSectionWrap}>
                  <div className={styles.formHeaderBar}>
                    <div className={styles.unifiedTitleGroup}>
                      <div className={`${styles.miniIconBadge} ${styles.iconOrange}`}>
                        <i className={editingCategory ? "fa-solid fa-pen-to-square" : "fa-solid fa-tags"}></i>
                      </div>
                      <h3 className={styles.unifiedHeading}>
                        {editingCategory ? "Edit Category Details" : "Create New Category"}
                      </h3>
                      <span className={editingCategory ? styles.modePillEdit : styles.modePillNew}>
                        <span className={styles.badgeDot} style={{ backgroundColor: editingCategory ? "#f59e0b" : "#10b981" }}></span>
                        {editingCategory ? "Editing" : "New Entry"}
                      </span>
                    </div>
                    <button 
                      type="button" 
                      onClick={handleCancelEditCategory} 
                      className={styles.backBtn}
                    >
                      <i className="fa-solid fa-arrow-left"></i> Back to Categories
                    </button>
                  </div>
                  <div className={styles.formSectionCard}>
                    <form onSubmit={handleSaveCategory} className={styles.addForm}>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Category Name</label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. Running, Retro"
                          value={categoryName}
                          onChange={(e) => setCategoryName(e.target.value)}
                          className={styles.inputField}
                        />
                      </div>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Description</label>
                        <textarea
                          rows={3}
                          placeholder="Category description..."
                          value={categoryDesc}
                          onChange={(e) => setCategoryDesc(e.target.value)}
                          className={styles.textareaField}
                        />
                      </div>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Status</label>
                        <select
                          value={categoryIsActive ? "Active" : "Inactive"}
                          onChange={(e) => setCategoryIsActive(e.target.value === "Active")}
                          className={styles.selectField}
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>
                      <div style={{ display: "flex", gap: "12px", marginTop: "1.25rem" }}>
                        <button type="submit" className={styles.couponFormSubmitBtn}>
                          <i className={editingCategory ? "fa-solid fa-floppy-disk" : "fa-solid fa-plus"}></i>
                          {editingCategory ? "Update Category" : "Create Category"}
                        </button>
                        <button 
                          type="button" 
                          onClick={handleCancelEditCategory} 
                          className={styles.couponFormCancelBtn}
                        >
                          <i className="fa-solid fa-xmark"></i>
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              ) : (
                /* Categories List Table */
                <div className={styles.plainSectionWrap}>
                  <div className={styles.sectionHeaderRow}>
                    <div className={styles.unifiedTitleGroup}>
                      <div className={`${styles.miniIconBadge} ${styles.iconOrange}`}>
                        <i className="fa-solid fa-tags"></i>
                      </div>
                      <h3 className={styles.unifiedHeading}>Available Categories</h3>
                      <span className={styles.countBadge}>{categoriesList.length} Total</span>
                    </div>
                    <button 
                      onClick={() => { setShowCategoryForm(true); setEditingCategory(null); }} 
                      className={styles.couponAddBtn}
                    >
                      <i className="fa-solid fa-plus"></i> Add Category
                    </button>
                  </div>
                  {categoriesList.length === 0 ? (
                    <p className={styles.emptyText}>No categories found</p>
                  ) : (
                    <div className={styles.tableWrapper}>
                      <table className={styles.table}>
                        <thead className={styles.tableHead}>
                          <tr>
                            <th className={styles.tableCell}>Name</th>
                            <th className={styles.tableCell}>Description</th>
                            <th className={styles.tableCell}>Status</th>
                            <th className={styles.tableCell} style={{ textAlign: "right" }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {categoriesList.map((cat) => (
                            <tr key={cat._id} className={styles.tableRow}>
                              <td className={`${styles.tableCell} ${styles.whiteNormal}`} style={{ fontWeight: "700" }}>
                                {cat.name}
                              </td>
                              <td className={styles.tableCell} style={{ fontSize: "11px", maxWidth: "150px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {cat.description || "—"}
                              </td>
                              <td className={styles.tableCell}>
                                <span 
                                  className={`${styles.couponStatusBtn} ${cat.isActive !== false ? styles.couponStatusActive : styles.couponStatusInactive}`}
                                  style={{ cursor: "default" }}
                                >
                                  <span className={styles.statusIndicatorDot}></span>
                                  {cat.isActive !== false ? "Active" : "Inactive"}
                                </span>
                              </td>
                              <td className={styles.tableCell} style={{ textAlign: "right" }}>
                                <div className={styles.couponActionsWrap}>
                                  <button
                                    onClick={() => handleStartEditCategory(cat)}
                                    className={styles.couponEditBtn}
                                    title="Edit Category"
                                  >
                                    <i className="fa-solid fa-pen-to-square"></i>
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleRemoveCategory(cat._id)}
                                    className={styles.couponDeleteBtn}
                                    title="Delete Category"
                                  >
                                    <i className="fa-solid fa-trash-can"></i>
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* BRANDS CRUD */}
          {activeTab === "brands" && (
            <div className={styles.categoriesCrudContainer}>
              {showBrandForm ? (
                /* Brand Form */
                <div className={styles.plainSectionWrap}>
                  <div className={styles.formHeaderBar}>
                    <div className={styles.unifiedTitleGroup}>
                      <div className={`${styles.miniIconBadge} ${styles.iconOrange}`}>
                        <i className={editingBrand ? "fa-solid fa-pen-to-square" : "fa-solid fa-copyright"}></i>
                      </div>
                      <h3 className={styles.unifiedHeading}>
                        {editingBrand ? "Edit Brand Details" : "Create New Brand"}
                      </h3>
                      <span className={editingBrand ? styles.modePillEdit : styles.modePillNew}>
                        <span className={styles.badgeDot} style={{ backgroundColor: editingBrand ? "#f59e0b" : "#10b981" }}></span>
                        {editingBrand ? "Editing" : "New Entry"}
                      </span>
                    </div>
                    <button 
                      type="button" 
                      onClick={handleCancelEditBrand} 
                      className={styles.backBtn}
                    >
                      <i className="fa-solid fa-arrow-left"></i> Back to Brands
                    </button>
                  </div>
                  <div className={styles.formSectionCard}>
                    <form onSubmit={handleSaveBrand} className={styles.addForm}>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Brand Name</label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. Nike, Adidas"
                          value={brandName}
                          onChange={(e) => setBrandName(e.target.value)}
                          className={styles.inputField}
                        />
                      </div>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Description</label>
                        <textarea
                          rows={3}
                          placeholder="Brand description..."
                          value={brandDesc}
                          onChange={(e) => setBrandDesc(e.target.value)}
                          className={styles.textareaField}
                        />
                      </div>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Status</label>
                        <select
                          value={brandIsActive ? "Active" : "Inactive"}
                          onChange={(e) => setBrandIsActive(e.target.value === "Active")}
                          className={styles.selectField}
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>
                      <div style={{ display: "flex", gap: "12px", marginTop: "1.25rem" }}>
                        <button type="submit" className={styles.couponFormSubmitBtn}>
                          <i className={editingBrand ? "fa-solid fa-floppy-disk" : "fa-solid fa-plus"}></i>
                          {editingBrand ? "Update Brand" : "Create Brand"}
                        </button>
                        <button 
                          type="button" 
                          onClick={handleCancelEditBrand} 
                          className={styles.couponFormCancelBtn}
                        >
                          <i className="fa-solid fa-xmark"></i>
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              ) : (
                /* Brands List Table */
                <div className={styles.plainSectionWrap}>
                  <div className={styles.sectionHeaderRow}>
                    <div className={styles.unifiedTitleGroup}>
                      <div className={`${styles.miniIconBadge} ${styles.iconOrange}`}>
                        <i className="fa-solid fa-copyright"></i>
                      </div>
                      <h3 className={styles.unifiedHeading}>Available Brands</h3>
                      <span className={styles.countBadge}>{brandsList.length} Total</span>
                    </div>
                    <button 
                      onClick={() => { setShowBrandForm(true); setEditingBrand(null); }} 
                      className={styles.couponAddBtn}
                    >
                      <i className="fa-solid fa-plus"></i> Add Brand
                    </button>
                  </div>
                  {brandsList.length === 0 ? (
                    <p className={styles.emptyText}>No brands found</p>
                  ) : (
                    <div className={styles.tableWrapper}>
                      <table className={styles.table}>
                        <thead className={styles.tableHead}>
                          <tr>
                            <th className={styles.tableCell}>Name</th>
                            <th className={styles.tableCell}>Description</th>
                            <th className={styles.tableCell}>Status</th>
                            <th className={styles.tableCell} style={{ textAlign: "right" }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {brandsList.map((brand) => (
                            <tr key={brand._id} className={styles.tableRow}>
                              <td className={`${styles.tableCell} ${styles.whiteNormal}`} style={{ fontWeight: "700" }}>
                                {brand.name}
                              </td>
                              <td className={styles.tableCell} style={{ fontSize: "11px", maxWidth: "150px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {brand.description || "—"}
                              </td>
                              <td className={styles.tableCell}>
                                <span 
                                  className={`${styles.couponStatusBtn} ${brand.isActive !== false ? styles.couponStatusActive : styles.couponStatusInactive}`}
                                  style={{ cursor: "default" }}
                                >
                                  <span className={styles.statusIndicatorDot}></span>
                                  {brand.isActive !== false ? "Active" : "Inactive"}
                                </span>
                              </td>
                              <td className={styles.tableCell} style={{ textAlign: "right" }}>
                                <div className={styles.couponActionsWrap}>
                                  <button
                                    onClick={() => handleStartEditBrand(brand)}
                                    className={styles.couponEditBtn}
                                    title="Edit Brand"
                                  >
                                    <i className="fa-solid fa-pen-to-square"></i>
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleRemoveBrand(brand._id)}
                                    className={styles.couponDeleteBtn}
                                    title="Delete Brand"
                                  >
                                    <i className="fa-solid fa-trash-can"></i>
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* COUPONS CRUD */}
          {activeTab === "coupons" && (
            <div className={styles.categoriesCrudContainer}>
              {showCouponForm ? (
                /* Coupon Form */
                <div className={styles.plainSectionWrap}>
                  <div className={styles.formHeaderBar}>
                    <div className={styles.unifiedTitleGroup}>
                      <div className={`${styles.miniIconBadge} ${styles.iconOrange}`}>
                        <i className={editingCoupon ? "fa-solid fa-pen-to-square" : "fa-solid fa-ticket"}></i>
                      </div>
                      <h3 className={styles.unifiedHeading}>
                        {editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : "Create New Coupon"}
                      </h3>
                      <span className={editingCoupon ? styles.modePillEdit : styles.modePillNew}>
                        <span className={styles.badgeDot} style={{ backgroundColor: editingCoupon ? "#f59e0b" : "#10b981" }}></span>
                        {editingCoupon ? "Editing" : "New Entry"}
                      </span>
                    </div>
                    <button 
                      type="button" 
                      onClick={handleCancelEditCoupon} 
                      className={styles.backBtn}
                    >
                      <i className="fa-solid fa-arrow-left"></i> Back to Coupons
                    </button>
                  </div>
                  <div className={styles.formSectionCard}>
                    <form onSubmit={handleSaveCoupon} className={styles.addForm}>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Coupon Code</label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. SUMMER30, FLAT200"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          className={styles.inputField}
                          disabled={!!editingCoupon}
                        />
                      </div>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Description</label>
                        <textarea
                          rows={2}
                          placeholder="Short promo summary..."
                          value={couponDesc}
                          onChange={(e) => setCouponDesc(e.target.value)}
                          className={styles.textareaField}
                        />
                      </div>
                      <div className={styles.formGrid2}>
                        <div className={styles.fieldWrapper}>
                          <label className={styles.label}>Discount Type</label>
                          <select
                            value={couponType}
                            onChange={(e) => setCouponType(e.target.value)}
                            className={styles.selectField}
                          >
                            <option value="percentage">Percentage (%)</option>
                            <option value="fixed">Fixed Amount (₹)</option>
                          </select>
                        </div>
                        <div className={styles.fieldWrapper}>
                          <label className={styles.label}>
                            Discount Value {couponType === "percentage" ? "(%)" : "(₹)"}
                          </label>
                          <input
                            required
                            type="number"
                            min="1"
                            placeholder={couponType === "percentage" ? "10" : "500"}
                            value={couponValue}
                            onChange={(e) => setCouponValue(e.target.value)}
                            className={styles.inputField}
                          />
                        </div>
                      </div>
                      <div className={styles.formGrid2}>
                        <div className={styles.fieldWrapper}>
                          <label className={styles.label}>Minimum Spend (₹)</label>
                          <input
                            type="number"
                            min="0"
                            placeholder="0"
                            value={couponMinSpend}
                            onChange={(e) => setCouponMinSpend(e.target.value)}
                            className={styles.inputField}
                          />
                        </div>
                        <div className={styles.fieldWrapper}>
                          <label className={styles.label}>Max Discount Cap (₹)</label>
                          <input
                            type="number"
                            min="0"
                            placeholder="Optional cap (e.g. 1000)"
                            value={couponMaxDiscount}
                            onChange={(e) => setCouponMaxDiscount(e.target.value)}
                            className={styles.inputField}
                          />
                        </div>
                      </div>
                      <div className={styles.formGrid2}>
                        <div className={styles.fieldWrapper}>
                          <label className={styles.label}>Usage Limit</label>
                          <input
                            type="number"
                            min="1"
                            placeholder="Unlimited if empty"
                            value={couponUsageLimit}
                            onChange={(e) => setCouponUsageLimit(e.target.value)}
                            className={styles.inputField}
                          />
                        </div>
                        <div className={styles.fieldWrapper}>
                          <label className={styles.label}>Expiry Date</label>
                          <input
                            type="date"
                            value={couponExpiry}
                            onChange={(e) => setCouponExpiry(e.target.value)}
                            className={styles.inputField}
                          />
                        </div>
                      </div>
                      <div className={styles.fieldWrapper}>
                        <label className={styles.label}>Status</label>
                        <select
                          value={couponStatus ? "Active" : "Inactive"}
                          onChange={(e) => setCouponStatus(e.target.value === "Active")}
                          className={styles.selectField}
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>
                      <div style={{ display: "flex", gap: "12px", marginTop: "1.25rem" }}>
                        <button type="submit" className={styles.couponFormSubmitBtn}>
                          <i className={editingCoupon ? "fa-solid fa-floppy-disk" : "fa-solid fa-plus"}></i>
                          {editingCoupon ? "Save Changes" : "Create Coupon"}
                        </button>
                        <button 
                          type="button" 
                          onClick={handleCancelEditCoupon} 
                          className={styles.couponFormCancelBtn}
                        >
                          <i className="fa-solid fa-xmark"></i>
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              ) : (
                /* Coupons List Table */
                <div className={styles.plainSectionWrap}>
                  <div className={styles.sectionHeaderRow}>
                    <div className={styles.unifiedTitleGroup}>
                      <div className={`${styles.miniIconBadge} ${styles.iconOrange}`}>
                        <i className="fa-solid fa-ticket"></i>
                      </div>
                      <h3 className={styles.unifiedHeading}>Promo Coupons</h3>
                      <span className={styles.countBadge}>{couponsList.length} Total</span>
                    </div>
                    <button 
                      onClick={() => { setShowCouponForm(true); setEditingCoupon(null); }} 
                      className={styles.couponAddBtn}
                    >
                      <i className="fa-solid fa-plus"></i> Add Coupon
                    </button>
                  </div>
                  {couponsList.length === 0 ? (
                    <p className={styles.emptyText}>No coupons created yet</p>
                  ) : (
                    <div className={styles.tableWrapper}>
                      <table className={styles.table}>
                        <thead className={styles.tableHead}>
                          <tr>
                            <th className={styles.tableCell}>Code</th>
                            <th className={styles.tableCell}>Discount</th>
                            <th className={styles.tableCell}>Min Spend</th>
                            <th className={styles.tableCell}>Used / Limit</th>
                            <th className={styles.tableCell}>Expiry</th>
                            <th className={styles.tableCell}>Status</th>
                            <th className={styles.tableCell} style={{ textAlign: "right" }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {couponsList.map((coupon) => (
                            <tr key={coupon._id} className={styles.tableRow}>
                              <td className={`${styles.tableCell} ${styles.whiteNormal}`} style={{ fontWeight: "800", color: "#ea580c" }}>
                                {coupon.code}
                                {coupon.description && (
                                  <div style={{ fontSize: "11px", color: "#71717a", fontWeight: "normal" }}>
                                    {coupon.description}
                                  </div>
                                )}
                              </td>
                              <td className={styles.tableCell}>
                                {coupon.discountType === "percentage"
                                  ? `${coupon.discountValue}% (Max: ${coupon.maxDiscount ? `₹${coupon.maxDiscount}` : 'None'})`
                                  : `₹${coupon.discountValue} FLAT`}
                              </td>
                              <td className={styles.tableCell}>
                                ₹{coupon.minSpend || 0}
                              </td>
                              <td className={styles.tableCell}>
                                {coupon.usedCount || 0} / {coupon.usageLimit ? coupon.usageLimit : "∞"}
                              </td>
                              <td className={styles.tableCell} style={{ fontSize: "11px" }}>
                                {coupon.expiryDate ? new Date(coupon.expiryDate).toLocaleDateString() : "Never"}
                              </td>
                              <td className={styles.tableCell}>
                                <button
                                  type="button"
                                  onClick={() => handleToggleCoupon(coupon._id)}
                                  className={`${styles.couponStatusBtn} ${coupon.status ? styles.couponStatusActive : styles.couponStatusInactive}`}
                                  title="Click to toggle status"
                                >
                                  <span className={styles.statusIndicatorDot}></span>
                                  {coupon.status ? "Active" : "Inactive"}
                                </button>
                              </td>
                              <td className={styles.tableCell} style={{ textAlign: "right" }}>
                                <div className={styles.couponActionsWrap}>
                                  <button
                                    onClick={() => handleEditCoupon(coupon)}
                                    className={styles.couponEditBtn}
                                    title="Edit Coupon"
                                  >
                                    <i className="fa-solid fa-pen-to-square"></i>
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCoupon(coupon._id)}
                                    className={styles.couponDeleteBtn}
                                    title="Delete Coupon"
                                  >
                                    <i className="fa-solid fa-trash-can"></i>
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* USER ACCOUNTS */}
          {activeTab === "users" && (
            <div className={styles.plainSectionWrap}>
              <div className={styles.sectionHeaderRow}>
                <div className={styles.unifiedTitleGroup}>
                  <div className={`${styles.miniIconBadge} ${styles.iconViolet}`}>
                    <i className="fa-solid fa-users"></i>
                  </div>
                  <h3 className={styles.unifiedHeading}>Registered Users</h3>
                  <span className={styles.countBadge}>{usersList.length} Users</span>
                </div>
              </div>
              {usersList.length === 0 ? (
                <p className={styles.emptyText}>No registered users found</p>
              ) : (
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead className={styles.tableHead}>
                      <tr>
                        <th className={styles.tableCell}>ID</th>
                        <th className={styles.tableCell}>Name</th>
                        <th className={styles.tableCell}>Email Address</th>
                        <th className={styles.tableCell}>Phone</th>
                        <th className={styles.tableCell}>Role Access</th>
                        <th className={styles.tableCell}>Signed Up</th>
                        <th className={styles.tableCell}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersList.map((user, index) => {
                        const isAdmin = user.email.toLowerCase() === "admin@stridex.com";
                        const signupDate = user.createdAt 
                          ? new Date(user.createdAt).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric"
                            })
                          : new Date(user.date || Date.now()).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric"
                            }); 
                        
                        return (
                          <tr key={user._id} className={styles.tableRow}>
                            <td className={styles.tableCell} style={{ color: "#71717a" }}>
                              {usersList.length - index}
                            </td>
                            <td className={`${styles.tableCell} ${styles.whiteNormal}`} style={{ fontWeight: "700" }}>
                              {user.name}
                            </td>
                            <td className={styles.tableCell} style={{ color: "#ffffff" }}>
                              {user.email}
                            </td>
                            <td className={styles.tableCell} style={{ color: "#ffffff" }}>
                              {user.phone || "—"}
                            </td>
                            <td className={styles.tableCell}>
                              <span 
                                className={styles.statusBadge}
                                style={{ 
                                  backgroundColor: isAdmin ? "rgba(16, 185, 129, 0.15)" : "rgba(234, 88, 12, 0.15)",
                                  color: isAdmin ? "#10b981" : "#ea580c",
                                  padding: "3px 8px",
                                  borderRadius: "4px"
                                }}
                              >
                                {isAdmin ? "ADMIN" : "USER"}
                              </span>
                            </td>
                            <td className={styles.tableCell} style={{ color: "#ffffff" }}>
                              {signupDate}
                            </td>
                            <td className={styles.tableCell}>
                              {isAdmin ? (
                                <span style={{ color: "#71717a", fontSize: "0.8rem", fontStyle: "italic" }}>
                                  Active Self
                                </span>
                              ) : (
                                <div className={styles.couponActionsWrap}>
                                  <button
                                    type="button"
                                    onClick={() => openResetPwdModal(user)}
                                    className={styles.resetPwdBtn}
                                    title="Reset User Password"
                                  >
                                    <i className="fa-solid fa-key"></i>
                                    Reset Password
                                  </button>
                                  <button
                                    onClick={() => handleDeleteUser(user._id)}
                                    className={styles.couponDeleteBtn}
                                    title="Delete User"
                                  >
                                    <i className="fa-solid fa-trash-can"></i>
                                    Delete
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* MANAGE ORDERS */}
          {activeTab === "orders" && (
            <div className={styles.ordersContainer}>
              {selectedOrder ? (
                /* Order Details Page */
                <div style={{ width: "100%" }}>
                  {/* Top Navigation & Status Badges */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "10px" }}>
                    <button 
                      type="button" 
                      onClick={() => setSelectedOrder(null)} 
                      className={styles.backBtn}
                    >
                      <i className="fa-solid fa-arrow-left"></i> Back to Order list
                    </button>
                    <div style={{ display: "flex", gap: "10px" }}>
                      <span 
                        style={{ 
                          backgroundColor: "#1e293b", 
                          color: "#38bdf8", 
                          padding: "6px 14px", 
                          borderRadius: "100px", 
                          fontSize: "0.75rem", 
                          fontWeight: "700" 
                        }}
                      >
                        Fulfillment: {selectedOrder.status}
                      </span>
                      <span 
                        style={{ 
                          backgroundColor: selectedOrder.payment ? "rgba(16, 185, 129, 0.15)" : "rgba(245, 158, 11, 0.15)",
                          color: selectedOrder.payment ? "#10b981" : "#f59e0b",
                          padding: "6px 14px", 
                          borderRadius: "100px", 
                          fontSize: "0.75rem", 
                          fontWeight: "700",
                          textTransform: "uppercase"
                        }}
                      >
                        PAYMENT: {selectedOrder.payment ? "PAID" : "PENDING"}
                      </span>
                    </div>
                  </div>

                  {/* Two-Column Grid */}
                  <div className={styles.orderDetailsLayout}>
                    
                    {/* Left Column - Details */}
                    <div className={styles.categoryFormCard} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                      <h3 className={styles.chartTitle} style={{ margin: 0, paddingBottom: "0.75rem", borderBottom: "1px solid #27272a" }}>
                        Order #STX-{selectedOrder._id.substring(0, 8).toUpperCase()} details
                      </h3>

                      {/* Items List */}
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        {selectedOrder.items.map((item, index) => {
                          const productInfo = productList.find(p => p.name === item.name);
                          const imageUrl = productInfo && productInfo.images && productInfo.images[0] 
                            ? productInfo.images[0] 
                            : (item.image || "https://via.placeholder.com/80");

                          return (
                            <div 
                              key={index} 
                              className={styles.orderItemRow}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                                <img 
                                  src={imageUrl} 
                                  alt={item.name} 
                                  style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "4px" }} 
                                />
                                <div style={{ display: "flex", flexDirection: "column" }}>
                                  <span style={{ fontWeight: "700", color: "#ffffff", fontSize: "0.9rem" }}>
                                    {item.name}
                                  </span>
                                  <span style={{ fontSize: "11px", color: "#71717a", marginTop: "2px" }}>
                                    Brand: {item.brand || productInfo?.brand || "StrideX"} | Size UK: {item.size} x {item.quantity}
                                  </span>
                                </div>
                              </div>
                              <span style={{ fontWeight: "700", color: "#ffffff", fontSize: "0.95rem" }}>
                                ₹{(item.price * item.quantity).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Delivery Snapshot & Breakdown */}
                      <div className={styles.orderSubGrid}>
                        
                        {/* Delivery Snapshot */}
                        <div>
                          <h4 style={{ textTransform: "uppercase", fontSize: "0.75rem", color: "#ffffff", fontWeight: "800", marginBottom: "0.75rem", letterSpacing: "0.5px" }}>
                            Delivery Snapshot
                          </h4>
                          <p style={{ margin: "2px 0", color: "#ffffff", fontWeight: "700", fontSize: "0.85rem" }}>
                            {selectedOrder.address.firstName} {selectedOrder.address.lastName}
                          </p>
                          <p style={{ margin: "4px 0", fontSize: "0.8rem", color: "#a1a1aa", lineHeight: "1.4" }}>
                            {selectedOrder.address.street}, {selectedOrder.address.city}, {selectedOrder.address.state} - {selectedOrder.address.zipcode}, {selectedOrder.address.country}
                          </p>
                          <p style={{ margin: "4px 0", fontSize: "0.8rem", color: "#a1a1aa" }}>
                            Phone: {selectedOrder.address.phone}
                          </p>
                        </div>

                        {/* Breakdown */}
                        <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.85rem", color: "#a1a1aa" }}>
                          <h4 style={{ textTransform: "uppercase", fontSize: "0.75rem", color: "#ffffff", fontWeight: "800", marginBottom: "0.75rem", letterSpacing: "0.5px" }}>
                            Breakdown
                          </h4>
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span>Subtotal</span>
                            <span style={{ color: "#ffffff" }}>₹{selectedOrder.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span>GST (18%)</span>
                            <span style={{ color: "#ffffff" }}>₹0.00</span>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span>Shipping</span>
                            <span style={{ color: "#ffffff" }}>₹0.00</span>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #27272a", marginTop: "8px", paddingTop: "8px", fontWeight: "700" }}>
                            <span style={{ color: "#ffffff" }}>Grand Total</span>
                            <span style={{ color: "#ea580c", fontSize: "1rem" }}>₹{selectedOrder.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Right Column - Manage Fulfillment */}
                    <div className={styles.categoryFormCard} style={{ height: "fit-content" }}>
                      <h3 className={styles.chartTitle} style={{ margin: 0, marginBottom: "1.5rem", paddingBottom: "0.75rem", borderBottom: "1px solid #27272a" }}>
                        Manage Fulfillment
                      </h3>
                      
                      <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                        <div>
                          <label className={styles.label} style={{ display: "block", marginBottom: "6px" }}>FULFILLMENT STATUS</label>
                          <select
                            id="detailsShipmentStatus"
                            defaultValue={selectedOrder.status}
                            className={styles.selectField}
                            style={{ fontSize: "0.8rem", padding: "10px" }}
                          >
                            <option value="Order Placed">Order Placed</option>
                            <option value="Packing">Packing</option>
                            <option value="Shipped">Shipped (In Transit)</option>
                            <option value="Out for delivery">Out for delivery</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>

                        <div>
                          <label className={styles.label} style={{ display: "block", marginBottom: "6px" }}>PAYMENT STATUS</label>
                          <select
                            id="detailsPaymentStatus"
                            defaultValue={selectedOrder.payment ? "true" : "false"}
                            className={styles.selectField}
                            style={{ fontSize: "0.8rem", padding: "10px" }}
                          >
                            <option value="false">Pending / Unpaid</option>
                            <option value="true">Paid / Verified</option>
                          </select>
                        </div>

                        <button 
                          type="button" 
                          onClick={() => {
                            const statusVal = document.getElementById("detailsShipmentStatus").value;
                            const paymentVal = document.getElementById("detailsPaymentStatus").value === "true";
                            handleStatusChange(selectedOrder._id, statusVal, paymentVal);
                          }}
                          className={styles.couponFormSubmitBtn}
                          style={{
                            marginTop: "0.5rem",
                            padding: "0.75rem 1.5rem",
                            fontSize: "0.85rem",
                            margin: 0
                          }}
                        >
                          <i className="fa-solid fa-floppy-disk"></i> Update Details
                        </button>
                      </div>
                    </div>

                  </div>

                </div>
              ) : (
                /* Order List Table */
                <div className={styles.plainSectionWrap}>
                  <div className={styles.sectionHeaderRow}>
                    <div className={styles.unifiedTitleGroup}>
                      <div className={`${styles.miniIconBadge} ${styles.iconAmber}`}>
                        <i className="fa-solid fa-truck-fast"></i>
                      </div>
                      <h3 className={styles.unifiedHeading}>All Orders</h3>
                      <span className={styles.countBadge}>{orderList.length} Orders</span>
                    </div>
                  </div>
                  <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead className={styles.tableHead}>
                      <tr>
                        <th className={styles.tableCell}>Order #</th>
                        <th className={styles.tableCell}>Customer</th>
                        <th className={styles.tableCell}>Grand Total</th>
                        <th className={styles.tableCell}>Method</th>
                        <th className={styles.tableCell}>Order Status</th>
                        <th className={styles.tableCell}>Payment</th>
                        <th className={styles.tableCell}>Placed On</th>
                        <th className={styles.tableCell}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orderList.map((order) => {
                        const orderDate = new Date(order.date).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric"
                        }) + ", " + new Date(order.date).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true
                        });
                        return (
                          <tr key={order._id} className={styles.tableRow}>
                            <td className={`${styles.tableCell} ${styles.whiteMono}`}>
                              STX-{order._id.substring(0, 8).toUpperCase()}
                            </td>
                            <td className={styles.tableCell}>
                              <div style={{ display: "flex", flexDirection: "column" }}>
                                <span className={styles.whiteNormal} style={{ fontWeight: "700" }}>
                                  {order.address.firstName} {order.address.lastName}
                                </span>
                                <span style={{ fontSize: "11px", color: "#71717a" }}>
                                  {order.address.phone}
                                </span>
                              </div>
                            </td>
                            <td className={`${styles.tableCell} ${styles.whiteNormal}`} style={{ fontWeight: "700" }}>
                              ₹{order.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                            </td>
                            <td className={styles.tableCell} style={{ textTransform: "uppercase", fontSize: "11px", fontWeight: "700" }}>
                              {order.paymentMethod}
                            </td>
                            <td className={styles.tableCell}>
                              <span 
                                className={styles.statusBadge}
                                style={{ 
                                  backgroundColor: 
                                    order.status === "Delivered" ? "rgba(16, 185, 129, 0.15)" : 
                                    order.status === "Cancelled" ? "rgba(239, 68, 68, 0.15)" : 
                                    order.status === "Order Placed" ? "rgba(245, 158, 11, 0.15)" : 
                                    "rgba(59, 130, 246, 0.15)",
                                  color: 
                                    order.status === "Delivered" ? "#10b981" : 
                                    order.status === "Cancelled" ? "#ef4444" : 
                                    order.status === "Order Placed" ? "#f59e0b" : 
                                    "#3b82f6",
                                  padding: "3px 8px",
                                  borderRadius: "4px"
                                }}
                              >
                                {order.status}
                              </span>
                            </td>
                            <td className={styles.tableCell}>
                              <span 
                                className={styles.statusBadge}
                                style={{ 
                                  backgroundColor: 
                                    order.payment ? "rgba(16, 185, 129, 0.15)" : "rgba(245, 158, 11, 0.15)",
                                  color: 
                                    order.payment ? "#10b981" : "#f59e0b",
                                  padding: "3px 8px",
                                  borderRadius: "4px"
                                }}
                              >
                                {order.payment ? "PAID" : "PENDING"}
                              </span>
                            </td>
                            <td className={styles.tableCell} style={{ fontSize: "11px" }}>
                              {orderDate}
                            </td>
                            <td className={styles.tableCell}>
                              <button
                                onClick={() => {
                                  setSelectedOrder(order);
                                }}
                                className={styles.couponEditBtn}
                                title="View & Fulfill Order"
                              >
                                <i className="fa-solid fa-truck-fast"></i>
                                Fulfill / Edit
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                </div>
              )}
            </div>
          )}

          {/* SUBSCRIBERS LIST */}
          {activeTab === "subscribers" && (
            <div className={styles.plainSectionWrap}>
              <div className={styles.sectionHeaderRow}>
                <div className={styles.unifiedTitleGroup}>
                  <div className={`${styles.miniIconBadge} ${styles.iconBlue}`}>
                    <i className="fa-solid fa-envelope-open-text"></i>
                  </div>
                  <h3 className={styles.unifiedHeading}>Newsletter Subscribers</h3>
                  <span className={styles.countBadge}>{subscribersList.length} Subscribers</span>
                </div>
              </div>

              {subscribersList.length === 0 ? (
                <p className={styles.emptyText}>No subscribers found</p>
              ) : (
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead className={styles.tableHead}>
                      <tr>
                        <th className={styles.tableCell}>Subscriber Email</th>
                        <th className={styles.tableCell}>Subscribed On</th>
                        <th className={styles.tableCell} style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subscribersList.map((sub) => {
                        const subDate = new Date(sub.date).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric"
                        }) + ", " + new Date(sub.date).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true
                        });
                        return (
                          <tr key={sub._id} className={styles.tableRow}>
                            <td className={`${styles.tableCell} ${styles.whiteNormal}`} style={{ fontWeight: "700" }}>
                              {sub.email}
                            </td>
                            <td className={styles.tableCell} style={{ color: "#ffffff" }}>
                              {subDate}
                            </td>
                            <td className={styles.tableCell} style={{ textAlign: "right" }}>
                              <button
                                onClick={() => handleRemoveSubscriber(sub._id)}
                                className={styles.couponDeleteBtn}
                                title="Remove Subscriber"
                              >
                                <i className="fa-solid fa-trash-can"></i>
                                Remove
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* SALES REPORTS & ANALYTICS */}
          {activeTab === "reports" && (() => {
            const paidOrders = orderList.filter(o => o.payment === true);
            const paidTransactionsCount = paidOrders.length;
            const paidRevenue = paidOrders.reduce((acc, o) => acc + o.amount, 0);
            const paidAOV = paidTransactionsCount > 0 ? Math.round(paidRevenue / paidTransactionsCount) : 0;
            
            // Best Selling Model calculation
            const salesMap = {};
            paidOrders.forEach(order => {
              order.items.forEach(item => {
                salesMap[item.name] = (salesMap[item.name] || 0) + item.quantity;
              });
            });
            let bestModel = "N/A";
            let maxQty = 0;
            Object.entries(salesMap).forEach(([name, qty]) => {
              if (qty > maxQty) {
                maxQty = qty;
                bestModel = name;
              }
            });

            // Top Brands by Volume calculation
            const brandSales = {};
            paidOrders.forEach(order => {
              order.items.forEach(item => {
                const brandName = item.brand || "StrideX";
                brandSales[brandName] = (brandSales[brandName] || 0) + item.quantity;
              });
            });
            const topBrands = Object.entries(brandSales)
              .map(([brand, qty]) => ({ brand, qty }))
              .sort((a, b) => b.qty - a.qty);

            return (
              <div className={styles.dashboardTab}>
                <div className={styles.sectionHeaderRow} style={{ marginBottom: 0 }}>
                  <div className={styles.unifiedTitleGroup}>
                    <div className={`${styles.miniIconBadge} ${styles.iconOrange}`}>
                      <i className="fa-solid fa-file-invoice-dollar"></i>
                    </div>
                    <h3 className={styles.unifiedHeading}>Performance Summary</h3>
                    <span className={styles.countBadge}>{paidOrders.length} Paid</span>
                  </div>
                </div>

                {/* Top Stats Cards */}
                <div className={styles.reportsStatsGrid}>
                  
                  {/* Paid Transactions Card */}
                  <div className={styles.categoryFormCard} style={{ padding: "1.25rem" }}>
                    <span style={{ fontSize: "0.7rem", color: "#a1a1aa", fontWeight: "800", textTransform: "uppercase", display: "block", marginBottom: "8px", letterSpacing: "0.5px" }}>
                      PAID TRANSACTIONS
                    </span>
                    <span style={{ fontSize: "2rem", fontWeight: "800", color: "#ffffff" }}>
                      {paidTransactionsCount}
                    </span>
                  </div>

                  {/* AOV Card */}
                  <div className={styles.categoryFormCard} style={{ padding: "1.25rem" }}>
                    <span style={{ fontSize: "0.7rem", color: "#a1a1aa", fontWeight: "800", textTransform: "uppercase", display: "block", marginBottom: "8px", letterSpacing: "0.5px" }}>
                      AVERAGE ORDER VALUE (AOV)
                    </span>
                    <span style={{ fontSize: "2rem", fontWeight: "800", color: "#f59e0b" }}>
                      ₹{paidAOV.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  {/* Best Seller Card */}
                  <div className={styles.categoryFormCard} style={{ padding: "1.25rem" }}>
                    <span style={{ fontSize: "0.7rem", color: "#a1a1aa", fontWeight: "800", textTransform: "uppercase", display: "block", marginBottom: "8px", letterSpacing: "0.5px" }}>
                      BEST SELLING MODEL
                    </span>
                    <span style={{ fontSize: "1.4rem", fontWeight: "800", color: "#10b981", display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: "4px" }}>
                      {maxQty > 0 ? `${bestModel} ` : "No sales yet"}
                      {maxQty > 0 && (
                        <span style={{ color: "#10b981", fontWeight: "500", fontSize: "1.2rem" }}>
                          ({maxQty} pairs)
                        </span>
                      )}
                    </span>
                  </div>

                </div>

                {/* Two-Column Details Grid */}
                <div className={styles.reportsDetailsGrid}>
                  
                  {/* Left Column - Transaction Ledger */}
                  <div className={styles.categoryTableCard}>
                    <h3 className={styles.chartTitle} style={{ margin: 0, marginBottom: "1.25rem" }}>
                      Transaction Ledger
                    </h3>
                    {paidOrders.length === 0 ? (
                      <p className={styles.emptyText}>No transactions recorded</p>
                    ) : (
                      <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                          <thead className={styles.tableHead}>
                            <tr>
                              <th className={styles.tableCell}>Order #</th>
                              <th className={styles.tableCell}>Customer</th>
                              <th className={styles.tableCell}>Date</th>
                              <th className={styles.tableCell}>Method</th>
                              <th className={styles.tableCell}>Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {paidOrders.map((order) => {
                              const orderDate = new Date(order.date).toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                year: "numeric"
                              }) + ", " + new Date(order.date).toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true
                              });

                              return (
                                <tr key={order._id} className={styles.tableRow}>
                                  <td className={`${styles.tableCell} ${styles.whiteMono}`}>
                                    STX-{order._id.substring(0, 8).toUpperCase()}
                                  </td>
                                  <td className={styles.tableCell} style={{ color: "#ffffff" }}>
                                    {order.address.firstName} {order.address.lastName}
                                  </td>
                                  <td className={styles.tableCell} style={{ fontSize: "11px", color: "#a1a1aa" }}>
                                    {orderDate}
                                  </td>
                                  <td className={styles.tableCell} style={{ textTransform: "uppercase", fontSize: "11px", color: "#ffffff", fontWeight: "700" }}>
                                    {order.paymentMethod}
                                  </td>
                                  <td className={`${styles.tableCell} ${styles.whiteNormal}`} style={{ fontWeight: "700" }}>
                                    ₹{order.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Right Column - Top Brands by Volume */}
                  <div className={styles.categoryTableCard}>
                    <h3 className={styles.chartTitle} style={{ margin: 0, marginBottom: "1.25rem" }}>
                      Top Brands by Volume
                    </h3>
                    {topBrands.length === 0 ? (
                      <p className={styles.emptyText}>No sales recorded</p>
                    ) : (
                      <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                          <thead className={styles.tableHead}>
                            <tr>
                              <th className={styles.tableCell}>Brand</th>
                              <th className={styles.tableCell}>Pairs Sold</th>
                            </tr>
                          </thead>
                          <tbody>
                            {topBrands.map((brandInfo, bIndex) => (
                              <tr key={bIndex} className={styles.tableRow}>
                                <td className={`${styles.tableCell} ${styles.whiteNormal}`} style={{ fontWeight: "700" }}>
                                  {brandInfo.brand}
                                </td>
                                <td className={styles.tableCell} style={{ color: "#ffffff", fontWeight: "600" }}>
                                  {brandInfo.qty} {brandInfo.qty === 1 ? "pair" : "pairs"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                </div>

              </div>
            );
          })()}

          {/* REVIEWS MANAGER */}
          {activeTab === "reviews" && (
            <div className={styles.plainSectionWrap}>
              <div className={styles.sectionHeaderRow}>
                <div className={styles.unifiedTitleGroup}>
                  <div className={`${styles.miniIconBadge} ${styles.iconEmerald}`}>
                    <i className="fa-solid fa-comments"></i>
                  </div>
                  <h3 className={styles.unifiedHeading}>Product Reviews</h3>
                  <span className={styles.countBadge}>{reviewsList.length} Reviews</span>
                </div>
              </div>

              {reviewsList.length === 0 ? (
                <p className={styles.emptyText}>No product reviews found</p>
              ) : (
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead className={styles.tableHead}>
                      <tr>
                        <th className={styles.tableCell}>Status</th>
                        <th className={styles.tableCell}>Product</th>
                        <th className={styles.tableCell}>Customer</th>
                        <th className={styles.tableCell}>Rating</th>
                        <th className={styles.tableCell}>Review Text</th>
                        <th className={styles.tableCell}>Date</th>
                        <th className={styles.tableCell}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reviewsList.map((review) => {
                        const reviewDate = new Date(review.date).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric"
                        });
                        
                        return (
                          <tr key={review._id} className={styles.tableRow}>
                            <td className={styles.tableCell}>
                              <span 
                                className={styles.statusBadge}
                                style={{ 
                                  backgroundColor: 
                                    review.status === "Approved" ? "rgba(16, 185, 129, 0.15)" : 
                                    review.status === "Rejected" ? "rgba(239, 68, 68, 0.15)" : 
                                    "rgba(245, 158, 11, 0.15)",
                                  color: 
                                    review.status === "Approved" ? "#10b981" : 
                                    review.status === "Rejected" ? "#ef4444" : 
                                    "#f59e0b",
                                  padding: "3px 8px",
                                  borderRadius: "4px"
                                }}
                              >
                                {review.status.toUpperCase()}
                              </span>
                            </td>
                            <td className={`${styles.tableCell} ${styles.whiteNormal}`} style={{ fontWeight: "700", color: "#f59e0b" }}>
                              {review.productName}
                            </td>
                            <td className={`${styles.tableCell} ${styles.whiteNormal}`} style={{ fontWeight: "700" }}>
                              {review.customerName}
                            </td>
                            <td className={`${styles.tableCell} ${styles.whiteNormal}`} style={{ fontWeight: "700" }}>
                              {review.rating}★
                            </td>
                            <td className={styles.tableCell} style={{ color: "#ffffff", maxWidth: "250px", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {review.comment}
                            </td>
                            <td className={styles.tableCell} style={{ color: "#ffffff" }}>
                              {reviewDate}
                            </td>
                            <td className={styles.tableCell}>
                              <div className={styles.couponActionsWrap}>
                                {review.status === "Approved" ? (
                                  <button
                                    onClick={() => handleUpdateReviewStatus(review._id, "Rejected")}
                                    className={styles.couponStatusBtn}
                                    style={{
                                      backgroundColor: "rgba(245, 158, 11, 0.12)",
                                      borderColor: "rgba(245, 158, 11, 0.35)",
                                      color: "#fbbf24",
                                      padding: "4px 10px",
                                      fontSize: "0.72rem"
                                    }}
                                    title="Reject Review"
                                  >
                                    <i className="fa-solid fa-ban"></i>
                                    Reject
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleUpdateReviewStatus(review._id, "Approved")}
                                    className={styles.couponStatusBtn}
                                    style={{
                                      backgroundColor: "rgba(16, 185, 129, 0.12)",
                                      borderColor: "rgba(16, 185, 129, 0.35)",
                                      color: "#34d399",
                                      padding: "4px 10px",
                                      fontSize: "0.72rem"
                                    }}
                                    title="Approve Review"
                                  >
                                    <i className="fa-solid fa-check"></i>
                                    Approve
                                  </button>
                                )}
                                <button
                                  onClick={() => handleDeleteReview(review._id)}
                                  className={styles.couponDeleteBtn}
                                  title="Delete Review"
                                >
                                  <i className="fa-solid fa-trash-can"></i>
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Reset User Password Modal */}
      {resetPwdUser && (
        <div className={styles.modalOverlay} onClick={closeResetPwdModal}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.unifiedTitleGroup}>
                <div className={`${styles.miniIconBadge} ${styles.iconAmber}`}>
                  <i className="fa-solid fa-key"></i>
                </div>
                <div>
                  <h3 className={styles.modalTitle}>Reset User Password</h3>
                  <p className={styles.modalSubtitle}>
                    {resetPwdUser.name} · {resetPwdUser.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={closeResetPwdModal}
                aria-label="Close modal"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className={styles.securityNote}>
              <i className="fa-solid fa-shield-halved"></i>
              <span>
                Passwords are securely encrypted using <strong>bcrypt</strong> and cannot be viewed in plain text. You can set a new password below.
              </span>
            </div>

            <form onSubmit={handleAdminResetPassword} className={styles.addForm}>
              <div className={styles.fieldWrapper}>
                <label className={styles.label}>New Password (min 8 chars)</label>
                <div className={styles.passwordFieldWrap}>
                  <input
                    required
                    type={showResetPwd ? "text" : "password"}
                    minLength={8}
                    placeholder="Enter new password"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    className={styles.inputField}
                    style={{ paddingRight: "2.75rem" }}
                  />
                  <button
                    type="button"
                    className={styles.modalEyeBtn}
                    onClick={() => setShowResetPwd((prev) => !prev)}
                    aria-label={showResetPwd ? "Hide password" : "Show password"}
                  >
                    <i className={showResetPwd ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}></i>
                  </button>
                </div>
              </div>

              <div className={styles.fieldWrapper}>
                <label className={styles.label}>Confirm New Password</label>
                <input
                  required
                  type={showResetPwd ? "text" : "password"}
                  minLength={8}
                  placeholder="Re-enter new password"
                  value={confirmUserPassword}
                  onChange={(e) => setConfirmUserPassword(e.target.value)}
                  className={styles.inputField}
                />
              </div>

              <div className={styles.helperBtnRow}>
                <button
                  type="button"
                  className={styles.helperBtn}
                  onClick={handleGenerateTempPassword}
                >
                  <i className="fa-solid fa-wand-magic-sparkles"></i> Generate Strong Password
                </button>
                {newUserPassword && (
                  <button
                    type="button"
                    className={styles.helperBtn}
                    onClick={handleCopyTempPassword}
                  >
                    <i className="fa-regular fa-copy"></i> Copy
                  </button>
                )}
              </div>

              <div className={styles.formActionBar}>
                <button
                  type="submit"
                  className={styles.couponFormSubmitBtn}
                  disabled={isResettingPwd}
                >
                  <i className="fa-solid fa-floppy-disk"></i>
                  {isResettingPwd ? "Updating..." : "Update Password"}
                </button>
                <button
                  type="button"
                  className={styles.couponFormCancelBtn}
                  onClick={closeResetPwdModal}
                  disabled={isResettingPwd}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
