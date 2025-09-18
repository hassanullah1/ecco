"use client";
import React, { useEffect, useState } from "react";
import { useContext } from "react";
import { LanguageContext } from "../context/LanguageContext";
import Link from "next/link";
import { usePathname } from "next/navigation";
import query from "jquery";

const HeaderOne = ({ setCategory }) => {
  let pathname = usePathname();
  const [scroll, setScroll] = useState(false);
  const { t, language, setLanguage } = useContext(LanguageContext);
  const [categories, setCategories] = useState([]);
  const [isRTL, setIsRTL] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("/api/categories");
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
        // fallback data...
      }
    };

    fetchCategories();
  }, []);

  // Handle RTL layout changes
  useEffect(() => {
    setIsRTL(language === "ps" || language === "pa");

    // Update document direction for RTL languages
    if (language === "ps" || language === "pa") {
      document.documentElement.dir = "rtl";
    } else {
      document.documentElement.dir = "ltr";
    }
  }, [language]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleScroll = () => {
        setScroll(window.pageYOffset > 150);
      };

      window.addEventListener("scroll", handleScroll);

      // Initialize Select2 with RTL support
      const selectElement = query(".js-example-basic-single");
      selectElement.select2({
        dir: isRTL ? "rtl" : "ltr",
      });

      return () => {
        window.removeEventListener("scroll", handleScroll);
        if (selectElement.data("select2")) {
          selectElement.select2("destroy");
        }
      };
    }
  }, [isRTL]);

  // Set the default language
  const [selectedLanguage, setSelectedLanguage] = useState("Eng");
  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setSelectedLanguage(
      lang === "en" ? "Eng" : lang === "ps" ? "پښتو" : "فارسي"
    );
  };

  // Set the default currency

  // Mobile menu support
  const [menuActive, setMenuActive] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);
  const handleMenuClick = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };
  const handleMenuToggle = () => {
    setMenuActive(!menuActive);
  };

  // Search control support
  const [activeSearch, setActiveSearch] = useState(false);
  const handleSearchToggle = () => {
    setActiveSearch(!activeSearch);
  };

  // category control support
  const [activeCategory, setActiveCategory] = useState(false);
  const handleCategoryToggle = () => {
    setActiveCategory(!activeCategory);
  };
  const [activeIndexCat, setActiveIndexCat] = useState(null);

  const handleParentClick = (index, category) => {
    setActiveIndexCat(activeIndexCat === index ? null : index);
    setCategory(category.id);
  };

  const handleChildClick = (index, item) => {
    setCategory(item.id);
  };

  // RTL class helper
  const rtlClass = isRTL ? "rtl-layout" : "";

  return (
    <>
      <div className="overlay" />
      <div
        className={`side-overlay ${
          (menuActive || activeCategory) && "show"
        } ${rtlClass}`}
      />
      {/* ==================== Search Box Start Here ==================== */}
      <form
        action="#"
        className={`search-box ${activeSearch && "active"} ${rtlClass}`}
      >
        <button
          onClick={handleSearchToggle}
          type="button"
          className="search-box__close position-absolute inset-block-start-0 inset-inline-end-0 m-16 w-48 h-48 border border-gray-100 rounded-circle flex-center text-white hover-text-gray-800 hover-bg-white text-2xl transition-1"
        >
          <i className="ph ph-x" />
        </button>
        <div className="container">
          <div className="position-relative">
            <input
              type="text"
              className={`form-control py-16 px-24 text-xl rounded-pill ${
                isRTL ? "pe-16 ps-64" : "pe-64 ps-16"
              }`}
              placeholder={
                t("searchPlaceholder") || "Search for a product or brand"
              }
            />
            <button
              type="submit"
              className={`w-48 h-48 bg-main-600 rounded-circle flex-center text-xl text-white position-absolute top-50 translate-middle-y ${
                isRTL ? "inset-inline-start-0 ms-8" : "inset-inline-end-0 me-8"
              }`}
            >
              <i className="ph ph-magnifying-glass" />
            </button>
          </div>
        </div>
      </form>

      {/* ==================== Mobile Menu Start Here ==================== */}
      <div
        className={`mobile-menu scroll-sm d-lg-none d-block ${
          menuActive && "active"
        } ${rtlClass}`}
      >
        <button
          onClick={() => {
            handleMenuToggle();
            setActiveIndex(null);
          }}
          type="button"
          className="close-button"
        >
          <i className="ph ph-x" />{" "}
        </button>
        <div className="mobile-menu__inner">
          <Link href="/" className="mobile-menu__logo">
            <img src="assets/images/logo/logo.png" alt="Logo" />
          </Link>
          <div className="mobile-menu__menu">
            {/* Nav Menu Start */}
            <ul className={`nav-menu flex-align nav-menu--mobile ${rtlClass}`}>
              {/* Home Menu */}
              <li className="on-hover-item nav-menu__item">
                <Link href="/" className="nav-menu__link">
                  {t("home")}
                </Link>
              </li>

              {/* Shop Menu */}
              <li
                onClick={() => handleMenuClick(1)}
                className={`on-hover-item nav-menu__item has-submenu ${
                  activeIndex === 1 ? "d-block" : ""
                }`}
              >
                <Link href="#" className="nav-menu__link">
                  {t("header.shop")}
                </Link>
                <ul
                  className={`on-hover-dropdown common-dropdown nav-submenu scroll-sm ${
                    activeIndex === 1 ? "open" : ""
                  } ${rtlClass}`}
                >
                  <li className="common-dropdown__item nav-submenu__item">
                    <Link
                      href="/shop"
                      className="common-dropdown__link nav-submenu__link hover-bg-neutral-100"
                      onClick={() => setActiveIndex(null)}
                    >
                      {" "}
                      {t("header.shop")}
                    </Link>
                  </li>
                  <li className="common-dropdown__item nav-submenu__item">
                    <Link
                      href="/product-details"
                      className="common-dropdown__link nav-submenu__link hover-bg-neutral-100"
                      onClick={() => setActiveIndex(null)}
                    >
                      {" "}
                      {t("header.shopDetails")}
                    </Link>
                  </li>
                </ul>
              </li>

              {/* Pages Menu */}
              <li
                onClick={() => handleMenuClick(2)}
                className={`on-hover-item nav-menu__item has-submenu ${
                  activeIndex === 2 ? "d-block" : ""
                }`}
              >
                <span className="badge-notification bg-warning-600 text-white text-sm py-2 px-8 rounded-4">
                  {t("header.new")}
                </span>
                <Link href="#" className="nav-menu__link">
                  {t("header.pages")}
                </Link>
                <ul
                  className={`on-hover-dropdown common-dropdown nav-submenu scroll-sm ${
                    activeIndex === 2 ? "open" : ""
                  } ${rtlClass}`}
                >
                  <li className="common-dropdown__item nav-submenu__item">
                    <Link
                      href="/cart"
                      className="common-dropdown__link nav-submenu__link hover-bg-neutral-100"
                      onClick={() => setActiveIndex(null)}
                    >
                      {" "}
                      {t("header.cart")}
                    </Link>
                  </li>
                  <li className="common-dropdown__item nav-submenu__item">
                    <Link
                      href="/wishlist"
                      className="common-dropdown__link nav-submenu__link hover-bg-neutral-100"
                      onClick={() => setActiveIndex(null)}
                    >
                      {t("header.wishlist")}
                    </Link>
                  </li>
                  <li className="common-dropdown__item nav-submenu__item">
                    <Link
                      href="/checkout"
                      className="common-dropdown__link nav-submenu__link hover-bg-neutral-100"
                      onClick={() => setActiveIndex(null)}
                    >
                      {" "}
                      {t("header.checkout")}
                    </Link>
                  </li>
                </ul>
              </li>

              {/* Blog Menu */}
              <li
                onClick={() => handleMenuClick(4)}
                className={`on-hover-item nav-menu__item has-submenu ${
                  activeIndex === 4 ? "d-block" : ""
                }`}
              >
                <Link href="#" className="nav-menu__link">
                  {t("header.blog")}
                </Link>
                <ul
                  className={`on-hover-dropdown common-dropdown nav-submenu scroll-sm ${
                    activeIndex === 4 ? "open" : ""
                  } ${rtlClass}`}
                >
                  <li className="common-dropdown__item nav-submenu__item">
                    <Link
                      href="/blog"
                      className="common-dropdown__link nav-submenu__link hover-bg-neutral-100"
                      onClick={() => setActiveIndex(null)}
                    >
                      {" "}
                      {t("blog")}
                    </Link>
                  </li>
                  <li className="common-dropdown__item nav-submenu__item">
                    <Link
                      href="/blog-details"
                      className="common-dropdown__link nav-submenu__link hover-bg-neutral-100"
                      onClick={() => setActiveIndex(null)}
                    >
                      {t("header.blogDetails")}
                    </Link>
                  </li>
                </ul>
              </li>

              {/* Contact Us Menu */}
              <li className="nav-menu__item">
                <Link
                  href="/contact"
                  className="nav-menu__link"
                  onClick={() => setActiveIndex(null)}
                >
                  {t("header.contactUs")}
                </Link>
              </li>
            </ul>
            {/* Nav Menu End */}
          </div>
        </div>
      </div>
      {/* ==================== Mobile Menu End Here ==================== */}
      {/* ======================= Middle Top Start ========================= */}
      <div className={`header-top bg-main-600 flex-between ${rtlClass}`}>
        <div className="container container-lg">
          <div className="flex-between flex-wrap gap-8">
            <ul className="flex-align flex-wrap d-none d-md-flex">
              <li className="border-right-item">
                <Link
                  href="#"
                  className="text-white text-sm hover-text-decoration-underline"
                >
                  {t("header.aboutUs")}
                </Link>
              </li>
              <li className="border-right-item">
                <Link
                  href="#"
                  className="text-white text-sm hover-text-decoration-underline"
                >
                  {t("freeDelivery")}
                </Link>
              </li>
              <li className="border-right-item">
                <Link
                  href="#"
                  className="text-white text-sm hover-text-decoration-underline"
                >
                  {t("returnsPolicy")}
                </Link>
              </li>
            </ul>
            <ul
              className={`header-top__right flex-align flex-wrap ${rtlClass}`}
            >
              <li className="on-hover-item border-right-item border-right-item-sm-space has-submenu arrow-white">
                <Link href="#" className="text-white text-sm py-8">
                  {t("header.helpCenter")}
                </Link>
                <ul
                  className={`on-hover-dropdown common-dropdown common-dropdown--sm max-h-200 scroll-sm px-0 py-8 ${rtlClass}`}
                >
                  <li className="nav-submenu__item">
                    <Link
                      href="#"
                      className="nav-submenu__link hover-bg-gray-100 text-gray-500 text-xs py-6 px-16 flex-align gap-8 rounded-0"
                    >
                      <span className="text-sm d-flex">
                        <i className="ph ph-headset" />
                      </span>
                      {t("header.callCenter")}
                    </Link>
                  </li>
                  <li className="nav-submenu__item">
                    <Link
                      href="#"
                      className="nav-submenu__link hover-bg-gray-100 text-gray-500 text-xs py-6 px-16 flex-align gap-8 rounded-0"
                    >
                      <span className="text-sm d-flex">
                        <i className="ph ph-chat-circle-dots" />
                      </span>
                      {t("header.liveChat")}
                    </Link>
                  </li>
                </ul>
              </li>
              <li className="on-hover-item border-right-item border-right-item-sm-space has-submenu arrow-white">
                {/* Display the selected language here */}
                <Link
                  href="#"
                  className="selected-text text-white text-sm py-8"
                >
                  {selectedLanguage}
                </Link>
                <ul
                  className={`selectable-text-list on-hover-dropdown common-dropdown common-dropdown--sm max-h-200 scroll-sm px-0 py-8 ${rtlClass}`}
                >
                  <li>
                    <Link
                      href="#"
                      className="hover-bg-gray-100 text-gray-500 text-xs py-6 px-16 flex-align gap-8 rounded-0"
                      onClick={() => handleLanguageChange("en")}
                    >
                      <img
                        src="assets/images/thumbs/flag1.png"
                        alt=""
                        className="w-16 h-12 rounded-4 border border-gray-100"
                      />
                      English
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="#"
                      className="hover-bg-gray-100 text-gray-500 text-xs py-6 px-16 flex-align gap-8 rounded-0"
                      onClick={() => handleLanguageChange("ps")}
                    >
                      <img
                        src="assets/images/thumbs/flag2.png"
                        alt=""
                        className="w-16 h-12 rounded-4 border border-gray-100"
                      />
                      پښتو
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="#"
                      className="hover-bg-gray-100 text-gray-500 text-xs py-6 px-16 flex-align gap-8 rounded-0"
                      onClick={() => handleLanguageChange("pa")}
                    >
                      <img
                        src="assets/images/thumbs/flag3.png"
                        alt=""
                        className="w-16 h-12 rounded-4 border border-gray-100"
                      />
                      فارسي
                    </Link>
                  </li>
                </ul>
              </li>

              <li className="border-right-item">
                <Link
                  href="/account"
                  className="text-white text-sm py-8 flex-align gap-6"
                >
                  <span className="icon text-md d-flex">
                    {" "}
                    <i className="ph ph-user-circle" />{" "}
                  </span>
                  <span className="hover-text-decoration-underline">
                    {t("header.myAccount")}
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ======================= Middle Header Start ========================= */}
      <header
        className={`header-middle bg-color-one border-bottom border-gray-100 ${rtlClass}`}
      >
        <div className="container container-lg">
          <nav className="header-inner flex-between">
            {/* Logo Start */}
            <div className="logo">
              <Link href="/" className="link">
                <img src="assets/images/logo/logo.png" alt="Logo" />
              </Link>
            </div>
            {/* Logo End  */}
            {/* form location Start */}
            <form
              action="#"
              className="flex-align flex-wrap form-location-wrapper"
            >
              <div className="search-category d-flex h-48 select-border-end-0 radius-end-0 search-form d-sm-flex d-none">
                <select
                  defaultValue={0}
                  className="js-example-basic-single border border-gray-200 border-end-0"
                  name="state"
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value={0}>{t("allCategories")}</option>
                  {categories.map((category) => (
                    <>
                      <option key={`parent-${category.id}`} value={category.id}>
                        {category.title}
                      </option>
                      {category.items.map((sub) => (
                        <option key={`child-${sub.id}`} value={sub.id}>
                          {"-- " + sub.title} {/* Indent subcategories */}
                        </option>
                      ))}
                    </>
                  ))}
                </select>

                <div className="search-form__wrapper position-relative">
                  <input
                    type="text"
                    className={`search-form__input common-input py-13 ${
                      isRTL ? "pe-16 ps-44" : "ps-16 pe-44"
                    } rounded-end-pill`}
                    placeholder={
                      t("searchPlaceholder") || "Search for a product or brand"
                    }
                  />
                  <button
                    type="submit"
                    className={`w-32 h-32 bg-main-600 rounded-circle flex-center text-xl text-white position-absolute top-50 translate-middle-y ${
                      isRTL
                        ? "inset-inline-start-0 ms-8"
                        : "inset-inline-end-0 me-8"
                    }`}
                  >
                    <i className="ph ph-magnifying-glass" />
                  </button>
                </div>
              </div>
            </form>
            {/* form location start */}
            {/* Header Middle Right start */}
            <div className="header-right flex-align d-lg-block d-none">
              <div className="flex-align flex-wrap gap-12">
                <button
                  type="button"
                  className="search-icon flex-align d-lg-none d-flex gap-4 item-hover"
                >
                  <span className="text-2xl text-gray-700 d-flex position-relative item-hover__text">
                    <i className="ph ph-magnifying-glass" />
                  </span>
                </button>
                <Link href="/wishlist" className="flex-align gap-4 item-hover">
                  <span className="text-2xl text-gray-700 d-flex position-relative me-6 mt-6 item-hover__text">
                    <i className="ph ph-heart" />
                    <span className="w-16 h-16 flex-center rounded-circle bg-main-600 text-white text-xs position-absolute top-n6 end-n4">
                      2
                    </span>
                  </span>
                  <span className="text-md text-gray-500 item-hover__text d-none d-lg-flex">
                    {t("header.wishlist")}
                  </span>
                </Link>
                <Link href="/cart" className="flex-align gap-4 item-hover">
                  <span className="text-2xl text-gray-700 d-flex position-relative me-6 mt-6 item-hover__text">
                    <i className="ph ph-shopping-cart-simple" />
                    <span className="w-16 h-16 flex-center rounded-circle bg-main-600 text-white text-xs position-absolute top-n6 end-n4">
                      2
                    </span>
                  </span>
                  <span className="text-md text-gray-500 item-hover__text d-none d-lg-flex">
                    {t("header.cart")}
                  </span>
                </Link>
              </div>
            </div>
            {/* Header Middle Right End  */}
          </nav>
        </div>
      </header>
      {/* ======================= Middle Header End ========================= */}
      {/* ==================== Header Start Here ==================== */}
      <header
        className={`header bg-white border-bottom border-gray-100 ${
          scroll && "fixed-header"
        } ${rtlClass}`}
      >
        <div className="container container-lg">
          <nav className="header-inner d-flex justify-content-between gap-8">
            <div className="flex-align menu-category-wrapper">
              {/* Category Dropdown Start */}
              <div className="category on-hover-item">
                <button
                  onClick={handleCategoryToggle}
                  type="button"
                  className="category__button flex-align gap-8 fw-medium p-16 border-end border-start border-gray-100 text-heading"
                >
                  <span className="icon text-2xl d-xs-flex d-none">
                    <i className="ph ph-dots-nine" />
                  </span>
                  <span className="d-sm-flex d-none">{t("allCategories")}</span>
                  <span className="arrow-icon text-xl d-flex">
                    <i className="ph ph-caret-down" />
                  </span>
                </button>
                <div
                  className={`responsive-dropdown cat on-hover-dropdown common-dropdown nav-submenu p-0 submenus-submenu-wrapper ${
                    activeCategory && "active"
                  } ${rtlClass}`}
                >
                  <button
                    onClick={() => {
                      handleCategoryToggle();
                      setActiveIndexCat(null);
                    }}
                    type="button"
                    className="close-responsive-dropdown rounded-circle text-xl position-absolute inset-inline-end-0 inset-block-start-0 mt-4 me-8 d-lg-none d-flex"
                  >
                    {" "}
                    <i className="ph ph-x" />{" "}
                  </button>
                  {/* Logo Start */}
                  <div className="logo px-16 d-lg-none d-block">
                    <Link href="/" className="link">
                      <img src="assets/images/logo/logo.png" alt="Logo" />
                    </Link>
                  </div>
                  {/* Logo End */}
                  <ul className="scroll-sm p-0 py-8 w-300 max-h-400 overflow-y-auto">
                    {categories.map((category, index) => (
                      <li
                        key={index}
                        onClick={() => handleParentClick(index, category)} // 👈 parent
                        className={`has-submenus-submenu ${
                          activeIndexCat === index ? "active" : ""
                        }`}
                      >
                        <Link
                          href="#"
                          className="text-gray-500 text-15 py-12 px-16 flex-align gap-8 rounded-0"
                        >
                          <span className="text-xl d-flex">
                            <i className={`ph ${category.icon}`} />
                          </span>
                          <span>{category.title}</span>
                          <span className="icon text-md d-flex ms-auto">
                            <i className="ph ph-caret-right" />
                          </span>
                        </Link>

                        <div
                          className={`submenus-submenu py-16 ${
                            activeIndexCat === index ? "open" : ""
                          }`}
                        >
                          <h6 className="text-lg px-16 submenus-submenu__title">
                            {category.title}
                          </h6>

                          <ul className="submenus-submenu__list max-h-300 overflow-y-auto scroll-sm">
                            {category.items.map((item, itemIndex) => (
                              <li
                                key={itemIndex}
                                onClick={(e) => {
                                  e.stopPropagation(); // 👈 stop parent li click
                                  handleChildClick(itemIndex, item);
                                }}
                              >
                                <Link href="/shop">{item.title}</Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              {/* Category Dropdown End  */}
              {/* Menu Start  */}
              <div className="header-menu d-lg-block d-none">
                {/* Nav Menu Start */}
                <ul className={`nav-menu flex-align ${rtlClass}`}>
                  <li className="on-hover-item nav-menu__item">
                    <Link href="/" className="nav-menu__link">
                      {t("home")}
                    </Link>
                  </li>
                  <li className="on-hover-item nav-menu__item">
                    <Link href="/shop" className="nav-menu__link">
                      {t("header.shop")}
                    </Link>
                  </li>

                  <li className="on-hover-item nav-menu__item has-submenu">
                    <span className="badge-notification bg-warning-600 text-white text-sm py-2 px-8 rounded-4">
                      {t("header.new")}
                    </span>
                    <Link href="#" className="nav-menu__link">
                      {t("header.pages")}
                    </Link>
                    <ul
                      className={`on-hover-dropdown common-dropdown nav-submenu scroll-sm ${rtlClass}`}
                    >
                      <li className="common-dropdown__item nav-submenu__item">
                        <Link
                          href="/cart"
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/cart" && "activePage"
                          } `}
                        >
                          {" "}
                          {t("header.cart")}
                        </Link>
                      </li>
                      <li className="common-dropdown__item nav-submenu__item">
                        <Link
                          href="/wishlist"
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/wishlist" && "activePage"
                          } `}
                        >
                          {t("header.wishList")}
                        </Link>
                      </li>
                      <li className="common-dropdown__item nav-submenu__item">
                        <Link
                          href="/checkout"
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/checkout" && "activePage"
                          } `}
                        >
                          {" "}
                          {t("header.checkout")}
                        </Link>
                      </li>
                    </ul>
                  </li>

                  <li className="on-hover-item nav-menu__item has-submenu">
                    <Link href="#" className="nav-menu__link">
                      {t("header.blog")}
                    </Link>
                    <ul
                      className={`on-hover-dropdown common-dropdown nav-submenu scroll-sm ${rtlClass}`}
                    >
                      <li className="common-dropdown__item nav-submenu__item">
                        <Link
                          href="/blog"
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/blog" && "activePage"
                          } `}
                        >
                          {" "}
                          {t("header.blog")}
                        </Link>
                      </li>
                      <li className="common-dropdown__item nav-submenu__item">
                        <Link
                          href="/blog-details"
                          scroll={false}
                          className={`common-dropdown__link nav-submenu__link hover-bg-neutral-100 ${
                            pathname == "/blog-details" && "activePage"
                          } `}
                        >
                          {" "}
                          {t("header.blogDetails")}
                        </Link>
                      </li>
                    </ul>
                  </li>
                  <li className="nav-menu__item">
                    <Link
                      href="/contact"
                      scroll={false}
                      className={`nav-menu__link ${
                        pathname == "/contact" && "activePage"
                      } `}
                    >
                      {t("header.contactUs")}
                    </Link>
                  </li>
                </ul>
                {/* Nav Menu End */}
              </div>
              {/* Menu End  */}
            </div>
            {/* Header Right start */}
            <div className="header-right flex-align">
              <a
                href="tel:01234567890"
                className="bg-main-600 text-white p-12 h-100 hover-bg-main-800 flex-align gap-8 text-lg d-lg-flex d-none"
              >
                <div className="d-flex text-32">
                  <i className="ph ph-phone-call" />
                </div>
                01- 234 567 890
              </a>
              <div className="me-16 d-lg-none d-block">
                <div className="flex-align flex-wrap gap-12">
                  <button
                    onClick={handleSearchToggle}
                    type="button"
                    className="search-icon flex-align d-lg-none d-flex gap-4 item-hover"
                  >
                    <span className="text-2xl text-gray-700 d-flex position-relative item-hover__text">
                      <i className="ph ph-magnifying-glass" />
                    </span>
                  </button>
                  <Link
                    href="/wishlist"
                    className="flex-align gap-4 item-hover"
                  >
                    <span className="text-2xl text-gray-700 d-flex position-relative me-6 mt-6 item-hover__text">
                      <i className="ph ph-heart" />
                      <span className="w-16 h-16 flex-center rounded-circle bg-main-600 text-white text-xs position-absolute top-n6 end-n4">
                        2
                      </span>
                    </span>
                    <span className="text-md text-gray-500 item-hover__text d-none d-lg-flex">
                      {t("header.wishList")}
                    </span>
                  </Link>
                  <Link href="/cart" className="flex-align gap-4 item-hover">
                    <span className="text-2xl text-gray-700 d-flex position-relative me-6 mt-6 item-hover__text">
                      <i className="ph ph-shopping-cart-simple" />
                      <span className="w-16 h-16 flex-center rounded-circle bg-main-600 text-white text-xs position-absolute top-n6 end-n4">
                        2
                      </span>
                    </span>
                    <span className="text-md text-gray-500 item-hover__text d-none d-lg-flex">
                      {t("header.cart")}
                    </span>
                  </Link>
                </div>
              </div>
              <button
                onClick={handleMenuToggle}
                type="button"
                className="toggle-mobileMenu d-lg-none ms-3n text-gray-800 text-4xl d-flex"
              >
                {" "}
                <i className="ph ph-list" />{" "}
              </button>
            </div>
            {/* Header Right End  */}
          </nav>
        </div>
      </header>
      {/* ==================== Header End Here ==================== */}
    </>
  );
};

export default HeaderOne;
