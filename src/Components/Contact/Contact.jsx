import React, { useState } from "react";
import Title from "../Title/Title";
import { toast } from "react-toastify";
import styles from "./Contect.module.css";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.warning("Please fill out all required fields.");
      return;
    }
    toast.success("Thank you! Your message has been sent successfully.");
    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.titleSection}>
        <Title text1="CONTACT" text2="US" />
      </div>

      <div className={styles.contentGrid}>
        {/* Contact Info and Careers */}
        <div className={styles.infoColumn}>
          <div className={styles.infoCard}>
            <h3>Our Store</h3>
            <div className={styles.infoItem}>
              <i className="fa-solid fa-location-dot"></i>
              <div>
                <p className={styles.infoLabel}>Address</p>
                <p className={styles.infoValue}>123 StrideX Towers, Fashion Boulevard, Mumbai, India</p>
              </div>
            </div>

            <div className={styles.infoItem}>
              <i className="fa-solid fa-phone"></i>
              <div>
                <p className={styles.infoLabel}>Phone</p>
                <p className={styles.infoValue}>+91 98765 43210</p>
              </div>
            </div>

            <div className={styles.infoItem}>
              <i className="fa-solid fa-envelope"></i>
              <div>
                <p className={styles.infoLabel}>Email</p>
                <p className={styles.infoValue}>support@stridex.com</p>
              </div>
            </div>
          </div>

          <div className={styles.infoCard} style={{ marginTop: "24px" }}>
            <h3>Careers at StrideX</h3>
            <p className={styles.careersText}>
              Learn more about our teams and open positions. Join a team passionate about innovating athletic footwear.
            </p>
            <button className={styles.exploreBtn} onClick={() => toast.info("No active openings at the moment. Check back soon!")}>
              Explore Openings
            </button>
          </div>
        </div>

        {/* Contact Form */}
        <div className={styles.formColumn}>
          <form onSubmit={handleSubmit} className={styles.contactForm}>
            <h3>Send us a Message</h3>
            
            <div className={styles.formGroup}>
              <label htmlFor="name">Full Name *</label>
              <input
                required
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                className={styles.inputField}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="email">Email Address *</label>
              <input
                required
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@example.com"
                className={styles.inputField}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="subject">Subject</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="How can we help?"
                className={styles.inputField}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="message">Message *</label>
              <textarea
                required
                rows={5}
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                className={styles.textareaField}
              />
            </div>

            <button type="submit" className={styles.submitBtn}>
              SEND MESSAGE
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
