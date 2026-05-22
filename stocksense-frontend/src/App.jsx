import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Setup from "./pages/Setup";
import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import Analytics from "./pages/Analytics";
import Recommendations from "./pages/Recommendations";
import { getShop } from "./services/api";
import "./index.css";

export default function App() {
  const [shop, setShop] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    getShop()
      .then((s) => setShop(s && s.shop_name ? s : null))
      .catch(() => setShop(null))
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="app-loading">
        <div className="app-loading-inner">
          <span>📦</span>
          <p>Loading StockSense...</p>
        </div>
      </div>
    );
  }

  if (!shop) {
    return <Setup onSetupComplete={(s) => setShop(s)} />;
  }

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar shop={shop} />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
