import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Home from "./Pages/Home/Home";
import Collection from "./Pages/Collection/Collection";
import About from "./Pages/About/About";
import Contact from "./Components/Contact/Contact";
import Product from "./Pages/Product/Product";
import Cart from "./Pages/Cart/Cart";
import Login from "./Pages/Login/Login";
import PlaceOrder from "./Pages/PlaceOrder/PlaceOrder";
import Order from "./Pages/Order/Order";
import AdminDashboard from "./Pages/Admin/AdminDashboard";
import MyAccount from "./Pages/MyAccount/MyAccount";
import Navbar from "./Components/Navbar/Navbar";
import Footer from "./Components/Footer/Footer";
import ScrollToTop from "./Components/ScrollToTop/ScrollToTop";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const App = () => {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith("/admin");

  return (
    <div>
      <ScrollToTop />
      <ToastContainer position="bottom-right" autoClose={3000} theme="dark" />
      {!isAdminPath && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/collection" element={<Collection />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/product/:productId" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="place-order" element={<PlaceOrder />} />
        <Route path="order" element={<Order />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/my-account" element={<MyAccount />} />
      </Routes>
      {!isAdminPath && <Footer />}
    </div>
  );
};

export default App;
