import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Hero from "../components/Hero";
import Products from "../components/Products";

function Home() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash === "#products") {
      const target = document.getElementById("products");
      target?.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.hash]);

  return (
    <>
      <Hero />
      <Products />
    </>
  );
}

export default Home;
