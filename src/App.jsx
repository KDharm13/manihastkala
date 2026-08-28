import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import ScrollIntro from './components/ScrollIntro';
import TopBrandHeader from './components/TopBrandHeader';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Admin from './pages/Admin';
import Checkout from './pages/Checkout';
import TrackOrder from './pages/TrackOrder';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import ErrorBoundary from './components/ErrorBoundary';

function AppContent() {
  const location = useLocation();
  // Render scroll intro only on the Home / Catalog routes
  const showIntro = location.pathname === '/' || location.pathname === '/catalog';

  const [introCompleted, setIntroCompleted] = useState(() => {
    return sessionStorage.getItem('mani_intro_completed') === 'true';
  });

  const handleIntroComplete = () => {
    setIntroCompleted(true);
    sessionStorage.setItem('mani_intro_completed', 'true');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className="app-container min-h-screen flex flex-col justify-between">
      {showIntro && !introCompleted && (
        <>
          <ScrollIntro onComplete={handleIntroComplete} />
          <div className="scroll-spacer"></div>
        </>
      )}
      <Navbar />
      {showIntro && introCompleted && <TopBrandHeader />}

      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Home />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/track" element={<TrackOrder />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <CartProvider>
        <WishlistProvider>
          <Router>
            <AppContent />
          </Router>
        </WishlistProvider>
      </CartProvider>
    </ErrorBoundary>
  );
}

export default App;
