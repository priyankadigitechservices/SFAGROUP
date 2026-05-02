import React from "react";
import Header from "../pages/LandingPages/header"; // fix path as needed
import Footer from "../pages/LandingPages/footer";
import DeveloperFooter from "../components/DeveloperFooter";
import { Outlet, useLocation } from "react-router-dom";

export default function PublicLayout() {
  const location = useLocation();

  // Define routes where you want to hide header & footer
  const hideLayoutFor = ["/member/dashboard"];

  const shouldHideLayout = hideLayoutFor.includes(location.pathname);

  return (
    <>
      {!shouldHideLayout && <Header />}
      <main className={shouldHideLayout ? "p-0" : "p-0"}>
        <Outlet />
      </main>
      {!shouldHideLayout && (
        <>
          <Footer />
          <DeveloperFooter />
        </>
      )}
    </>
  );
}
