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

export const Home = () => {
  const [business, setBusiness] = useState(null);
  const [categories, setCategories] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    Promise.all([
      publicService.getPublicBusiness().catch(() => null),
      publicService.getPublicCategories().catch(() => null),
      publicService.getPublicFaqs().catch(() => null),
    ])
      .then(([bizRes, catRes, faqRes]) => {
        if (!isMounted) return;
        setBusiness(bizRes?.data || null);
        setCategories(catRes?.data || []);
        setFaqs(faqRes?.data || []);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <PublicLayout business={business}>
      <Hero business={business} isLoading={isLoading} />
      <About business={business} />
      <Services categories={categories} />
      <Products
        categories={categories}
        businessPhone={business?.phone || ""}
      />
      <HowItWorks />
      <FAQ faqs={faqs} isLoading={isLoading} />
      <Contact business={business} />
    </PublicLayout>
  );
};

export default Home;
