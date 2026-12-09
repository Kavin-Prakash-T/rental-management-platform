import { useState, useEffect } from "react";
import PublicLayout from "../../layouts/PublicLayout.jsx";
import Hero from "../../components/landing/Hero.jsx";
import About from "../../components/landing/About.jsx";
import Services from "../../components/landing/Services.jsx";
import Products from "../../components/landing/Products.jsx";
import HowItWorks from "../../components/landing/HowItWorks.jsx";
import FAQ from "../../components/landing/FAQ.jsx";
import Contact from "../../components/landing/Contact.jsx";
import publicService from "../../services/publicService.js";
import STATIC_BUSINESS_INFO from "../../config/businessInfo.js";

export const Home = () => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let isMounted = true;

    publicService
      .getPublicCategories()
      .then((catRes) => {
        if (!isMounted) return;
        setCategories(catRes?.data || []);
      })
      .catch(() => {
        if (!isMounted) return;
        setCategories([]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <PublicLayout business={STATIC_BUSINESS_INFO}>
      <Hero business={STATIC_BUSINESS_INFO} />
      <About business={STATIC_BUSINESS_INFO} />
      <Services categories={categories} />
      <Products
        categories={categories}
        businessPhone={STATIC_BUSINESS_INFO.phone}
      />
      <HowItWorks />
      <FAQ />
      <Contact business={STATIC_BUSINESS_INFO} />
    </PublicLayout>
  );
};

export default Home;
