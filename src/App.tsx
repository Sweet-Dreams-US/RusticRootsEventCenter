import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Landing from "@/pages/Landing";
import Portal from "@/pages/Portal";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/portal" element={<Portal />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </>
  );
}
