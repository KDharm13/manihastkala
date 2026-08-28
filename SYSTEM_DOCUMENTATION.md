# Mani's Hastkala System Documentation

Welcome to the technical documentation of **Mani's Hastkala**, a premium e-commerce web application showcasing handcrafted Indian art, accessories, decor, and traditional products created by master rural artisans.

---

## 1. Programming Languages Used

The codebase is built using standard web technologies and structured clean-code conventions. The following languages are utilized:

| Language | Usage & Context | Key Files / Locations |
| :--- | :--- | :--- |
| **JavaScript (ES6+) / JSX** | Used for all frontend logic, component design, route mapping, state management, and interaction animations. Also used in backend serverless functions. | `src/**/*.jsx`, `src/**/*.js`, `api/*.js` |
| **HTML5** | Serves as the single-page application (SPA) entry point, loading Google Fonts and mounting the React application. | [index.html](file:///d:/mani%20hastkala/index.html) |
| **CSS3 (Vanilla & PostCSS)** | Custom components styling, visual polish (glassmorphism, gradients), scroll animations, layout transitions, and themes. | `src/**/*.css`, [index.css](file:///d:/mani%20hastkala/src/index.css) |
| **JSON** | Configuration files defining dependencies, build commands, and hosting rewrite rules. | [package.json](file:///d:/mani%20hastkala/package.json), [vercel.json](file:///d:/mani%20hastkala/vercel.json) |

---

## 2. React Framework & Frontend Architecture Specification

The storefront of Mani's Hastkala is built as a modern **React Single Page Application (SPA)**. Below are the structural specifics of the React implementation:

### A. React Core Dependencies (package.json)
The application leverages **React v18** and its surrounding ecosystem for state, rendering, and routing:
*   `react` (`^18.2.0`): The foundation library for declaring component structures and handling component updates.
*   `react-dom` (`^18.2.0`): Serves as the interface bridging React components to the browser's Document Object Model (DOM).
*   `react-router-dom` (`^6.22.3`): Enables dynamic, client-side URL routing without full page reloads.

### B. React Components (.jsx files)
All user interface elements are built as modular, functional React components. These are written using **JSX (JavaScript XML)**, which blends HTML structure with JavaScript logic inside the same file:
*   **Root Bootstrapper**: [main.jsx](file:///d:/mani%20hastkala/src/main.jsx) mounts the React root DOM (`ReactDOM.createRoot`) onto the browser's element id `#root`.
*   **Routing Shell**: [App.jsx](file:///d:/mani%20hastkala/src/App.jsx) maps paths to specific page components using React Router's `<Routes>` and `<Route>` components.
*   **Page Elements**: Large-scale components representing standalone pages, such as [Home.jsx](file:///d:/mani%20hastkala/src/pages/Home.jsx), [Admin.jsx](file:///d:/mani%20hastkala/src/pages/Admin.jsx), [Checkout.jsx](file:///d:/mani%20hastkala/src/pages/Checkout.jsx), and [TrackOrder.jsx](file:///d:/mani%20hastkala/src/pages/TrackOrder.jsx).
*   **Reusable UI Elements**: Smaller widgets found in `src/components/`, such as [Navbar.jsx](file:///d:/mani%20hastkala/src/components/Navbar.jsx), [ProductCard.jsx](file:///d:/mani%20hastkala/src/components/ProductCard.jsx), [QuickViewModal.jsx](file:///d:/mani%20hastkala/src/components/QuickViewModal.jsx), and [CartDrawer.jsx](file:///d:/mani%20hastkala/src/components/CartDrawer.jsx).

### C. React Hook Implementations
React Hooks are utilized to govern local component states and side-effects:
1.  **`useState` (State Hooks)**:
    *   Tracks form values (e.g., input values in the checkout billing fields or administrative product creator forms).
    *   Manages open/close states of drawers, image lightboxes, and modals.
    *   Stores products lists, orders lists, and active pagination filters.
2.  **`useEffect` (Side-Effect Hooks)**:
    *   Triggers API queries to pull catalog items when pages load.
    *   Listens to authentication state updates (`onAuthStateChanged`) to manage admin logins.
    *   Loads third-party Razorpay external scripts asynchronously during the mounting of the Checkout module.
3.  **`useContext` (Context Hooks)**:
    *   Used to fetch shopping cart state or wishlist collections from context providers dynamically inside product cards or headers.

### D. Global State Management (React Context API)
To avoid "prop-drilling" (passing data through multiple layers of components), global states are governed by two central Context Providers wrapping the application in [App.jsx](file:///d:/mani%20hastkala/src/App.jsx):
1.  **Cart Context** ([CartContext.jsx](file:///d:/mani%20hastkala/src/context/CartContext.jsx)):
    *   Maintains the `cartItems` array.
    *   Exposes helpers like `addToCart(item)`, `removeFromCart(id)`, `decrementQuantity(id)`, `clearCart()`, and `getCartTotal()`.
    *   Stores preferences like gift wrapping selections.
2.  **Wishlist Context** ([WishlistContext.jsx](file:///d:/mani%20hastkala/src/context/WishlistContext.jsx)):
    *   Maintains the `wishlistItems` array.
    *   Exposes the `toggleWishlist(product)` function to flag items as favorites.

---

## 3. System Architecture & How the Website Works

Mani's Hastkala is built as a **Single Page Application (SPA)** using **Vite + React** for the frontend, hosted on **Vercel**, and backed by **Firebase** for cloud services and database storage.

```mermaid
graph TD
    Client["Client Browser (React SPA)"]
    VercelServerless["Vercel Serverless API (/api/create-order)"]
    FirebaseDB[("Firebase Firestore (Products & Orders)")]
    FirebaseStorage[("Firebase Storage (Product Images)")]
    FirebaseAuth[["Firebase Auth (Admin Login)"]]
    RazorpayAPI["Razorpay Payment Gateway API"]
    LocalStorage[("Local Storage (Demo Mode Data)")]

    Client -->|1. Authenticate| FirebaseAuth
    Client -->|2. Query/Mutate Products & Orders| FirebaseDB
    Client -->|3. Upload Compressed Images| FirebaseStorage
    Client -->|4. Request Razorpay Order ID| VercelServerless
    VercelServerless -->|5. Generate Order| RazorpayAPI
    Client -->|6. Open Payment Gateway UI| RazorpayAPI
    Client -.->|Fallback / Demo Mode| LocalStorage
```

### Key Architectural Layers:

#### 1. Backend Serverless Integration: Vercel Functions
*   To secure financial credentials, Razorpay orders are generated via a server-side endpoint.
*   The serverless function [create-order.js](file:///d:/mani%20hastkala/api/create-order.js) runs on Node.js. It accepts the order amount from the client, communicates with the Razorpay API, generates a secure `order_id`, and returns it alongside credentials to the client.
*   **Vite Local Interceptor**: During local development (`npm run dev`), Vite's configuration [vite.config.js](file:///d:/mani%20hastkala/vite.config.js) implements custom middleware that mocks/intercepts the serverless `/api/create-order` endpoint, hitting Razorpay directly without needing to spin up a separate API server.

#### 2. Database & Storage: Firebase
*   **Firestore Database**: Houses collections for:
    *   `products`: Stores name, category, price, stock, image URLs, artisan data, ratings, and user reviews.
    *   `orders`: Stores checkout data, user address, payment method (COD or ONLINE), timestamp, status, and Razorpay transaction hashes.
    *   `admins`: Stores a whitelist of authorized administrative emails.
*   **Firebase Authentication**: Controls access to the Admin Dashboard using secure Email/Password authentication.
*   **Firebase Storage**: Used by administrators to upload new high-resolution product photos.
*   **Demo Mode Fallback**: The app implements an automatic fallback mechanism. If Firebase credentials are not set up, or if firestore fetches fail due to network/rules issues, the app switches to **Demo Mode** (`localStorage`-driven), ensuring the website remains fully operational using seeded data.

---

## 4. Data Flow Models

### A. Catalog Retrieval & Fallback Data Flow
When a user opens the web application, products are retrieved from the database using the following lifecycle:

```mermaid
sequenceDiagram
    participant Home as Home / Catalog Page
    participant Service as dbService.js
    participant Firestore as Firestore Collection (products)
    participant Local as Browser LocalStorage (mani_products_v3)

    Home->>Service: Call getProducts()
    alt Is Demo Mode is active
        Service->>Local: Fetch local products
        Local-->>Service: Return local products JSON
        Service-->>Home: Render products in UI
    else Is Firestore Mode is active
        Service->>Firestore: Request all documents from 'products' collection
        alt Firestore Request Succeeds
            Firestore-->>Service: Return documents list
            Service-->>Home: Render products in UI
        else Firestore Request Fails (Offline / Auth Block)
            Service->>Service: Activate Demo Mode automatically
            Service->>Local: Fetch seeded products
            Local-->>Service: Return local products JSON
            Service-->>Home: Render products (with warning in console)
        end
    end
```

---

### B. Checkout and Payment Flow
This covers how the shopping cart checkout process interacts with the serverless backend and the Razorpay payment gateway.

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Customer
    participant Checkout as Checkout Page
    participant Local as CartContext
    participant Serverless as Vercel Function (/api/create-order)
    participant RZP as Razorpay Checkout Modal
    participant DB as dbService (Firestore / LocalStorage)

    Customer->>Checkout: Fills Shipping Details & Selects Payment Method
    alt Payment Method is ONLINE
        Checkout->>Serverless: POST request with total amount { amount }
        Serverless->>Serverless: Convert INR amount to Paise (amount * 100)
        Serverless->>Serverless: Generate Base64 Auth using API Keys
        Serverless->>RZP: POST to Razorpay API (/v1/orders)
        RZP-->>Serverless: Return Razorpay Order Object (contains order.id)
        Serverless-->>Checkout: Return orderId, keyId, amount, and currency
        Checkout->>RZP: Instantiate window.Razorpay(options) and rzp.open()
        RZP->>Customer: Display Payment UI (Cards, UPI, Netbanking)
        Customer->>RZP: Completes payment details and authorizes transaction
        RZP-->>Checkout: Execute handler() with razorpay_payment_id & signature
        Checkout->>DB: Call addOrder(orderData) with payment confirmation details
        DB-->>Checkout: Return generated Order ID (e.g., MHI-123456)
    else Payment Method is Cash on Delivery (COD)
        Checkout->>DB: Call addOrder(orderData) with status "pending"
        DB-->>Checkout: Return generated Order ID (e.g., MHI-123456)
    end
    Checkout->>Local: Call clearCart()
    Checkout->>Customer: Display Order Completed Screen (showing order ID)
```

---

### C. Admin Product Creation & Image Compression Flow
To keep database payloads small and optimize page loading speeds for customers, images uploaded by administrators are compressed before reaching Firebase Storage or LocalStorage.

```mermaid
sequenceDiagram
    actor Admin as Admin User
    participant AdminUI as Admin Dashboard (Admin.jsx)
    participant Service as dbService.js
    participant Canvas as HTML5 Canvas API
    participant FBStorage as Firebase Storage (/products)
    participant Firestore as Firestore Collection (products)

    Admin->>AdminUI: Click "Add Product" & select Image File
    AdminUI->>Service: Call uploadProductImage(file)
    Service->>Canvas: Execute compressImage(file, max_dimensions)
    Note over Canvas: Resizes image down if exceeds 800x1000px<br/>Converts format to JPEG (Quality: 75%)
    Canvas-->>Service: Return compressed JPEG File Blob
    alt Is Demo Mode Active
        Service-->>AdminUI: Convert to Base64 String URL
    else Is Firestore Mode Active
        Service->>FBStorage: Upload Compressed Blob
        alt Upload Success (under 6 seconds)
            FBStorage-->>Service: Return public download URL
        else Upload Timeout / Failure
            Service-->>AdminUI: Fallback to Base64 String URL
        end
    end
    Service-->>AdminUI: Return image destination URL
    AdminUI->>Service: Call addProduct(productData) with image URL
    Service->>Firestore: Save record in Firestore 'products' collection
    Firestore-->>AdminUI: Complete product creation & refresh product table
```

---

## 5. Key Codebase Files Overview

Below is the file registry of the critical components powering the system:

1.  **Frontend Entry & Setup**:
    *   [index.html](file:///d:/mani%20hastkala/index.html): Defines browser setups, pre-fetches Google fonts (Playfair Display, Poppins), and mounts the React root DOM.
    *   [src/main.jsx](file:///d:/mani%20hastkala/src/main.jsx): Boots the React client-side engine.
    *   [src/App.jsx](file:///d:/mani%20hastkala/src/App.jsx): Outlines routing maps and triggers the opening scrolling intro dynamic effect.
2.  **Context (State Management)**:
    *   [src/context/CartContext.jsx](file:///d:/mani%20hastkala/src/context/CartContext.jsx): Shopping cart storage and modifier functions.
    *   [src/context/WishlistContext.jsx](file:///d:/mani%20hastkala/src/context/WishlistContext.jsx): Favorited products state manager.
3.  **Pages**:
    *   [src/pages/Home.jsx](file:///d:/mani%20hastkala/src/pages/Home.jsx): The main storefront. Houses category filters, search bars, bestsellers showcase, testimonials, the interactive Indian craft map component, and newsletter subscription boxes.
    *   [src/pages/Admin.jsx](file:///d:/mani%20hastkala/src/pages/Admin.jsx): A comprehensive portal for management. Contains statistics tabs (gross revenue, order counts, stock alerts), product editing screens, image file selectors, and orders logs.
    *   [src/pages/Checkout.jsx](file:///d:/mani%20hastkala/src/pages/Checkout.jsx): Holds billing forms, calculates shipping rates dynamically, wraps Razorpay client SDK scripts, and saves incoming client orders.
    *   [src/pages/TrackOrder.jsx](file:///d:/mani%20hastkala/src/pages/TrackOrder.jsx): Queries and exposes real-time processing statuses for placed orders.
4.  **Services**:
    *   [src/services/dbService.js](file:///d:/mani%20hastkala/src/services/dbService.js): The central database coordinator. Contains seeded artisan data structures, positive mock review lists, Canvas API image compression methods, Firebase Firestore CRUD bindings, and LocalStorage fallbacks.
    *   [src/firebase.js](file:///d:/mani%20hastkala/src/firebase.js): Connects credentials to Firebase Auth, Firestore, and Storage instances.
5.  **Serverless APIs**:
    *   [api/create-order.js](file:///d:/mani%20hastkala/api/create-order.js): Node.js handler deployed on Vercel to securely handle Razorpay order instantiation.
