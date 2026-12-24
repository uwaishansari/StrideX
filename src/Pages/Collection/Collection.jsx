import React, { useContext, useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";
import styles from "./Collection.module.css";
import Title from "../../Components/Title/Title";
import ProductItems from "../../Components/ProductItems/ProductItems";

const Collection = () => {
  const { products, categories } = useContext(ShopContext);
  const [filterProducts, setFilterProducts] = useState([]);
  const [gender, setGender] = useState([]);
  const [category, setCategory] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [search, setSearch] = useState("");
  const [sortType, setSortType] = useState("relevant");
  const [showFilters, setShowFilters] = useState(false);

  const allBrands = products 
    ? [...new Set(products.map((p) => p.brand))].filter(Boolean).sort() 
    : [];

  const location = useLocation();
  const searchInputRef = useRef(null);
  const lastKeyRef = useRef("");

  useEffect(() => {
    if (location.key === lastKeyRef.current) return;
    lastKeyRef.current = location.key;

    if (location.state?.focusSearch) {
      if (searchInputRef.current) {
        searchInputRef.current.focus();
        searchInputRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
    if (location.state?.brand) {
      setSelectedBrands([location.state.brand]);
    } else {
      setSelectedBrands([]);
    }
    if (location.state?.category) {
      setCategory([location.state.category]);
    } else {
      setCategory([]);
    }
    if (location.state?.search !== undefined) {
      setSearch(location.state.search);
    } else {
      setSearch("");
    }
  }, [location]);

  const toggleGender = (e) => {
    const val = e.target.value;
    if (gender.includes(val)) {
      setGender((prev) => prev.filter((item) => item !== val));
    } else {
      setGender((prev) => [...prev, val]);
    }
  };

  const toggleCategory = (e) => {
    const val = e.target.value;
    if (category.includes(val)) {
      setCategory((prev) => prev.filter((item) => item !== val));
    } else {
      setCategory((prev) => [...prev, val]);
    }
  };

  const toggleBrand = (e) => {
    const val = e.target.value;
    if (selectedBrands.includes(val)) {
      setSelectedBrands((prev) => prev.filter((item) => item !== val));
    } else {
      setSelectedBrands((prev) => [...prev, val]);
    }
  };

  const resetAllFilters = () => {
    setGender([]);
    setCategory([]);
    setSelectedBrands([]);
    setSearch("");
    setSortType("relevant");
  };

  const applyFilter = () => {
    let productsCopy = products ? products.slice() : [];

    // Search filter
    if (search) {
      productsCopy = productsCopy.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        (item.brand && item.brand.toLowerCase().includes(search.toLowerCase()))
      );
    }

    // Gender filter
    if (gender.length > 0) {
      productsCopy = productsCopy.filter((item) =>
        gender.includes(item.gender),
      );
    }

    // Category filter
    if (category.length > 0) {
      productsCopy = productsCopy.filter((item) =>
        category.includes(item.category),
      );
    }

    // Brand filter
    if (selectedBrands.length > 0) {
      productsCopy = productsCopy.filter((item) =>
        selectedBrands.includes(item.brand),
      );
    }

    // Sorting logic
    if (sortType === "low-high") {
      productsCopy.sort((a, b) => a.price - b.price);
    } else if (sortType === "high-low") {
      productsCopy.sort((a, b) => b.price - a.price);
    }

    setFilterProducts(productsCopy);
  };

  useEffect(() => {
    applyFilter();
    // Scroll to top of the page smoothly if the user is scrolled down,
    // ensuring they are not left stranded looking at the footer when height changes
    if (window.scrollY > 200) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [gender, category, selectedBrands, search, sortType, products]);

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        {/* Left Sidebar */}
        <aside className={styles.filter}>
          <div className={styles.header}>
            <button
              type="button"
              className={styles.filterToggleBtn}
              onClick={() => setShowFilters((prev) => !prev)}
              aria-expanded={showFilters}
            >
              <span>Filters</span>
              <i className={`fa-solid ${showFilters ? "fa-chevron-up" : "fa-chevron-down"} ${styles.filterChevron}`}></i>
            </button>
            <button type="button" className={styles.resetBtn} onClick={resetAllFilters}>Reset All</button>
          </div>

          <div className={`${styles.filterBody} ${showFilters ? styles.filterBodyOpen : ""}`}>
          <div className={styles.filterSec}>
            <div className={styles.search}>
              <h4>Search</h4>
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search shoes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className={styles.gender}>
              <h4>Gender</h4>

              <label>
                <input
                  type="checkbox"
                  value={"Men"}
                  checked={gender.includes("Men")}
                  onChange={toggleGender}
                />{" "}
                Men
              </label>

              <label>
                <input
                  type="checkbox"
                  value={"Women"}
                  checked={gender.includes("Women")}
                  onChange={toggleGender}
                />{" "}
                Women
              </label>
            </div>
          </div>

          <div className={styles.category}>
            <h4>Category</h4>

            {categories && categories.length > 0 ? (
              categories.filter((cat) => cat.isActive !== false).map((cat) => (
                <label key={cat._id}>
                  <input
                    type="checkbox"
                    value={cat.name}
                    checked={category.includes(cat.name)}
                    onChange={toggleCategory}
                  />{" "}
                  {cat.name}
                </label>
              ))
            ) : (
              <>
                <label>
                  <input
                    type="checkbox"
                    value={"Running"}
                    checked={category.includes("Running")}
                    onChange={toggleCategory}
                  />{" "}
                  Running
                </label>
                <label>
                  <input
                    type="checkbox"
                    value={"Casual"}
                    checked={category.includes("Casual")}
                    onChange={toggleCategory}
                  />{" "}
                  Casual
                </label>
                <label>
                  <input
                    type="checkbox"
                    value={"Training"}
                    checked={category.includes("Training")}
                    onChange={toggleCategory}
                  />{" "}
                  Training
                </label>
                <label>
                  <input
                    type="checkbox"
                    value={"Walking"}
                    checked={category.includes("Walking")}
                    onChange={toggleCategory}
                  />{" "}
                  Walking
                </label>
              </>
            )}
          </div>

          <div className={styles.brand}>
            <h4>Brand</h4>
            {allBrands.slice(0, showAllBrands ? allBrands.length : 5).map((brandName) => (
              <label key={brandName}>
                <input
                  type="checkbox"
                  value={brandName}
                  checked={selectedBrands.includes(brandName)}
                  onChange={toggleBrand}
                />{" "}
                {brandName}
              </label>
            ))}
            {allBrands.length > 5 && (
              <button
                type="button"
                className={styles.moreBtn}
                onClick={() => setShowAllBrands(!showAllBrands)}
              >
                {showAllBrands ? "- Show Less" : `+ More Brands (${allBrands.length - 5})`}
              </button>
            )}
          </div>
          </div>
        </aside>

        {/* Right Products */}
        <div className={styles.products}>
          {/* Top bar */}
          <div className={styles.productContent}>
            <Title text1="ALL" text2="COLLECTION" />

            <div className={styles.sortSection}>
              <label>Sort by :</label>

              <select
                className={styles.sortSelect}
                value={sortType}
                onChange={(e) => setSortType(e.target.value)}
              >
                <option value="relevant">Relevant</option>
                <option value="low-high">Low to High</option>
                <option value="high-low">High to Low</option>
              </select>
            </div>
          </div>

          {/* Product grid */}
          <div className={styles.productGrid}>
            <div className={styles.allProducts}>
              {filterProducts.length === 0 ? (
                <div className={styles.noProducts}>
                  <i className="fa-solid fa-box-open" style={{ fontSize: "2rem", marginBottom: "1rem", color: "#71717a" }}></i>
                  <p>No Products Found matching your filters.</p>
                </div>
              ) : (
                filterProducts.map((item, index) => (
                  <ProductItems
                    key={index}
                    id={item.id}
                    image={item.images}
                    name={item.name}
                    price={item.price}
                    brand={item.brand}
                    category={item.category}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Collection;
