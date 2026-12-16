import React from "react";
import Hero from "../../Components/Hero/Hero";
import LatestCollection from "../../Components/LatestCollection/LatestCollection";
import ShopByBrand from "../../Components/ShopByBrand/ShopByBrand";
import BestSeller from "../../Components/BestSeller/BestSeller";
import OurPolicy from "../../Components/OurPolicy/OurPolicy";
import NewsLwtterBox from "../../Components/NewsLetterBox/NewsLetterBox";

const Home = () => {
  return (
    <div>
      <Hero />
      <ShopByBrand />
      <LatestCollection />
      <BestSeller />
      <OurPolicy />
      <NewsLwtterBox />
    </div>
  );
};

export default Home;
