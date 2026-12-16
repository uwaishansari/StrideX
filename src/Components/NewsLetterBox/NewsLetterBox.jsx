import React, { useContext, useState } from "react";
import styles from "./NewsLetterBox.module.css";
import { ShopContext } from "../../Context/ShopContext";
import { toast } from "react-toastify";

const NewsLetterBox = () => {
  const { backendUrl } = useContext(ShopContext);
  const [email, setEmail] = useState("");

  const onSubmitHandller = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch(`${backendUrl}/api/subscriber/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (data.success) {
        toast.success(data.message);
        setEmail("");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Subscription Error:", error);
      toast.error("Something went wrong");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.box}>
        <div className={styles.content}>
          <p className={styles.heading}>
            <span>Subscribe now</span> & get 20% off
          </p>
          <p>
            Subscribe today for 20% off and be the first to discover new
            collections and special deals.
          </p>

          <form onSubmit={onSubmitHandller}>
            <input 
              type="email" 
              placeholder="Your email address" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
            <button type="submit">Subscribe</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NewsLetterBox;
