import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import AIMakeover from "./pages/AIMakeover";
import GreetingCreator from "./pages/GreetingCreator";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/ai-makeover" element={<AIMakeover />} />
        <Route path="/greeting-creator" element={<GreetingCreator />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;