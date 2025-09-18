import BannerOne from "@/components/BannerOne";
import BestSellsOne from "@/components/BestSellsOne";
import BottomFooter from "@/components/BottomFooter";

import DeliveryOne from "@/components/DeliveryOne";
import FeatureOne from "@/components/FeatureOne";

import FooterOne from "@/components/FooterOne";
import HeaderOne from "@/components/HeaderOne";
import NewArrivalOne from "@/components/NewArrivalOne";

import ProductListOne from "@/components/Products/ProductListOne";

import RecommendedOne from "@/components/RecommendedOne";
import ShippingOne from "@/components/ShippingOne";

import ColorInit from "@/helper/ColorInit";
import Preloader from "@/helper/Preloader";
import ScrollToTopInit from "@/helper/ScrollToTopInit";

export const metadata = {
  title: "MarketPro ",
  description: "my econ app",
};

const page = () => {
  return (
    <>
      {/* Preloader */}
      <Preloader />

      {/* ScrollToTop */}
      <ScrollToTopInit color="#299E60" />

      {/* ColorInit */}
      <ColorInit color={false} />

      {/* HeaderOne */}
      <HeaderOne />

      {/* BannerOne */}
      <BannerOne />

      {/* FeatureOne */}
      <FeatureOne />

 

      {/* ProductListOne */}
      <ProductListOne />

      {/* OfferOne */}
      {/* <OfferOne /> */}

      {/* RecommendedOne */}
      <RecommendedOne />

      {/* HotDealsOne */}
      {/* <HotDealsOne /> */}

      {/* TopVendorsOne */}
      {/* <TopVendorsOne /> */}

      {/* BestSellsOne */}
      <BestSellsOne />

      {/* DeliveryOne */}
      <DeliveryOne />

      {/* NewArrivalOne */}
      <NewArrivalOne />

      {/* ShippingOne */}
      <ShippingOne />

      {/* NewsletterOne */}
      {/* <NewsletterOne /> */}

      {/* FooterOne */}
      <FooterOne />

      {/* BottomFooter */}
      <BottomFooter />
    </>
  );
};

export default page;
