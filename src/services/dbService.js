import { db, auth, storage } from '../firebase';
import { collection, addDoc, getDocs, doc, getDoc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { sanitizeEmail, sanitizeOrderTrackingId } from '../utils/sanitize';

export const SEED_ARTISANS = [
  {
    id: "artisan-1",
    name: "Ramilaben Rathwa",
    age: 42,
    experience: "18 years",
    village: "Chhota Udepur, Gujarat",
    craft: "Embroidered Waist Belts & Beadwork",
    photo: "https://images.pexels.com/photos/7144983/pexels-photo-7144983.jpeg?auto=compress&cs=tinysrgb&w=600",
    story: "Ramilaben started crafting traditional ornaments and mirror-work items when she was 15, learning from her mother. She now leads a cooperative of 25 women in her village, preserving ancient tribal designs and providing them sustainable livelihood.",
    timeline: [
      { year: "1999", event: "Learnt traditional mirror work and embroidery from her grandmother." },
      { year: "2008", event: "Awarded Gujarat State Handicraft Recognition Award." },
      { year: "2015", event: "Founded the 'Uday' women self-help craft cooperative in Chhota Udepur." },
      { year: "2024", event: "Collaborated with Mani's Hastkala to retail modern-cut belts globally." }
    ]
  },
  {
    id: "artisan-2",
    name: "Devendra Dewal",
    age: 54,
    experience: "30 years",
    village: "Bassi, Chittorgarh, Rajasthan",
    craft: "Wooden Toys, Puppets & Kundan Painting",
    photo: "https://images.pexels.com/photos/2280549/pexels-photo-2280549.jpeg?auto=compress&cs=tinysrgb&w=600",
    story: "Devendra is a master artisan specializing in wooden puppets and gold-paint Kundan ornaments. He has traveled all across India performing puppet theater and teaching woodcarving to local village children.",
    timeline: [
      { year: "1986", event: "Joined his father's family workshop of puppet carving and doll painting." },
      { year: "2002", event: "Presented Rajasthani Kathputli craft at the India National Exhibition." },
      { year: "2012", event: "Received the Crafts Council of India award for Sustainable Toy Production." },
      { year: "2020", event: "Launched a virtual training program for village youth to learn toy making." }
    ]
  },
  {
    id: "artisan-3",
    name: "Savitha N. Rao",
    age: 38,
    experience: "12 years",
    village: "Gokarna, Karnataka",
    craft: "Crochet Amigurumi & Knitted Decor",
    photo: "https://images.pexels.com/photos/3783471/pexels-photo-3783471.jpeg?auto=compress&cs=tinysrgb&w=600",
    story: "Savitha found peace in knitting during her college days. Now, she crafts beautiful religious idols and floral decor using soft cotton yarn, blending a modern crochet style with Indian spiritual figures.",
    timeline: [
      { year: "2012", event: "Started creating customized toys for children in Gokarna village." },
      { year: "2018", event: "Developed the unique crochet spiritual deity collection." },
      { year: "2024", event: "Joined Mani's Hastkala as a lead crochet designer, creating Hanuman & Ganesha idols." }
    ]
  }
];

const INDIAN_NAMES = [
  "Bhavya Shah", "Twisha Moradiya", "Darshan Parmar", "Varshil Desai", "Sahil Domadiya",
  "Anjali Patel", "Rahul Mehta", "Sneha Gupta", "Priya Sharma", "Amit Trivedi",
  "Rajesh Vyas", "Komal Shah", "Neha Joshi", "Deepak Rao", "Siddharth Nair",
  "Pooja Solanki", "Ketan Gohil", "Manish Varma", "Sunita Nair", "Vikram Rathore",
  "Preeti Singh", "Karan Malhotra", "Ritu Phogat", "Harsh Vardhan", "Divya Teja"
];

const POSITIVE_COMMENTS_BY_CATEGORY = {
  default: [
    "Absolutely beautiful craftsmanship! You can feel the authenticity.",
    "Very neat work. The colors are exactly as shown in the pictures.",
    "Worth every rupee! Will definitely buy more items from these master artisans.",
    "Breathtaking details. Highly recommended for home styling or gifts.",
    "So lightweight and elegant. Matches my ethnic outfit perfectly.",
    "A gorgeous piece of Indian heritage. The texture is premium.",
    "Delivered very fast and packaged securely to prevent damage.",
    "Perfect finish! The stitches/carvings are flawless.",
    "My family loved this item. It sits beautifully in our living room.",
    "Outstanding quality. Customer support was also helpful.",
    "So neat and pretty. A great sustainable initiative.",
    "Highly impressed by the speed of delivery and packaging.",
    "Simply amazing. Very elegant and robust.",
    "The mirrors/threadwork shine beautifully. 10/10.",
    "Unique design and pure materials. Highly recommended.",
    "Adds so much traditional warmth to the home."
  ],
  bangles: [
    "The wrap styling on these bangles is so neat! They fit perfectly.",
    "Extremely premium silk bangles. Got many compliments during Garba.",
    "Super lightweight. The gold thread wrap is very durable.",
    "Rich colors and excellent gold plating work on the threads.",
    "Neatly hand-wrapped bangles. Absolute value for money.",
    "Stunning design. Perfect matching with my wedding saree."
  ],
  necklace: [
    "Breathtaking necklaces. The terracotta clay details are beautifully painted.",
    "Matches my ethnic attire perfectly. Not heavy at all.",
    "Very creative art! lightweight and gorgeous pigments.",
    "Stunning neckpiece. It feels like wearing pure Indian history.",
    "Excellent craftsmanship. The beads are very strong and neat."
  ],
  toys: [
    "My children love playing with this crochet toy. Very soft and safe.",
    "Bal Krishna's face details are so sweet and neatly knitted. 100% safe.",
    "Lovely traditional puppets. The strings are strong and easy to operate.",
    "Excellent crochet doll. Neatly stuffed and very aesthetic."
  ]
};

const generateReviewsForProduct = (productId, category, originalReviews = []) => {
  const reviewsCount = Math.floor(Math.random() * 6) + 15; // 15 to 20 reviews
  const list = [];
  
  let commentPool = POSITIVE_COMMENTS_BY_CATEGORY.default;
  const catLower = category.toLowerCase();
  if (catLower.includes('bangle')) commentPool = [...commentPool, ...POSITIVE_COMMENTS_BY_CATEGORY.bangles];
  else if (catLower.includes('necklace') || catLower.includes('jewel')) commentPool = [...commentPool, ...POSITIVE_COMMENTS_BY_CATEGORY.necklace];
  else if (catLower.includes('toy') || catLower.includes('idol') || catLower.includes('puppet')) commentPool = [...commentPool, ...POSITIVE_COMMENTS_BY_CATEGORY.toys];

  originalReviews.forEach(r => {
    list.push({
      productId,
      name: r.name,
      rating: r.rating || 5,
      comment: r.comment,
      created_at: r.date ? new Date(r.date).toISOString() : new Date().toISOString()
    });
  });

  for (let i = originalReviews.length; i < reviewsCount; i++) {
    const name = INDIAN_NAMES[(i + productId.charCodeAt(productId.length - 1)) % INDIAN_NAMES.length];
    const comment = commentPool[(i + productId.charCodeAt(0)) % commentPool.length];
    const rating = Math.random() > 0.2 ? 5 : 4;
    
    const dateOffset = i * 2.5 + 1;
    const date = new Date();
    date.setDate(date.getDate() - dateOffset);
    
    list.push({
      productId,
      name,
      rating,
      comment,
      created_at: date.toISOString()
    });
  }
  return list;
};

const SEED_PRODUCTS_RAW = [
  {
    id: "seed-prod-1",
    name: "Royal Silk Thread Bangle Set",
    description: "A gorgeous set of 12 silk thread bangles wrapped by hand and decorated with sparkling stone chains. Perfect for festivals and weddings.",
    category: "Bangles",
    price: 499,
    stock_quantity: 20,
    images: ["/images/bangles_1.jpg", "/images/bangles_2.jpg"],
    rating: 4.8,
    reviews: [
      { name: "Meera R.", rating: 5, comment: "Absolutely beautiful bangles! They match my saree perfectly. Very premium quality.", date: "2026-07-20" },
      { name: "Pooja S.", rating: 4, comment: "Very elegant. The stone work is very neat.", date: "2026-07-15" }
    ],
    artisanId: "artisan-1",
    materials: ["Premium Silk Thread", "Metal Base", "Stone Chains", "Zari Embroidery"],
    care_instructions: "Avoid exposure to water, perfume, and direct heat. Store in an airtight plastic pouch when not in use.",
    occasion: "Festive & Wedding",
    isNew: true,
    isBestSeller: false,
    discount: 10,
    frequently_bought_together: ["seed-prod-4", "seed-prod-36"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-2",
    name: "Classic Glass Chooriyan",
    description: "Handcrafted traditional Indian glass bangles in vibrant colors with intricate gold glitter details. Set of 24.",
    category: "Bangles",
    price: 249,
    stock_quantity: 35,
    images: ["/images/bangles_3.jpg", "/images/bangles_5.jpg"],
    rating: 4.5,
    reviews: [
      { name: "Rina P.", rating: 5, comment: "Vibrant colors! Highly recommended for festive wear.", date: "2026-07-10" }
    ],
    artisanId: "artisan-2",
    materials: ["Fine Fused Glass", "Gold Gliter", "Organic Pigments"],
    care_instructions: "Highly fragile. Handle with care. Wipe gently with a soft dry cloth.",
    occasion: "Daily Wear & Festive",
    isNew: false,
    isBestSeller: true,
    discount: 0,
    frequently_bought_together: ["seed-prod-1"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-3",
    name: "Bridal Kundan Kamarbandh",
    description: "Elegant waist belt featuring traditional Kundan stonework and pearls. A premium accessory designed to elevate bridal and ethnic wear.",
    category: "Waist Belt",
    price: 1599,
    stock_quantity: 8,
    images: ["/images/waist_belt_1.jpg", "/images/waist_belt_5.jpg"],
    rating: 4.9,
    reviews: [
      { name: "Aishwarya K.", rating: 5, comment: "Breathtaking piece! It made my wedding outfit look so grand. Worth every rupee.", date: "2026-07-22" }
    ],
    artisanId: "artisan-2",
    materials: ["Kundan Stones", "Brass Core", "Freshwater Pearls", "24k Gold Plating"],
    care_instructions: "Keep away from perfumes, hairsprays, and moisture. Store in a velvet lined jewelry box.",
    occasion: "Wedding & Bridal",
    isNew: false,
    isBestSeller: true,
    discount: 15,
    frequently_bought_together: ["seed-prod-5", "seed-prod-37"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-12",
    name: "Navratri Special Waist Belt - Style A",
    description: "Traditional handcrafted waist belt featuring colorful circular mirror details and red tassels. Lovingly made for Navratri and festive celebrations.",
    category: "Waist Belt",
    price: 1499,
    stock_quantity: 20,
    images: ["/images/waist_belt_2.jpg"],
    rating: 4.7,
    reviews: [
      { name: "Vidhi J.", rating: 5, comment: "Fabulous waist belt! The mirror work is spectacular for Garba nights.", date: "2026-07-28" }
    ],
    artisanId: "artisan-1",
    materials: ["Embroidered Cotton Canvas", "Circular Glass Mirrors", "Woolen Tassels"],
    care_instructions: "Dry clean only. Store in a moisture-free cover.",
    occasion: "Navratri & Garba",
    isNew: true,
    isBestSeller: true,
    discount: 5,
    frequently_bought_together: ["seed-prod-17", "seed-prod-31"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-13",
    name: "Navratri Special Waist Belt - Style B",
    description: "Traditional handcrafted waist belt featuring colorful circular and heart-shaped mirror details and blue tassels. Lovingly made for Navratri and festive celebrations.",
    category: "Waist Belt",
    price: 1499,
    stock_quantity: 20,
    images: ["/images/waist_belt_3.jpg"],
    rating: 4.6,
    reviews: [],
    artisanId: "artisan-1",
    materials: ["Embroidered Cotton Canvas", "Circular & Heart Mirrors", "Silk Tassels"],
    care_instructions: "Dry clean only. Store in a dark dry box.",
    occasion: "Navratri & Garba",
    isNew: false,
    isBestSeller: false,
    discount: 5,
    frequently_bought_together: ["seed-prod-18", "seed-prod-33"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-14",
    name: "Navratri Special Waist Belt - Style C",
    description: "Traditional handcrafted waist belt featuring beautiful pink thread work and hanging sea shell details. Lovingly made for Navratri and festive celebrations.",
    category: "Waist Belt",
    price: 1499,
    stock_quantity: 20,
    images: ["/images/waist_belt_4.jpg"],
    rating: 4.8,
    reviews: [],
    artisanId: "artisan-1",
    materials: ["Cotton Webbing", "Pink Thread Work", "Natural Cowrie Shells"],
    care_instructions: "Wipe with a damp cloth if needed. Air dry fully.",
    occasion: "Navratri & Garba",
    isNew: false,
    isBestSeller: false,
    discount: 0,
    frequently_bought_together: ["seed-prod-19", "seed-prod-31"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-17",
    name: "Handcrafted Festive Necklace - Style A",
    description: "Traditional handcrafted necklace featuring detailed red embroidery, mirrors, and beads. A perfect statement piece for festive matching.",
    category: "Jewellery",
    price: 500,
    stock_quantity: 15,
    images: ["/images/necklace_1.jpg", "/images/necklace_5.jpg"],
    rating: 4.6,
    reviews: [
      { name: "Kritika M.", rating: 4, comment: "Beautiful threadwork. Pairs very well with traditional Kurtis.", date: "2026-06-18" }
    ],
    artisanId: "artisan-1",
    materials: ["Embroidered Fabric Disc", "Beads", "Adjustable Thread Cord"],
    care_instructions: "Keep in a dry container. Clean with soft dry brush.",
    occasion: "Festive & Casual",
    isNew: true,
    isBestSeller: false,
    discount: 0,
    frequently_bought_together: ["seed-prod-31", "seed-prod-36"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-22",
    name: "Handcrafted Crochet Sunflower Keychain",
    description: "Adorable handcrafted crochet sunflower keychain. Lovingly knitted with high-quality soft cotton yarn, perfect accessory for your bags, backpacks, or keys.",
    category: "Keychain",
    price: 149,
    stock_quantity: 25,
    images: ["/images/keychain_1.jpg", "/images/keychain_2.jpg"],
    rating: 4.8,
    reviews: [
      { name: "Ananya V.", rating: 5, comment: "Super cute! Very neat knitting. I use it on my backpack.", date: "2026-07-02" }
    ],
    artisanId: "artisan-3",
    materials: ["Premium Cotton Yarn", "Metal Ring clasp", "Polyester Fiberfill"],
    care_instructions: "Gentle hand wash in cold water using mild soap. Air dry in shade.",
    occasion: "Daily Use & Gifting",
    isNew: true,
    isBestSeller: true,
    discount: 0,
    frequently_bought_together: ["seed-prod-23", "seed-prod-25"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-26",
    name: "Handcrafted Crochet Flower Bouquet",
    description: "Traditional handcrafted crochet flower bouquet. Lovingly knitted with high-quality soft cotton yarn, adding a beautiful handmade touch to your home decor.",
    category: "Flowers",
    price: 649,
    stock_quantity: 5,
    images: ["/images/flower_1.jpg", "/images/flower_2.jpg"],
    rating: 4.7,
    reviews: [
      { name: "Sneha G.", rating: 5, comment: "Never fades! A wonderful eco-friendly alternative to real flowers. The vase looks lively.", date: "2026-07-14" }
    ],
    artisanId: "artisan-3",
    materials: ["Cotton Crochet Yarn", "Florist Wire Stems", "Eco Wrapping Paper"],
    care_instructions: "Dust lightly. Do not wash with harsh chemicals.",
    occasion: "Home Decor & Gifting",
    isNew: true,
    isBestSeller: true,
    discount: 10,
    frequently_bought_together: ["seed-prod-38", "seed-prod-22"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-31",
    name: "Beads Bangles - Style A",
    description: "Beautiful handcrafted red thread bangles featuring colorful beads, embroidery, and cowrie shells. Perfect for traditional celebrations and garba nights.",
    category: "Bangles",
    price: 249,
    stock_quantity: 30,
    images: ["/images/bangles_4.jpg"],
    rating: 4.5,
    reviews: [],
    artisanId: "artisan-1",
    materials: ["Thread Wrapped Acrylic Core", "Glass Beads", "Cowrie Shells"],
    care_instructions: "Store in a separate box to prevent shell breakage.",
    occasion: "Festive & Garba",
    isNew: false,
    isBestSeller: false,
    discount: 0,
    frequently_bought_together: ["seed-prod-12", "seed-prod-17"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-4",
    name: "Hand-painted Terracotta Necklace Set",
    description: "An eco-friendly jewellery set sculpted from natural clay, baked, and detailed with hand-painted organic colors. Includes adjustable necklace and matching earrings.",
    category: "Jewellery",
    price: 899,
    stock_quantity: 12,
    images: ["/images/necklace_2.jpg", "/images/necklace_3.jpg", "/images/necklace_4.jpg"],
    rating: 4.8,
    reviews: [
      { name: "Tanvi S.", rating: 5, comment: "Beautiful earth colors! Very light to wear.", date: "2026-05-10" }
    ],
    artisanId: "artisan-1",
    materials: ["River Silt Terracotta Clay", "Organic Paints", "Cotton Cord"],
    care_instructions: "Avoid heavy drops and water submersion. Wipe with dry cotton cloth.",
    occasion: "Festive & Ethno-Modern",
    isNew: false,
    isBestSeller: true,
    discount: 5,
    frequently_bought_together: ["seed-prod-1", "seed-prod-5"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-5",
    name: "Ethnic Kundan Jhumka Earrings",
    description: "Stunning gold-plated drop earrings detailed with traditional Kundan stones and tiny white pearl beads. Lightweight and elegant.",
    category: "Jewellery",
    price: 399,
    stock_quantity: 45,
    images: ["/images/earring_1.jpg"],
    rating: 4.7,
    reviews: [
      { name: "Pooja D.", rating: 4, comment: "Gorgeous jhumkas, not heavy at all. Love the pearl hangings.", date: "2026-06-25" }
    ],
    artisanId: "artisan-2",
    materials: ["Kundan Faux Gemstones", "Brass Alloy base", "Pearls", "Gold Polish"],
    care_instructions: "Wipe clean after use. Store in airtight container. Keep away from water.",
    occasion: "Wedding & Festive",
    isNew: false,
    isBestSeller: true,
    discount: 0,
    frequently_bought_together: ["seed-prod-3", "seed-prod-36"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-6",
    name: "Wooden Kathputli Puppets Set",
    description: "Vibrant, traditional Rajasthani string puppets carved out of wood and dressed in handmade colorful ethnic clothing. Ideal for storytelling or home decor.",
    category: "Toys",
    price: 599,
    stock_quantity: 15,
    images: ["/images/keychain_3.jpg", "/images/keychain_4.jpg"],
    rating: 4.9,
    reviews: [
      { name: "Kabir N.", rating: 5, comment: "My kids love these puppets! Very traditional and detailed outfits.", date: "2026-07-04" }
    ],
    artisanId: "artisan-2",
    materials: ["Mango Wood Core", "Handcrafted Cotton Clothes", "Strings"],
    care_instructions: "Dust with dry feather duster. Do not wash.",
    occasion: "Home Decor & Storytelling",
    isNew: false,
    isBestSeller: false,
    discount: 10,
    frequently_bought_together: ["seed-prod-7"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-7",
    name: "Handcrafted Clay Doll Pair",
    description: "Intricately detailed clay figurines representing traditional Indian village life. Lovingly painted by local rural artisans.",
    category: "Toys",
    price: 299,
    stock_quantity: 18,
    images: ["/images/flower_3.jpg"],
    rating: 4.6,
    reviews: [],
    artisanId: "artisan-2",
    materials: ["Natural Baked Clay", "Watercolors", "Varnish coat"],
    care_instructions: "Wipe with soft, dry cloth. Keep in glass showcase.",
    occasion: "Home Decor & Gifting",
    isNew: false,
    isBestSeller: false,
    discount: 0,
    frequently_bought_together: ["seed-prod-6"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-8",
    name: "Festive Marigold Flower Garlands",
    description: "Set of 5 artificial marigold flower strings for home decor, pujas, and weddings. Mimics natural flowers beautifully and lasts forever.",
    category: "Flowers",
    price: 180,
    stock_quantity: 50,
    images: ["/images/flower_4.jpg", "/images/flower_5.jpg"],
    rating: 4.4,
    reviews: [
      { name: "Anita V.", rating: 4, comment: "Really nice strings. They instantly brighten up the room.", date: "2026-07-11" }
    ],
    artisanId: "artisan-3",
    materials: ["Recyclable Plastic Fibers", "Cotton Thread core"],
    care_instructions: "Washable. Dry fully under ceiling fan.",
    occasion: "Puja Decor & Weddings",
    isNew: false,
    isBestSeller: true,
    discount: 0,
    frequently_bought_together: ["seed-prod-9", "seed-prod-26"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-36",
    name: "Handcrafted Festive Earring - Style A",
    description: "Handcrafted festive earring featuring a black fabric circular base with vibrant red and gold floral embroidery, finished with hanging silver ghungroo beads.",
    category: "Jewellery",
    price: 149,
    stock_quantity: 15,
    images: ["/images/earring_2.jpg"],
    rating: 4.8,
    reviews: [
      { name: "Preeti S.", rating: 5, comment: "Ghungroo sounds beautiful and they are very lightweight.", date: "2026-07-16" }
    ],
    artisanId: "artisan-1",
    materials: ["Embroidered Cotton Fabric", "Alloy Ghungroo Beads", "Steel hooks"],
    care_instructions: "Store in zip pouch. Keep dry.",
    occasion: "Festive & Garba",
    isNew: true,
    isBestSeller: true,
    discount: 0,
    frequently_bought_together: ["seed-prod-17", "seed-prod-4"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-38",
    name: "Handcrafted Crochet Hanuman Idol",
    description: "A beautifully handcrafted crochet Hanuman idol, lovingly knitted with premium threads. Features Hanumanji holding his mace (Gada), perfect for home altars, car dashboards, or gifting.",
    category: "Idol",
    price: 799,
    stock_quantity: 3,
    images: ["/images/idol_1.jpg", "/images/idol_3.jpg"],
    rating: 4.9,
    reviews: [
      { name: "Vikram R.", rating: 5, comment: "Masterpiece! The Gada details and face are so beautifully defined. Bought it for my car dashboard.", date: "2026-07-25" }
    ],
    artisanId: "artisan-3",
    materials: ["Soft Combed Cotton Yarn", "Fiberfill stuffing", "Acrylic beads"],
    care_instructions: "Spot clean only using soft wet tissue.",
    occasion: "Home Altar & Car Decor",
    isNew: true,
    isBestSeller: true,
    discount: 5,
    frequently_bought_together: ["seed-prod-39", "seed-prod-40"],
    created_at: new Date().toISOString()
  },
  {
    id: "seed-prod-39",
    name: "Handcrafted Crochet Ganesha Idol",
    description: "An adorable handcrafted crochet Ganesha idol sitting gracefully on a decorative base. Detailed with custom ornaments and crown, ideal for home temples and auspicious occasions.",
    category: "Idol",
    price: 799,
    stock_quantity: 3,
    images: ["/images/idol_2.jpg"],
    rating: 4.9,
    reviews: [
      { name: "Shalini K.", rating: 5, comment: "He sits on our puja stand. Highly aesthetic, very neat work.", date: "2026-07-27" }
    ],
    artisanId: "artisan-3",
    materials: ["Combed Cotton Yarn", "Polyester Stuffing", "Metallic threads"],
    care_instructions: "Wipe with dry clean cloth.",
    occasion: "Pooja & Gifting",
    isNew: true,
    isBestSeller: true,
    discount: 5,
    frequently_bought_together: ["seed-prod-38", "seed-prod-40"],
    created_at: new Date().toISOString()
  }
];

const SEED_PRODUCTS = SEED_PRODUCTS_RAW.map(p => {
  const generatedReviews = generateReviewsForProduct(p.id, p.category, p.reviews || []);
  const avgRating = generatedReviews.reduce((sum, r) => sum + r.rating, 0) / generatedReviews.length;
  const ratingVal = parseFloat(avgRating.toFixed(1));
  
  // Set exactly 7 selected products as best sellers
  const bestSellerIds = [
    "seed-prod-2",  // Classic Glass Chooriyan
    "seed-prod-3",  // Bridal Kundan Kamarbandh
    "seed-prod-22", // Handcrafted Crochet Sunflower Keychain
    "seed-prod-26", // Handcrafted Crochet Flower Bouquet
    "seed-prod-4",  // Hand-painted Terracotta Necklace Set
    "seed-prod-5",  // Ethnic Kundan Jhumka Earrings
    "seed-prod-38"  // Handcrafted Crochet Hanuman Idol
  ];
  const isBestSellerVal = bestSellerIds.includes(p.id);
  
  return {
    ...p,
    reviews: generatedReviews,
    rating: ratingVal,
    isBestSeller: isBestSellerVal
  };
});

const SEED_ORDERS = [
  {
    id: "MHI-739182",
    items: [
      {
        id: "seed-prod-1",
        name: "Royal Silk Thread Bangle Set",
        category: "Bangles",
        price: 499,
        quantity: 2,
        images: ["/images/bangles_1.jpg"]
      }
    ],
    customer_details: {
      name: "Rohan Katrodiya",
      email: "rohan@gmail.com",
      phone: "9876543210",
      street: "102, Hastkala Tower",
      city: "Surat",
      country: "India",
      zip: "395006"
    },
    payment_method: "COD",
    total_amount: 998,
    status: "pending",
    ordered_at: new Date(Date.now() - 2 * 3600000).toISOString()
  },
  {
    id: "MHI-518290",
    items: [
      {
        id: "seed-prod-3",
        name: "Bridal Kundan Kamarbandh",
        category: "Waist Belt",
        price: 1599,
        quantity: 1,
        images: ["/images/waist_belt_1.jpg"]
      }
    ],
    customer_details: {
      name: "Manisha Ben",
      email: "manisha@hastkala.com",
      phone: "9123456789",
      street: "Sector 5, Nilgiri Hills",
      city: "Gandhinagar",
      country: "India",
      zip: "382010"
    },
    payment_method: "CARD",
    total_amount: 1599,
    status: "delivered",
    ordered_at: new Date(Date.now() - 24 * 3600000).toISOString()
  },
  {
    id: "MHI-289410",
    items: [
      {
        id: "seed-prod-5",
        name: "Ethnic Kundan Jhumka Earrings",
        category: "Jewellery",
        price: 399,
        quantity: 2,
        images: ["/images/earring_1.jpg"]
      }
    ],
    customer_details: {
      name: "Devi Patel",
      email: "devi.patel@gmail.com",
      phone: "9812345678",
      street: "A-404, Shanti Nagar",
      city: "Ahmedabad",
      country: "India",
      zip: "380015"
    },
    payment_method: "ONLINE",
    razorpay_details: {
      payment_id: "pay_NzT8FkhpQL2Skh",
      order_id: "order_NzT8FKghpQsKlh",
      signature: "sig_NzT8FkhpQL2Skh"
    },
    total_amount: 798,
    status: "processing",
    ordered_at: new Date(Date.now() - 12 * 3600000).toISOString()
  }
];

export const isDemoMode = () => {
  const savedUser = localStorage.getItem('mani_admin_user');
  if (savedUser) {
    const parsed = JSON.parse(savedUser);
    if (parsed.isDemo) return true;
  }
  return localStorage.getItem('mani_demo_mode') === 'true';
};

export const setDemoMode = (value) => {
  localStorage.setItem('mani_demo_mode', value ? 'true' : 'false');
};

const getLocalData = (key, defaultVal) => {
  const val = localStorage.getItem(key);
  if (!val) {
    localStorage.setItem(key, JSON.stringify(defaultVal));
    return defaultVal;
  }
  const parsed = JSON.parse(val);
  // Auto-sync local storage catalog if default seeded count changes or if any seed product still has old pexels image URL
  const hasOldPexelsImages = parsed.some(p => p.images && p.images.some(img => typeof img === 'string' && img.includes('pexels.com')));
  if (key === 'mani_products_v4' && (parsed.length !== defaultVal.length || hasOldPexelsImages)) {
    localStorage.setItem(key, JSON.stringify(defaultVal));
    return defaultVal;
  }
  return parsed;
};

const setLocalData = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const LOCAL_IMAGE_MAP = {
  "seed-prod-1": ["/images/bangles_1.jpg", "/images/bangles_2.jpg"],
  "seed-prod-2": ["/images/bangles_3.jpg", "/images/bangles_5.jpg"],
  "seed-prod-3": ["/images/waist_belt_1.jpg", "/images/waist_belt_5.jpg"],
  "seed-prod-12": ["/images/waist_belt_2.jpg"],
  "seed-prod-13": ["/images/waist_belt_3.jpg"],
  "seed-prod-14": ["/images/waist_belt_4.jpg"],
  "seed-prod-17": ["/images/necklace_1.jpg", "/images/necklace_5.jpg"],
  "seed-prod-22": ["/images/keychain_1.jpg", "/images/keychain_2.jpg"],
  "seed-prod-26": ["/images/flower_1.jpg", "/images/flower_2.jpg"],
  "seed-prod-31": ["/images/bangles_4.jpg"],
  "seed-prod-4": ["/images/necklace_2.jpg", "/images/necklace_3.jpg", "/images/necklace_4.jpg"],
  "seed-prod-5": ["/images/earring_1.jpg"],
  "seed-prod-36": ["/images/earring_2.jpg"],
  "seed-prod-6": ["/images/keychain_3.jpg", "/images/keychain_4.jpg"],
  "seed-prod-7": ["/images/flower_3.jpg"],
  "seed-prod-8": ["/images/flower_4.jpg", "/images/flower_5.jpg"],
  "seed-prod-38": ["/images/idol_1.jpg", "/images/idol_3.jpg"],
  "seed-prod-39": ["/images/idol_2.jpg"]
};

const CATEGORY_IMAGE_MAP = {
  "bangles": "/images/bangles_1.jpg",
  "waist belt": "/images/waist_belt_1.jpg",
  "jewellery": "/images/necklace_1.jpg",
  "keychain": "/images/keychain_1.jpg",
  "flowers": "/images/flower_1.jpg",
  "toys": "/images/keychain_3.jpg",
  "idol": "/images/idol_1.jpg"
};

export const normalizeProduct = (prod) => {
  if (!prod) return prod;
  if (LOCAL_IMAGE_MAP[prod.id]) {
    return { ...prod, images: LOCAL_IMAGE_MAP[prod.id] };
  }
  if (prod.images && prod.images.some(img => typeof img === 'string' && img.includes('pexels.com'))) {
    const catKey = (prod.category || '').toLowerCase();
    const fallbackImage = CATEGORY_IMAGE_MAP[catKey] || "/images/bangles_1.jpg";
    const updatedImages = prod.images.map(img => {
      if (typeof img === 'string' && img.includes('pexels.com')) {
        return fallbackImage;
      }
      return img;
    });
    return { ...prod, images: updatedImages };
  }
  return prod;
};

// PRODUCTS API
export const getProducts = async () => {
  if (isDemoMode()) {
    return getLocalData('mani_products_v4', SEED_PRODUCTS).map(normalizeProduct);
  }
  try {
    const prodSnapshot = await getDocs(collection(db, 'products'));
    return prodSnapshot.docs.map(doc => normalizeProduct({ id: doc.id, ...doc.data() }));
  } catch (err) {
    console.warn("Firestore fetch failed, falling back to local demo products.");
    setDemoMode(true);
    return getLocalData('mani_products_v4', SEED_PRODUCTS).map(normalizeProduct);
  }
};


export const addProduct = async (productData) => {
  if (isDemoMode()) {
    const products = getLocalData('mani_products_v4', SEED_PRODUCTS);
    const newProduct = {
      id: `local-prod-${Date.now()}`,
      ...productData,
      created_at: new Date().toISOString()
    };
    products.push(newProduct);
    setLocalData('mani_products_v4', products);
    return newProduct;
  }
  try {
    const docRef = await addDoc(collection(db, 'products'), productData);
    return { id: docRef.id, ...productData };
  } catch (err) {
    console.error("Firestore addProduct failed:", err);
    throw err;
  }
};

export const updateProduct = async (id, updatedFields) => {
  if (isDemoMode() || id.startsWith('local-') || id.startsWith('seed-')) {
    const products = getLocalData('mani_products_v4', SEED_PRODUCTS);
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = { ...products[index], ...updatedFields };
      setLocalData('mani_products_v4', products);
    }
    return;
  }
  try {
    const docRef = doc(db, 'products', id);
    await updateDoc(docRef, updatedFields);
  } catch (err) {
    console.error("Firestore updateProduct failed:", err);
    throw err;
  }
};

export const deleteProduct = async (id) => {
  if (isDemoMode() || id.startsWith('local-') || id.startsWith('seed-')) {
    const products = getLocalData('mani_products_v4', SEED_PRODUCTS);
    const updated = products.filter(p => p.id !== id);
    setLocalData('mani_products_v4', updated);
    return;
  }
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (err) {
    console.error("Firestore deleteProduct failed:", err);
    throw err;
  }
};

// ORDERS API
export const getOrders = async () => {
  if (isDemoMode()) {
    return getLocalData('mani_orders', SEED_ORDERS);
  }
  try {
    const orderSnapshot = await getDocs(collection(db, 'orders'));
    return orderSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (err) {
    console.warn("Firestore fetch orders failed, falling back to local demo orders.");
    setDemoMode(true);
    return getLocalData('mani_orders', SEED_ORDERS);
  }
};

export const addOrder = async (orderData) => {
  const generatedId = `MHI-${Math.floor(100000 + Math.random() * 900000)}`;
  const newOrder = {
    id: generatedId,
    ...orderData,
    ordered_at: new Date().toISOString()
  };

  if (isDemoMode()) {
    const orders = getLocalData('mani_orders', SEED_ORDERS);
    orders.push(newOrder);
    setLocalData('mani_orders', orders);
    return newOrder;
  }
  
  try {
    const docRef = await addDoc(collection(db, 'orders'), orderData);
    newOrder.id = docRef.id;
    return newOrder;
  } catch (err) {
    console.warn("Could not save order to Firestore, saving to local demo orders instead.");
    const orders = getLocalData('mani_orders', SEED_ORDERS);
    orders.push(newOrder);
    setLocalData('mani_orders', orders);
    return newOrder;
  }
};

export const updateOrderStatus = async (orderId, newStatus) => {
  if (isDemoMode() || orderId.startsWith('MHI-')) {
    const orders = getLocalData('mani_orders', SEED_ORDERS);
    const index = orders.findIndex(o => o.id === orderId);
    if (index !== -1) {
      orders[index].status = newStatus;
      setLocalData('mani_orders', orders);
    }
    return;
  }
  try {
    const docRef = doc(db, 'orders', orderId);
    await updateDoc(docRef, { status: newStatus });
  } catch (err) {
    console.error("Firestore updateOrderStatus failed:", err);
    throw err;
  }
};

// TRACK ORDER API
export const trackOrder = async (searchType, searchVal) => {
  const val = searchType === 'id' 
    ? sanitizeOrderTrackingId(searchVal) 
    : sanitizeEmail(searchVal);

  if (!val) {
    return [];
  }

  if (isDemoMode() || val.startsWith('MHI-') || val.includes('@') || !db) {
    const orders = getLocalData('mani_orders', SEED_ORDERS);
    if (searchType === 'id') {
      return orders.filter(o => o.id.toLowerCase() === val.toLowerCase());
    } else {
      const found = orders.filter(o => o.customer_details?.email?.toLowerCase() === val.toLowerCase());
      found.sort((a, b) => new Date(b.ordered_at).getTime() - new Date(a.ordered_at).getTime());
      return found;
    }
  }

  try {
    if (searchType === 'id') {
      const docRef = doc(db, 'orders', val);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return [{ id: docSnap.id, ...docSnap.data() }];
      }
      // Check local as fallback
      const orders = getLocalData('mani_orders', SEED_ORDERS);
      return orders.filter(o => o.id.toLowerCase() === val.toLowerCase());
    } else {
      const q = query(
        collection(db, 'orders'),
        where('customer_details.email', '==', val.toLowerCase())
      );
      const querySnapshot = await getDocs(q);
      const results = [];
      querySnapshot.forEach((doc) => {
        results.push({ id: doc.id, ...doc.data() });
      });
      if (results.length > 0) {
        results.sort((a, b) => new Date(b.ordered_at).getTime() - new Date(a.ordered_at).getTime());
        return results;
      }
      // Fallback to local
      const orders = getLocalData('mani_orders', SEED_ORDERS);
      const found = orders.filter(o => o.customer_details?.email?.toLowerCase() === val.toLowerCase());
      found.sort((a, b) => new Date(b.ordered_at).getTime() - new Date(a.ordered_at).getTime());
      return found;
    }
  } catch (err) {
    console.warn("Firestore search failed, checking local database.");
    const orders = getLocalData('mani_orders', SEED_ORDERS);
    if (searchType === 'id') {
      return orders.filter(o => o.id.toLowerCase() === val.toLowerCase());
    } else {
      const found = orders.filter(o => o.customer_details?.email?.toLowerCase() === val.toLowerCase());
      found.sort((a, b) => new Date(b.ordered_at).getTime() - new Date(a.ordered_at).getTime());
      return found;
    }
  }
};

const compressImage = (file, maxWidth = 800, maxHeight = 1000, quality = 0.75) => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      resolve(file);
      return;
    }
    
    // Safety timeout to prevent compression hanging forever
    const safetyTimeout = setTimeout(() => {
      reject(new Error("Image compression timed out"));
    }, 4000);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        clearTimeout(safetyTimeout);
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Canvas to Blob failed"));
              return;
            }
            const compressedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            });
            resolve(compressedFile);
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = (err) => {
        clearTimeout(safetyTimeout);
        reject(err);
      };
    };
    reader.onerror = (err) => {
      clearTimeout(safetyTimeout);
      reject(err);
    };
  });
};

// UPLOAD PRODUCT PHOTO API
export const uploadProductImage = async (file) => {
  let compressedFile;
  try {
    compressedFile = await compressImage(file, 800, 1000, 0.75);
  } catch (compressErr) {
    console.warn("Image compression failed or timed out, using original file:", compressErr);
    compressedFile = file;
  }

  if (isDemoMode()) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result);
      };
      reader.readAsDataURL(compressedFile);
    });
  }

  // Upload to Firebase Storage with a 6-second timeout
  try {
    const storageRef = ref(storage, `products/${Date.now()}_${compressedFile.name}`);
    
    // Race the upload process against a 6-second timeout
    const uploadPromise = (async () => {
      const snapshot = await uploadBytes(storageRef, compressedFile);
      return await getDownloadURL(snapshot.ref);
    })();

    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Upload timed out")), 6000)
    );

    const imageUrl = await Promise.race([uploadPromise, timeoutPromise]);
    return imageUrl;
  } catch (err) {
    console.warn("Firebase Storage failed or timed out, falling back to local Base64 image reader:", err);
    // Fall back to local base64 reader so that edits and creation don't block
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result);
      };
      reader.readAsDataURL(compressedFile);
    });
  }
};
