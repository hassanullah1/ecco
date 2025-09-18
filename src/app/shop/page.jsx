"use client";
import FooterOne from "@/components/FooterOne";
import HeaderOne from "@/components/HeaderOne";
import ShippingOne from "@/components/ShippingOne";
import ShopSection from "@/components/shop/ShopSection";
import ColorInit from "@/helper/ColorInit";
import Preloader from "@/helper/Preloader";
import ScrollToTopInit from "@/helper/ScrollToTopInit";
import { useState } from "react";


const page = () => {

  const [category, setCategory] = useState(0)

  console.log(category)
  return (
    <>
      {/* ColorInit */}
      <ColorInit color={false} />

      {/* ScrollToTop */}
      <ScrollToTopInit color='#299E60' />

      {/* Preloader */}
      <Preloader />
      <HeaderOne  setCategory={setCategory} />

    

      {/* ShopSection */}
      <ShopSection  category = {category}/>

      {/* ShippingTwo */}
      <ShippingOne />

      {/* FooterTwo */}
      <FooterOne />
    </>
  );
};

export default page;
