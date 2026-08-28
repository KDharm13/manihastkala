import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import './TopBrandHeader.css';

const TopBrandHeader = () => {
  const { scrollY } = useScroll();

  // Opacity fades out as user scrolls down from 0 to 120px
  const opacity = useTransform(scrollY, [0, 120], [1, 0]);
  
  // Height collapses from 18vh to 0vh to push content up smoothly
  const height = useTransform(scrollY, [0, 120], ['18vh', '0vh']);
  
  // Margin transitions to 0
  const marginY = useTransform(scrollY, [0, 120], ['1.5rem', '0rem']);

  // Scale down the title text slightly as we scroll down
  const scale = useTransform(scrollY, [0, 120], [1, 0.9]);

  return (
    <motion.div 
      className="top-brand-header" 
      style={{ opacity, height, marginTop: marginY, marginBottom: marginY }}
    >
      <motion.h1 
        className="top-brand-title"
        style={{ scale }}
      >
        Mani's Hastkala
      </motion.h1>
    </motion.div>
  );
};

export default TopBrandHeader;
