import React, { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import './ScrollIntro.css';

const ScrollIntro = ({ onComplete }) => {
  const { scrollY } = useScroll();
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY >= 790) {
        onComplete();
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [onComplete]);

  // Transform scroll position into a continuous scale value for the logo
  const logoScale = useTransform(scrollY, [0, 800], [1, 150]);
  
  // Transform scroll position into opacity for background fade out
  const bgOpacity = useTransform(scrollY, [600, 800], [1, 0]);

  // Turn off pointer events automatically when faded out so you can click the home page
  const pointerEvents = useTransform(scrollY, [790, 800], ["auto", "none"]);

  return (
    <motion.div 
      className="intro-overlay"
      style={{ opacity: bgOpacity, pointerEvents }}
    >
      <div className="logo-zoom-container">
        <motion.div className="brand-text-container" style={{ opacity: bgOpacity }}>
          <motion.span className="brand-text" style={{ opacity: bgOpacity }}>
            Man
          </motion.span>
          
          <div className="dotless-container">
            <motion.span className="brand-text" style={{ opacity: bgOpacity }}>ı</motion.span>
            
            <motion.div className="zoom-wrapper" style={{ scale: logoScale }}>
              {!imageError ? (
                <img 
                  src="/logo.jpg" 
                  alt="Logo" 
                  className="dot-logo-safe"
                  onError={() => setImageError(true)}
                />
              ) : (
                <svg className="fallback-svg" viewBox="0 0 100 100" fill="var(--primary)" xmlns="http://www.w3.org/2000/svg">
                   <path d="M50 0 C60 20 80 20 80 30 C80 40 60 40 50 60 C40 40 20 40 20 30 C20 20 40 20 50 0 Z" />
                   <path d="M0 50 C20 40 20 20 30 20 C40 20 40 40 60 50 C40 60 20 60 30 80 C20 80 20 60 0 50 Z" />
                   <circle cx="50" cy="50" r="10" fill="var(--bg-color)" />
                </svg>
              )}
            </motion.div>
          </div>

          <motion.span className="brand-text" style={{ opacity: bgOpacity }}>
            's Hastkala
          </motion.span>
        </motion.div>
      </div>

      <motion.p className="scroll-indicator" style={{ opacity: bgOpacity }}>
        Scroll down to explore
      </motion.p>
    </motion.div>
  );
};

export default ScrollIntro;
