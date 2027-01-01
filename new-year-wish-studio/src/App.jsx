import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";

import Home from "./pages/Home";
import AIMakeover from "./pages/AIMakeover";
import GreetingCreator from "./pages/GreetingCreator";

function DebugLocation() {
  const location = useLocation();
  useEffect(() => {
    console.log("Active route:", location.pathname);
  }, [location.pathname]);
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <DebugLocation />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/ai-makeover" element={<AIMakeover />} />
        <Route path="/greeting-creator" element={<GreetingCreator />} />
        <Route
          path="/ai-character"
          element={<AIMakeover initialMode="character" />}
        />
        <Route path="*" element={<Home />} />
      </Routes>
      <Analytics/>
    </BrowserRouter>
  );
}

export default App;