import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, ArrowRight, User } from 'lucide-react';

const CRAFT_REGIONS = [
  {
    id: "rajasthan",
    name: "Rajasthan (Bassi)",
    craft: "Kathputli Wood Carving & Puppets",
    artisan: "Devendra Dewal",
    details: "Dating back over a thousand years, Kathputli is a string puppet performance art native to Rajasthan. Wooden heads are carved from local mango wood and adorned with colorful fabrics.",
    coordinates: { x: "35%", y: "35%" },
    category: "Toys",
    color: "#E29578"
  },
  {
    id: "gujarat",
    name: "Gujarat (Chhota Udepur)",
    craft: "Embroidered Mirror Belts & Beadwork",
    artisan: "Ramilaben Rathwa",
    details: "Authentic Gujarati embroidery incorporates reflective glass mirrors (abhla) and intricate bead designs sewn onto hand-loomed canvas, reflecting vibrant tribal folklore.",
    coordinates: { x: "20%", y: "48%" },
    category: "Waist Belt",
    color: "#DDA15E"
  },
  {
    id: "karnataka",
    name: "Karnataka (Gokarna)",
    craft: "Crochet Amigurumi & Knitted Idols",
    artisan: "Savitha N. Rao",
    details: "Blending traditional Indian spiritual figurines with the Japanese art of Amigurumi crochet. Made with organic cotton yarn and natural dyes.",
    coordinates: { x: "32%", y: "78%" },
    category: "Idol",
    color: "#9B2226"
  },
  {
    id: "up",
    name: "Uttar Pradesh",
    craft: "Zardozi Embroidery & Pottery",
    artisan: "Local Collective",
    details: "Zardozi is an ancient Persian art of sewing gold and silver threads onto rich fabrics. Uttar Pradesh is also home to premium black clay pottery.",
    coordinates: { x: "48%", y: "38%" },
    category: "Jewellery",
    color: "#BC6C25"
  },
  {
    id: "bengal",
    name: "West Bengal",
    craft: "Terracotta Clay Sculptures & Dolls",
    artisan: "Rural Guilds",
    details: "Baked earth or terracotta has been Gujarat and Bengal's spiritual canvas for centuries. Temples and home decor are adorned with beautiful reddish clay reliefs.",
    coordinates: { x: "65%", y: "48%" },
    category: "Toys",
    color: "#606C38"
  }
];

const IndiaCraftMap = ({ onSelectCategory }) => {
  const [hoveredRegion, setHoveredRegion] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);

  return (
    <div className="w-full bg-white dark:bg-brand-darkCard rounded-2xl border border-brand-primary/10 dark:border-brand-darkBorder p-6 md:p-10 shadow-premium">
      <div className="flex flex-col lg:flex-row items-center gap-10">
        
        {/* Map Display Panel */}
        <div className="w-full lg:w-1/2 flex flex-col items-center justify-center">
          <h4 className="text-lg font-serif font-bold text-brand-primary dark:text-brand-secondary mb-2 text-center">
            Interactive India Craft Map
          </h4>
          <p className="text-xs text-brand-muted dark:text-gray-400 mb-6 text-center max-w-sm">
            Explore regional craft specializations by hovering or clicking on the geographic hotspots.
          </p>

          <div className="relative w-full max-w-[400px] aspect-[4/5] bg-brand-bg/50 dark:bg-black/20 rounded-xl overflow-hidden border border-brand-primary/5 p-4">
            
            {/* SVG Outline for India Map (Stylized Abstract Shape) */}
            <svg 
              viewBox="0 0 400 500" 
              className="absolute inset-0 w-full h-full opacity-10 dark:opacity-5 text-brand-primary fill-current pointer-events-none"
            >
              {/* Very stylized shape representing India's peninsula and outline */}
              <path d="M 180 50 C 220 30, 240 60, 250 80 C 260 100, 290 120, 280 140 C 270 160, 310 180, 320 200 C 330 220, 300 240, 290 260 C 280 280, 260 290, 270 320 C 280 350, 250 360, 240 380 C 230 400, 210 420, 190 450 C 180 470, 175 480, 170 490 C 165 480, 150 430, 140 380 C 130 330, 120 310, 110 290 C 100 270, 70 260, 80 240 C 90 220, 100 210, 95 180 C 90 150, 120 140, 130 110 C 140 80, 150 70, 180 50 Z" />
            </svg>

            {/* Hotspots */}
            <div className="absolute inset-0">
              {CRAFT_REGIONS.map((region) => (
                <div 
                  key={region.id}
                  style={{ top: region.coordinates.y, left: region.coordinates.x }}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10"
                >
                  <button
                    onMouseEnter={() => setHoveredRegion(region)}
                    onMouseLeave={() => setHoveredRegion(null)}
                    onClick={() => {
                      setSelectedRegion(region);
                      if (onSelectCategory) {
                        onSelectCategory(region.category);
                      }
                    }}
                    className="relative group flex items-center justify-center p-2 focus:outline-none"
                    aria-label={`View ${region.craft} from ${region.name}`}
                  >
                    {/* Hotspot Ring Animation */}
                    <span 
                      style={{ backgroundColor: region.color }}
                      className="absolute inline-flex h-6 w-6 rounded-full opacity-40 animate-ping group-hover:scale-150 duration-700" 
                    />
                    
                    {/* Hotspot Pin */}
                    <div 
                      style={{ backgroundColor: region.color }}
                      className="relative z-10 flex h-4 w-4 items-center justify-center rounded-full border border-white dark:border-brand-darkBg text-white shadow-md group-hover:scale-125 transition-transform duration-300"
                    >
                      <MapPin size={8} />
                    </div>
                  </button>
                </div>
              ))}
            </div>

            {/* Hover Tooltip Overlay */}
            <AnimatePresence>
              {hoveredRegion && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  style={{ 
                    top: `calc(${hoveredRegion.coordinates.y} - 70px)`, 
                    left: hoveredRegion.coordinates.x 
                  }}
                  className="absolute z-20 pointer-events-none transform -translate-x-1/2 bg-brand-primary text-white p-3 rounded-lg shadow-premium-lg text-xs w-48 text-center"
                >
                  <p className="font-bold font-serif leading-tight">{hoveredRegion.craft}</p>
                  <p className="text-[10px] opacity-80 mt-1">{hoveredRegion.name}</p>
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-8 border-transparent border-t-brand-primary" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Region Details Panel */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center space-y-5">
          <AnimatePresence mode="wait">
            {selectedRegion ? (
              <motion.div
                key={selectedRegion.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-primary/5 dark:bg-brand-primary/20 text-brand-primary dark:text-brand-secondary rounded-full text-xs font-semibold">
                  <MapPin size={12} />
                  <span>{selectedRegion.name}</span>
                </div>
                
                <h3 className="text-2xl font-serif font-bold text-brand-primary dark:text-brand-secondary leading-tight">
                  {selectedRegion.craft}
                </h3>
                
                <p className="text-sm leading-relaxed text-brand-muted dark:text-gray-300">
                  {selectedRegion.details}
                </p>
                
                <div className="flex items-center gap-3 p-3 bg-brand-bg dark:bg-brand-darkBg rounded-xl border border-brand-primary/5">
                  <div className="w-8 h-8 rounded-full bg-brand-secondary/20 flex items-center justify-center text-brand-primary">
                    <User size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] text-brand-muted uppercase font-semibold">Master Artisan</p>
                    <p className="text-xs font-bold text-brand-text dark:text-brand-darkText">{selectedRegion.artisan}</p>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    onClick={() => onSelectCategory(selectedRegion.category)}
                    className="inline-flex items-center gap-1.5 py-2.5 px-5 bg-brand-primary text-white text-xs font-bold rounded-full hover:bg-brand-secondary shadow-premium hover:shadow-premium-lg active:scale-95 transition-all"
                  >
                    <span>Filter Shop by Category</span>
                    <ArrowRight size={14} />
                  </button>
                  <button
                    onClick={() => setSelectedRegion(null)}
                    className="py-2.5 px-4 border border-brand-primary/20 dark:border-brand-darkBorder text-brand-primary dark:text-brand-secondary text-xs font-semibold rounded-full hover:bg-brand-primary/5 transition-all"
                  >
                    Clear Selection
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center lg:text-left py-8 space-y-3"
              >
                <div className="w-16 h-16 rounded-full bg-brand-primary/5 dark:bg-brand-primary/20 flex items-center justify-center text-brand-primary mx-auto lg:mx-0">
                  <MapPin size={24} />
                </div>
                <h3 className="text-xl font-serif font-bold text-brand-primary dark:text-brand-secondary">
                  Discover Regional Artistry
                </h3>
                <p className="text-sm text-brand-muted dark:text-gray-300 max-w-md">
                  Every product tells a story of the soil it was crafted on. Click a state pin on the map to see the artisan history, craft heritage, and immediately view matching products in our store.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
      </div>
    </div>
  );
};

export default IndiaCraftMap;
