import os
import sys
from PIL import Image

# PowerPoint imports
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

# PDF imports (ReportLab)
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image as RLImage, PageBreak, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.pdfgen import canvas

# Define Workspace directory paths
WORKSPACE = r"d:\mani hastkala"
LOGO_PATH = os.path.join(WORKSPACE, "public", "logo.jpg")

# Define Theme Colors
COLOR_DARK_BG = RGBColor(15, 23, 42)      # #0F172A (Deep Slate/Blue)
COLOR_LIGHT_BG = RGBColor(250, 248, 245)  # #FAF8F5 (Warm Cream)
COLOR_CARD_BG = RGBColor(255, 255, 255)   # White
COLOR_BORDER = RGBColor(226, 232, 240)    # #E2E8F0 (Slate border)
COLOR_TEXT_DARK = RGBColor(30, 41, 59)    # #1E293B (Dark Slate text)
COLOR_TEXT_LIGHT = RGBColor(248, 250, 252)# #F8FAFC (White/Light text)
COLOR_TEXT_SLATE = RGBColor(100, 116, 139)# #64748B (Muted Gray text)
COLOR_GOLD = RGBColor(217, 119, 6)        # #D97706 (Amber Gold)
COLOR_CRIMSON = RGBColor(185, 28, 28)     # #B91C1C (Terracotta Crimson)

# HEX equivalent for ReportLab
HEX_DARK_BG = colors.HexColor("#0F172A")
HEX_LIGHT_BG = colors.HexColor("#FAF8F5")
HEX_BORDER = colors.HexColor("#E2E8F0")
HEX_TEXT_DARK = colors.HexColor("#1E293B")
HEX_TEXT_SLATE = colors.HexColor("#64748B")
HEX_GOLD = colors.HexColor("#D97706")
HEX_CRIMSON = colors.HexColor("#B91C1C")
HEX_LIGHT_BLUE = colors.HexColor("#F8FAFC")


# -------------------------------------------------------------
# PPTX HELPER FUNCTIONS
# -------------------------------------------------------------

def set_bg_color(slide, color):
    """Fills the slide background with a solid color."""
    bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
    bg.fill.solid()
    bg.fill.fore_color.rgb = color
    bg.line.fill.background()  # Transparent line
    # Since we call this first, it naturally sits at the very bottom of the z-order stack

def add_card(slide, left, top, width, height, bg_color=COLOR_CARD_BG, border_color=COLOR_BORDER):
    """Draws a rounded card box to structure content pages visually."""
    card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    card.fill.solid()
    card.fill.fore_color.rgb = bg_color
    if border_color:
        card.line.color.rgb = border_color
        card.line.width = Pt(1)
    else:
        card.line.fill.background()
    return card

def add_textbox(slide, left, top, width, height, text, font_name='Segoe UI', font_size=11, color=COLOR_TEXT_DARK, bold=False, italic=False, align=PP_ALIGN.LEFT):
    """Adds a standard text block with precise layout and typography settings."""
    txBox = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = txBox.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.alignment = align
    p.text = text
    p.font.name = font_name
    p.font.size = Pt(font_size)
    p.font.bold = bold
    p.font.italic = italic
    p.font.color.rgb = color
    return txBox

def add_bullet_list(slide, left, top, width, height, bullets, font_name='Segoe UI', font_size=11, color=COLOR_TEXT_DARK):
    """Creates a custom bulleted list with neat line-height spacing."""
    txBox = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = txBox.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    
    for i, bullet in enumerate(bullets):
        if i == 0:
            p = tf.paragraphs[0]
        else:
            p = tf.add_paragraph()
        p.text = "•  " + bullet
        p.font.name = font_name
        p.font.size = Pt(font_size)
        p.font.color.rgb = color
        p.space_after = Pt(6)
    return txBox

def create_content_slide(prs, title_text):
    """Generates a blank content slide with custom unified framing, titles, logo and footers."""
    slide_layout = prs.slide_layouts[6]  # Use blank layout
    slide = prs.slides.add_slide(slide_layout)
    
    # Background Warm Cream
    set_bg_color(slide, COLOR_LIGHT_BG)
    
    # Slide Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(10.0), Inches(0.8))
    tf = title_box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.text = title_text
    p.font.name = 'Georgia'
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = COLOR_CRIMSON
    
    # Logo top-right
    if os.path.exists(LOGO_PATH):
        slide.shapes.add_picture(LOGO_PATH, Inches(11.733), Inches(0.4), width=Inches(0.8), height=Inches(0.8))
    
    # Gold Horizontal Separator
    line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.3), Inches(11.733), Inches(0.02))
    line.fill.solid()
    line.fill.fore_color.rgb = COLOR_GOLD
    line.line.fill.background()
    
    # Footer Divider Line
    f_line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(6.8), Inches(11.733), Inches(0.01))
    f_line.fill.solid()
    f_line.fill.fore_color.rgb = COLOR_BORDER
    f_line.line.fill.background()
    
    # Footer Text
    footer_box = slide.shapes.add_textbox(Inches(0.8), Inches(6.9), Inches(11.733), Inches(0.3))
    tf_f = footer_box.text_frame
    tf_f.word_wrap = True
    tf_f.margin_left = tf_f.margin_right = tf_f.margin_top = tf_f.margin_bottom = 0
    p_f = tf_f.paragraphs[0]
    p_f.text = "Mani's Hastkala — System Architecture & Technical Documentation"
    p_f.font.name = 'Segoe UI'
    p_f.font.size = Pt(8.5)
    p_f.font.color.rgb = COLOR_TEXT_SLATE
    
    return slide


# -------------------------------------------------------------
# PPTX BUILDER FUNCTION
# -------------------------------------------------------------

def build_pptx(output_path):
    print("Generating PPTX presentation...")
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    
    # ---------------------------------------------------------
    # SLIDE 1: Title Slide (Dark Theme)
    # ---------------------------------------------------------
    slide_layout = prs.slide_layouts[6]
    s1 = prs.slides.add_slide(slide_layout)
    set_bg_color(s1, COLOR_DARK_BG)
    
    # Add Gold Border Accent Frame around Slide 1
    accent_frame = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.3), Inches(0.3), Inches(12.733), Inches(6.9))
    accent_frame.fill.background()
    accent_frame.line.color.rgb = COLOR_GOLD
    accent_frame.line.width = Pt(1.5)
    
    # Centered Content Layout
    # Logo on the left
    if os.path.exists(LOGO_PATH):
        s1.shapes.add_picture(LOGO_PATH, Inches(1.8), Inches(2.25), width=Inches(3.0), height=Inches(3.0))
        
    # Text on the right
    tx_box = s1.shapes.add_textbox(Inches(5.3), Inches(2.2), Inches(6.3), Inches(3.0))
    tf = tx_box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    
    p1 = tf.paragraphs[0]
    p1.text = "Mani's Hastkala"
    p1.font.name = 'Georgia'
    p1.font.size = Pt(48)
    p1.font.bold = True
    p1.font.color.rgb = COLOR_GOLD
    p1.space_after = Pt(8)
    
    p2 = tf.add_paragraph()
    p2.text = "Technical Documentation & System Architecture"
    p2.font.name = 'Georgia'
    p2.font.size = Pt(20)
    p2.font.color.rgb = COLOR_TEXT_LIGHT
    p2.space_after = Pt(24)
    
    p3 = tf.add_paragraph()
    p3.text = "A Premium E-commerce Platform for Traditional Indian Handcrafted Products"
    p3.font.name = 'Segoe UI'
    p3.font.size = Pt(11)
    p3.font.italic = True
    p3.font.color.rgb = COLOR_TEXT_SLATE
    p3.space_after = Pt(36)
    
    p4 = tf.add_paragraph()
    p4.text = "Version 1.0.0 | August 2026"
    p4.font.name = 'Segoe UI'
    p4.font.size = Pt(10)
    p4.font.color.rgb = COLOR_TEXT_SLATE
    
    # ---------------------------------------------------------
    # SLIDE 2: Project Overview & Core Mission
    # ---------------------------------------------------------
    s2 = create_content_slide(prs, "Project Overview & Mission")
    
    # Left Card: About the platform
    add_card(s2, 0.8, 1.7, 5.6, 4.8)
    add_textbox(s2, 1.1, 2.0, 5.0, 0.4, "ABOUT MANI'S HASTKALA", font_name='Georgia', font_size=15, color=COLOR_CRIMSON, bold=True)
    
    desc_text = (
        "Mani's Hastkala is a premium, artisan-focused e-commerce application "
        "designed to celebrate and showcase handcrafted Indian art, accessories, "
        "home decor, and traditional products created by rural master craftsmen.\n\n"
        "The platform establishes a direct connection between local artisans "
        "and modern consumers, eliminating intermediaries to ensure fair compensation "
        "and preserve ancient, generational crafting heritage."
    )
    add_textbox(s2, 1.1, 2.6, 5.0, 3.5, desc_text, font_size=12, color=COLOR_TEXT_DARK)
    
    # Right Card: Platform Capabilities
    add_card(s2, 6.9, 1.7, 5.6, 4.8)
    add_textbox(s2, 7.2, 2.0, 5.0, 0.4, "PLATFORM CAPABILITIES", font_name='Georgia', font_size=15, color=COLOR_GOLD, bold=True)
    
    capabilities = [
        "Interactive Craft Map: Immersive SVG-based map enabling discovery of unique products by regional Indian origin.",
        "Optimized Shopping Cart & Wishlist: High-performance state synchronization using React Context API.",
        "Razorpay Payments: Deployed serverless payment checkout supporting UPI, Cards, Netbanking, and Cash on Delivery.",
        "Admin Analytics Dashboard: Controls for tracking gross revenue, managing inventory, and updating fulfillment.",
        "Resilient Offline Mode: Automatic local data-store fallback when external cloud connections are blocked."
    ]
    add_bullet_list(s2, 7.2, 2.6, 5.0, 3.5, capabilities, font_size=11)
    
    # ---------------------------------------------------------
    # SLIDE 3: Technology Stack Overview
    # ---------------------------------------------------------
    s3 = create_content_slide(prs, "Technology Stack Overview")
    
    # Front-end Card
    add_card(s3, 0.8, 1.7, 3.6, 4.8)
    add_textbox(s3, 1.1, 2.0, 3.0, 0.4, "FRONTEND LAYER", font_name='Georgia', font_size=14, color=COLOR_CRIMSON, bold=True)
    fe_tech = [
        "React v18 SPA for component reactivity & virtual DOM updates.",
        "Vite for fast developer tooling and builds.",
        "Tailwind CSS for modern, responsive styling & grids.",
        "Framer Motion for layout triggers & animations.",
        "Lucide React for crisp, responsive vector icon assets."
    ]
    add_bullet_list(s3, 1.1, 2.5, 3.0, 3.8, fe_tech, font_size=10.5)
    
    # Serverless & Payments Card
    add_card(s3, 4.8, 1.7, 3.6, 4.8)
    add_textbox(s3, 5.1, 2.0, 3.0, 0.4, "BACKEND & PAYMENTS", font_name='Georgia', font_size=14, color=COLOR_GOLD, bold=True)
    be_tech = [
        "Node.js Serverless APIs hosted securely on Vercel.",
        "Razorpay Gateway integration via server-side SDK scripts.",
        "Secure credential mapping using environmental vars.",
        "Local API proxy interceptor inside Vite configurations."
    ]
    add_bullet_list(s3, 5.1, 2.5, 3.0, 3.8, be_tech, font_size=10.5)
    
    # Cloud Database Card
    add_card(s3, 8.8, 1.7, 3.6, 4.8)
    add_textbox(s3, 9.1, 2.0, 3.0, 0.4, "CLOUD SERVICES", font_name='Georgia', font_size=14, color=COLOR_TEXT_DARK, bold=True)
    cloud_tech = [
        "Firebase Firestore NoSQL database storing catalogs and orders.",
        "Firebase Auth handling admin authentication states.",
        "Firebase Storage hosting compressed product media.",
        "LocalStorage providing seeded 'Demo Mode' databases."
    ]
    add_bullet_list(s3, 9.1, 2.5, 3.0, 3.8, cloud_tech, font_size=10.5)
    
    # ---------------------------------------------------------
    # SLIDE 4: React Architecture & Global State
    # ---------------------------------------------------------
    s4 = create_content_slide(prs, "React Frontend & State Architecture")
    
    # Left Card: React Lifecycle Hooks
    add_card(s4, 0.8, 1.7, 5.6, 4.8)
    add_textbox(s4, 1.1, 2.0, 5.0, 0.4, "REACT HOOKS & COMPONENT LIFECYCLE", font_name='Georgia', font_size=15, color=COLOR_CRIMSON, bold=True)
    hooks_bullets = [
        "useState (State Hooks): Captures administrative form data, modal toggle flags, checkout entries, and search strings.",
        "useEffect (Side Effects): Triggers database catalog pulls, listens to Firebase auth changes, and binds payment gateways.",
        "useContext (Global Contexts): Accesses shopping cart contents and user preferences instantly from any page component without passing props."
    ]
    add_bullet_list(s4, 1.1, 2.5, 5.0, 3.8, hooks_bullets, font_size=11.5)
    
    # Right Card: Global State Contexts
    add_card(s4, 6.9, 1.7, 5.6, 4.8)
    add_textbox(s4, 7.2, 2.0, 5.0, 0.4, "GLOBAL CONTEXT API PROVIDERS", font_name='Georgia', font_size=15, color=COLOR_GOLD, bold=True)
    
    # Sub-text for contexts
    add_textbox(s4, 7.2, 2.5, 5.0, 0.3, "Shopping Cart Context (CartContext.jsx)", font_name='Segoe UI', font_size=12, color=COLOR_TEXT_DARK, bold=True)
    cart_bullets = [
        "Maintains global shopping cart array.",
        "Exposes functions: addToCart(), removeFromCart(), clearCart().",
        "Tracks custom configurations such as artisanal gift wrapping."
    ]
    add_bullet_list(s4, 7.4, 2.9, 4.8, 1.3, cart_bullets, font_size=10.5)
    
    add_textbox(s4, 7.2, 4.3, 5.0, 0.3, "Favorites Context (WishlistContext.jsx)", font_name='Segoe UI', font_size=12, color=COLOR_TEXT_DARK, bold=True)
    wishlist_bullets = [
        "Manages favorited item lists dynamically.",
        "Exposes toggleWishlist() to bookmark products."
    ]
    add_bullet_list(s4, 7.4, 4.7, 4.8, 1.3, wishlist_bullets, font_size=10.5)
    
    # ---------------------------------------------------------
    # SLIDE 5: System & Hosting Architecture
    # ---------------------------------------------------------
    s5 = create_content_slide(prs, "System & Hosting Architecture")
    
    # Left Card: Vercel Hosting & serverless
    add_card(s5, 0.8, 1.7, 5.6, 4.8)
    add_textbox(s5, 1.1, 2.0, 5.0, 0.4, "HOSTING & SERVERLESS LAYER (VERCEL)", font_name='Georgia', font_size=15, color=COLOR_CRIMSON, bold=True)
    vercel_bullets = [
        "Static Resource Delivery: Client browser receives optimized production bundles instantly from Vercel Edge networks.",
        "Serverless Node.js Handlers: Secure backend functions handle financial gateway logins, isolating API keys.",
        "Development Middleware Proxies: Custom dev server proxies intercept requests local-side to mock endpoints dynamically."
    ]
    add_bullet_list(s5, 1.1, 2.5, 5.0, 3.8, vercel_bullets, font_size=11.5)
    
    # Right Card: Database & Storage
    add_card(s5, 6.9, 1.7, 5.6, 4.8)
    add_textbox(s5, 7.2, 2.0, 5.0, 0.4, "CLOUD STORAGE & RETRIEVAL (FIREBASE)", font_name='Georgia', font_size=15, color=COLOR_GOLD, bold=True)
    firebase_bullets = [
        "Firestore Document Collections: Organizes catalogs (products), order records, and authorization metadata.",
        "Firebase Storage: Scalable object storage holding administrative visual media.",
        "Automatic Resiliency Model: Failsafe structures fall back to local storage seeded datasets if database instances are offline."
    ]
    add_bullet_list(s5, 7.2, 2.5, 5.0, 3.8, firebase_bullets, font_size=11.5)
    
    # ---------------------------------------------------------
    # SLIDE 6: Critical System Data Flows
    # ---------------------------------------------------------
    s6 = create_content_slide(prs, "Critical System Data Flows")
    
    # Left Card: Catalog Retrieval
    add_card(s6, 0.8, 1.7, 5.6, 4.8)
    add_textbox(s6, 1.1, 2.0, 5.0, 0.4, "CATALOG LOAD & FALLBACK PATHS", font_name='Georgia', font_size=15, color=COLOR_CRIMSON, bold=True)
    catalog_flow = [
        "Data Request: Customer opens platform -> Home page dispatches product request to dbService.",
        "Credential Validation: Service validates Firebase configuration.",
        "Active Fetch: Requests items from Firestore database.",
        "Resilient Fallback: If network timeouts occur, dbService switches to local storage seeded catalog, preventing frontend downtime."
    ]
    add_bullet_list(s6, 1.1, 2.5, 5.0, 3.8, catalog_flow, font_size=11.5)
    
    # Right Card: Checkout & Payment
    add_card(s6, 6.9, 1.7, 5.6, 4.8)
    add_textbox(s6, 7.2, 2.0, 5.0, 0.4, "ONLINE CHECKOUT & PAYMENT PIPELINE", font_name='Georgia', font_size=15, color=COLOR_GOLD, bold=True)
    checkout_flow = [
        "Order Setup: User inputs shipping info, selects online payment.",
        "Token Creation: Client submits cost to serverless function, which fetches order_id from Razorpay API.",
        "Modal Launch: Client script receives ID and mounts Razorpay payment gateway overlay.",
        "Confirmation: Customer pays, transaction details and keys save to Firestore, and shopping cart is cleared."
    ]
    add_bullet_list(s6, 7.2, 2.5, 5.0, 3.8, checkout_flow, font_size=11.5)
    
    # ---------------------------------------------------------
    # SLIDE 7: Admin Portal & Image Compression
    # ---------------------------------------------------------
    s7 = create_content_slide(prs, "Admin Portal & Performance Optimization")
    
    # Left Card: Operations
    add_card(s7, 0.8, 1.7, 5.6, 4.8)
    add_textbox(s7, 1.1, 2.0, 5.0, 0.4, "ADMINISTRATIVE OPERATIONS PORTAL", font_name='Georgia', font_size=15, color=COLOR_CRIMSON, bold=True)
    admin_bullets = [
        "Secure Dashboard access restricted to whitelist database values.",
        "Sales KPIs: Dynamic trackers summarizing total gross sales, fulfilled volumes, and active listings.",
        "Fulfillment Monitoring: Controls to transition order states between Pending, Dispatched, and Delivered.",
        "Inventory CRUD: Administrative panels to add, modify, or delete products and artisanal descriptions."
    ]
    add_bullet_list(s7, 1.1, 2.5, 5.0, 3.8, admin_bullets, font_size=11.5)
    
    # Right Card: Compression
    add_card(s7, 6.9, 1.7, 5.6, 4.8)
    add_textbox(s7, 7.2, 2.0, 5.0, 0.4, "CANVAS IMAGE COMPRESSION ENGINE", font_name='Georgia', font_size=15, color=COLOR_GOLD, bold=True)
    compress_bullets = [
        "Problem: Raw image uploads slow client loading speeds.",
        "Solution: Admin interface intercepts media selections.",
        "Processing: Draws image onto an HTML5 Canvas element.",
        "Resizing: Restricts maximum dimensions to 800x1000px.",
        "Export: Converts to a lightweight JPEG (75% quality factor).",
        "Result: Decreases payloads by 90% (~5MB down to ~150KB), ensuring fast load speeds."
    ]
    add_bullet_list(s7, 7.2, 2.5, 5.0, 3.8, compress_bullets, font_size=11)
    
    # ---------------------------------------------------------
    # SLIDE 8: Key Codebase Files Overview
    # ---------------------------------------------------------
    s8 = create_content_slide(prs, "Key Codebase Files & Responsibilities")
    
    # Table layout
    rows, cols = 7, 3
    left, top, width, height = Inches(0.8), Inches(1.8), Inches(11.733), Inches(4.5)
    table_shape = s8.shapes.add_table(rows, cols, left, top, width, height)
    table = table_shape.table
    
    # Set Column Widths
    table.columns[0].width = Inches(2.8)  # File Path
    table.columns[1].width = Inches(2.2)  # Type
    table.columns[2].width = Inches(6.733) # Responsibility
    
    # Data to populate
    headers = ["FILE PATH", "COMPONENT TYPE", "PRIMARY RESPONSIBILITY"]
    data = [
        ["src/main.jsx", "Bootstrapper", "Initializes React Client virtual DOM tree onto the browser shell root."],
        ["src/App.jsx", "Router / Shell", "Defines page pathways, loads global states, triggers scrolling entry animation."],
        ["src/pages/Home.jsx", "Page Element", "Storefront homepage, categories filter, search widgets, and craft maps."],
        ["src/pages/Admin.jsx", "Page Element", "KPI analytics summaries, catalog editor tables, and orders logs."],
        ["src/services/dbService.js", "Service Logic", "Database CRUD processes, Canvas image compressor, and Demo-mode fallbacks."],
        ["api/create-order.js", "Serverless API", "Vercel Node.js function securely setting up Razorpay transaction instances."]
    ]
    
    # Format and populate header row
    for col_idx, header in enumerate(headers):
        cell = table.cell(0, col_idx)
        cell.text = header
        cell.fill.solid()
        cell.fill.fore_color.rgb = COLOR_DARK_BG
        for p in cell.text_frame.paragraphs:
            p.alignment = PP_ALIGN.LEFT
            p.font.name = 'Georgia'
            p.font.size = Pt(11)
            p.font.bold = True
            p.font.color.rgb = COLOR_TEXT_LIGHT
            
    # Populate data rows
    for row_idx, row_data in enumerate(data):
        for col_idx, text in enumerate(row_data):
            cell = table.cell(row_idx + 1, col_idx)
            cell.text = text
            cell.fill.solid()
            # Alternating background colors
            if row_idx % 2 == 0:
                cell.fill.fore_color.rgb = RGBColor(241, 245, 249) # #F1F5F9
            else:
                cell.fill.fore_color.rgb = COLOR_CARD_BG
                
            for p in cell.text_frame.paragraphs:
                p.alignment = PP_ALIGN.LEFT
                p.font.name = 'Segoe UI'
                p.font.size = Pt(10)
                p.font.color.rgb = COLOR_TEXT_DARK
                if col_idx == 0:
                    p.font.bold = True
                    p.font.color.rgb = COLOR_CRIMSON
                    
    # ---------------------------------------------------------
    # SLIDE 9: Closing Slide (Dark Theme)
    # ---------------------------------------------------------
    s9 = prs.slides.add_slide(slide_layout)
    set_bg_color(s9, COLOR_DARK_BG)
    
    # Accent Frame
    accent_frame_9 = s9.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.3), Inches(0.3), Inches(12.733), Inches(6.9))
    accent_frame_9.fill.background()
    accent_frame_9.line.color.rgb = COLOR_GOLD
    accent_frame_9.line.width = Pt(1.5)
    
    # Centered Logo
    if os.path.exists(LOGO_PATH):
        s9.shapes.add_picture(LOGO_PATH, Inches(5.166), Inches(1.5), width=Inches(3.0), height=Inches(3.0))
        
    # Text
    tx_box_9 = s9.shapes.add_textbox(Inches(1.0), Inches(4.8), Inches(11.333), Inches(2.0))
    tf_9 = tx_box_9.text_frame
    tf_9.word_wrap = True
    tf_9.margin_left = tf_9.margin_right = tf_9.margin_top = tf_9.margin_bottom = 0
    
    p9_1 = tf_9.paragraphs[0]
    p9_1.alignment = PP_ALIGN.CENTER
    p9_1.text = "Mani's Hastkala"
    p9_1.font.name = 'Georgia'
    p9_1.font.size = Pt(36)
    p9_1.font.bold = True
    p9_1.font.color.rgb = COLOR_GOLD
    p9_1.space_after = Pt(6)
    
    p9_2 = tf_9.add_paragraph()
    p9_2.alignment = PP_ALIGN.CENTER
    p9_2.text = "Preserving Heritage • Empowering Rural Artisans"
    p9_2.font.name = 'Georgia'
    p9_2.font.size = Pt(16)
    p9_2.font.color.rgb = COLOR_TEXT_LIGHT
    p9_2.space_after = Pt(12)
    
    p9_3 = tf_9.add_paragraph()
    p9_3.alignment = PP_ALIGN.CENTER
    p9_3.text = "Technical Documentation End | August 2026"
    p9_3.font.name = 'Segoe UI'
    p9_3.font.size = Pt(10)
    p9_3.font.color.rgb = COLOR_TEXT_SLATE
    
    # Save the PPTX
    prs.save(output_path)
    print(f"PPTX successfully created at: {output_path}")


# -------------------------------------------------------------
# PDF BUILDER FUNCTION
# -------------------------------------------------------------

class NumberedCanvas(canvas.Canvas):
    """Custom canvas that runs in two passes to compute and draw dynamic header lines, footers, and page numbers."""
    def __init__(self, *args, **kwargs):
        canvas.Canvas.__init__(self, *args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_decorations(num_pages)
            canvas.Canvas.showPage(self)
        canvas.Canvas.save(self)

    def draw_decorations(self, page_count):
        # Skip header and footer on the cover slide (page 1)
        if self._pageNumber > 1:
            # Header
            self.setFont("Helvetica-Bold", 8)
            self.setFillColor(HEX_DARK_BG)
            self.drawString(54, 745, "Mani's Hastkala — Technical System Documentation")
            
            # Header Divider line
            self.setStrokeColor(HEX_GOLD)
            self.setLineWidth(0.75)
            self.line(54, 737, 558, 737)
            
            # Footer
            self.setFont("Helvetica", 8)
            self.setFillColor(HEX_TEXT_SLATE)
            self.drawString(54, 40, "Confidential — Mani's Hastkala Architecture Guide")
            
            # Page Number
            page_text = f"Page {self._pageNumber} of {page_count}"
            self.drawRightString(558, 40, page_text)
            
            # Footer line
            self.setStrokeColor(HEX_BORDER)
            self.setLineWidth(0.5)
            self.line(54, 52, 558, 52)


def build_pdf(output_path):
    print("Generating PDF document...")
    doc = SimpleDocTemplate(
        output_path,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=72,
        bottomMargin=72
    )
    
    styles = getSampleStyleSheet()
    
    # Define custom typography and styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=32,
        leading=38,
        textColor=HEX_DARK_BG,
        alignment=1, # Center
        spaceAfter=10
    )
    
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=15,
        leading=20,
        textColor=HEX_GOLD,
        alignment=1, # Center
        spaceAfter=30
    )
    
    meta_style = ParagraphStyle(
        'DocMeta',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=10,
        leading=14,
        textColor=HEX_TEXT_SLATE,
        alignment=1, # Center
        spaceAfter=150
    )
    
    h1_style = ParagraphStyle(
        'SectionH1',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=HEX_CRIMSON,
        spaceBefore=18,
        spaceAfter=10,
        keepWithNext=True
    )
    
    h2_style = ParagraphStyle(
        'SectionH2',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=HEX_DARK_BG,
        spaceBefore=12,
        spaceAfter=6,
        keepWithNext=True
    )
    
    body_style = ParagraphStyle(
        'BodyDark',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=15,
        textColor=HEX_TEXT_DARK,
        spaceAfter=10
    )
    
    bullet_style = ParagraphStyle(
        'BulletPoint',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=14,
        textColor=HEX_TEXT_DARK,
        leftIndent=20,
        firstLineIndent=-10,
        spaceAfter=6
    )
    
    code_cell_style = ParagraphStyle(
        'CodeCell',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=9,
        leading=11,
        textColor=HEX_CRIMSON
    )
    
    story = []
    
    # ---------------------------------------------------------
    # COVER PAGE
    # ---------------------------------------------------------
    story.append(Spacer(1, 40))
    # Add Logo centered
    if os.path.exists(LOGO_PATH):
        story.append(RLImage(LOGO_PATH, width=150, height=150))
    story.append(Spacer(1, 30))
    story.append(Paragraph("Mani's Hastkala", title_style))
    story.append(Paragraph("Technical System & Architecture Documentation", subtitle_style))
    story.append(Spacer(1, 20))
    story.append(Paragraph("A comprehensive technical guide to the React SPA, Firebase cloud services,<br/>Vercel serverless integration, and Razorpay payment configurations.", ParagraphStyle('CenterText', parent=body_style, alignment=1, textColor=HEX_TEXT_DARK, fontSize=11, leading=16)))
    story.append(Spacer(1, 100))
    story.append(Paragraph("Version 1.0.0 &bull; August 2026<br/>Prepared for Master Rural Artisans of India", meta_style))
    story.append(PageBreak())
    
    # ---------------------------------------------------------
    # PAGE 2: Executive Summary & Overview
    # ---------------------------------------------------------
    story.append(Paragraph("1. Executive Summary & Philosophy", h1_style))
    story.append(Paragraph(
        "Mani's Hastkala is an e-commerce platform developed to connect rural Indian artisans "
        "directly with contemporary consumers. The application hosts a premium catalog of traditional, "
        "handcrafted items, including fine art, personal accessories, and regional home decor.",
        body_style
    ))
    story.append(Paragraph(
        "By bypassing conventional retail distribution layers, the platform passes maximum financial yields "
        "directly to the craftsmen, preserving ancestral craftsmanship and providing sustainable livelihoods. "
        "Technically, the project is structured as a resilient, modern Single Page Application (SPA) utilizing "
        "highly responsive React state containers, secure serverless cloud APIs, and a robust offline database "
        "fallback system.",
        body_style
    ))
    
    story.append(Paragraph("Core Platform Modules:", h2_style))
    story.append(Paragraph("&bull; <b>Artisan Showcase & Craft Map:</b> Immersive discovery tools featuring SVG interactive maps indicating product origins.", bullet_style))
    story.append(Paragraph("&bull; <b>Frictionless Cart & Wishlists:</b> High-performance memory stores driven by React's Context API.", bullet_style))
    story.append(Paragraph("&bull; <b>Secure Online Checkout:</b> Vercel-hosted serverless billing script paired with the Razorpay Web overlay.", bullet_style))
    story.append(Paragraph("&bull; <b>Protected Administrator Panel:</b> Gated analytics, catalog editor tables, and orders fulfillment logs.", bullet_style))
    story.append(Paragraph("&bull; <b>Resilient Failsafe Mode:</b> Transparent local storage structures that activate automatically if databases are unreachable.", bullet_style))
    
    story.append(Spacer(1, 10))
    
    # ---------------------------------------------------------
    # PAGE 3: Technology Stack
    # ---------------------------------------------------------
    story.append(Paragraph("2. Technology Stack", h1_style))
    story.append(Paragraph(
        "The project is engineered with a separation of concerns across multiple layers of the system. "
        "Below is a tabular list of key technologies utilized:",
        body_style
    ))
    
    tech_data = [
        [Paragraph("<b>Category</b>", body_style), Paragraph("<b>Technology</b>", body_style), Paragraph("<b>Usage & Scope</b>", body_style)],
        [Paragraph("Frontend", body_style), Paragraph("React v18 &amp; Vite", body_style), Paragraph("Client routing and component-driven view updates.", body_style)],
        [Paragraph("Styling & UX", body_style), Paragraph("Tailwind CSS &amp; Framer Motion", body_style), Paragraph("Responsive grids, visual polish, and layout transition animations.", body_style)],
        [Paragraph("Backend API", body_style), Paragraph("Node.js Serverless", body_style), Paragraph("API handlers hosted on Vercel for Razorpay order generation.", body_style)],
        [Paragraph("Database", body_style), Paragraph("Firebase Firestore", body_style), Paragraph("Document collections storing inventory metadata and orders.", body_style)],
        [Paragraph("Media Storage", body_style), Paragraph("Firebase Storage", body_style), Paragraph("Hosting for compressed product graphics and assets.", body_style)],
        [Paragraph("Authentication", body_style), Paragraph("Firebase Auth", body_style), Paragraph("Administrative identity verification and whitelisting.", body_style)],
        [Paragraph("Failsafe Storage", body_style), Paragraph("Browser LocalStorage", body_style), Paragraph("Seeded local fallback DB for zero-config offline execution.", body_style)]
    ]
    
    tech_table = Table(tech_data, colWidths=[100, 140, 264])
    tech_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), HEX_DARK_BG),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,0), 6),
        ('TOPPADDING', (0,0), (-1,0), 6),
        ('GRID', (0,0), (-1,-1), 0.5, HEX_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, HEX_LIGHT_BLUE]),
        ('TOPPADDING', (0,1), (-1,-1), 6),
        ('BOTTOMPADDING', (0,1), (-1,-1), 6),
    ]))
    
    # Force textcolor for headers
    for i in range(3):
        tech_data[0][i].style.textColor = colors.white
        
    story.append(tech_table)
    story.append(PageBreak())
    
    # ---------------------------------------------------------
    # PAGE 4: System Architecture & Data Flows
    # ---------------------------------------------------------
    story.append(Paragraph("3. System Architecture & Core Data Flows", h1_style))
    story.append(Paragraph(
        "Mani's Hastkala leverages a decoupled, serverless system layout, "
        "allowing the frontend to communicate directly with client-side cloud services while reserving "
        "financial computations for secure serverless functions.",
        body_style
    ))
    
    story.append(Paragraph("3.1 Catalog Retrieval Flow & Resiliency", h2_style))
    story.append(Paragraph(
        "1. <b>Discovery:</b> When a user accesses the site, the Home page initiates a catalog retrieval call to <code>dbService.js</code>.<br/>"
        "2. <b>Database Check:</b> The service verifies the existence of Firebase environmental variables.<br/>"
        "3. <b>Fetch:</b> If credentials are set, it queries the Firestore <code>products</code> collection.<br/>"
        "4. <b>Resilient Fallback (Demo Mode):</b> If the query fails due to connectivity blocks or empty setups, "
        "the service automatically loads the local seeded data. A warning is written to the developer console, "
        "ensuring the customer sees a functional page.",
        body_style
    ))
    
    story.append(Paragraph("3.2 Secure Razorpay Payment Flow", h2_style))
    story.append(Paragraph(
        "1. <b>Initiation:</b> The user completes shipping details inside <code>Checkout.jsx</code> and chooses Online Payment.<br/>"
        "2. <b>Serverless Dispatch:</b> The client posts the payment amount to Vercel's <code>/api/create-order</code> handler.<br/>"
        "3. <b>Order Request:</b> The Node.js handler logs into Razorpay API, creates an order ID, and returns it to the client.<br/>"
        "4. <b>UI Mounting:</b> The client loads Razorpay's overlay script, prompting the user for UPI, card, or banking details.<br/>"
        "5. <b>Verification & Storage:</b> Upon authorization, Razorpay triggers a callback. The client captures the transaction signature, "
        "records the order in Firestore, resets the Cart Context, and triggers the completed screen.",
        body_style
    ))
    
    story.append(Paragraph("3.3 Admin Image Compression Pipeline", h2_style))
    story.append(Paragraph(
        "To avoid loading large assets that delay client catalog speeds, the administrative dashboard incorporates "
        "a client-side compressor using the HTML5 Canvas API:<br/>"
        "1. <b>File Selection:</b> The administrator uploads a high-resolution photo inside <code>Admin.jsx</code>.<br/>"
        "2. <b>Canvas Interpolation:</b> The file is loaded into an HTML5 Canvas container.<br/>"
        "3. <b>Rescaling:</b> If the width or height exceeds 800x1000 pixels, it is scaled down proportionally.<br/>"
        "4. <b>JPEG Export:</b> The Canvas converts the image into a JPEG blob using a 75% quality multiplier.<br/>"
        "5. <b>Cloud Upload:</b> The optimized, lightweight blob (~150KB down from ~5MB) is uploaded to Firebase Storage, "
        "achieving a 90%+ database storage saving and rapid page load speeds.",
        body_style
    ))
    story.append(PageBreak())
    
    # ---------------------------------------------------------
    # PAGE 5: Codebase File Registry
    # ---------------------------------------------------------
    story.append(Paragraph("4. Key Codebase Files Registry", h1_style))
    story.append(Paragraph(
        "This section catalogs the critical code documents that drive the Mani's Hastkala application:",
        body_style
    ))
    
    # Code registry data
    reg_headers = [Paragraph("<b>File Path</b>", body_style), Paragraph("<b>Type</b>", body_style), Paragraph("<b>Description</b>", body_style)]
    reg_rows = [
        reg_headers,
        [Paragraph("src/main.jsx", code_cell_style), Paragraph("React Bootstrapper", body_style), Paragraph("Mounts the React application tree onto the HTML DOM container index.html.", body_style)],
        [Paragraph("src/App.jsx", code_cell_style), Paragraph("App Router & Shell", body_style), Paragraph("Declares global route mapping, configures context providers, and triggers loading screen animations.", body_style)],
        [Paragraph("src/pages/Home.jsx", code_cell_style), Paragraph("Page View", body_style), Paragraph("Home storefront, containing categories selection, search utilities, craft maps, and catalog grids.", body_style)],
        [Paragraph("src/pages/Admin.jsx", code_cell_style), Paragraph("Page View (Protected)", body_style), Paragraph("KPI analytics widgets, product addition interfaces, and order processing logs.", body_style)],
        [Paragraph("src/services/dbService.js", code_cell_style), Paragraph("Service Module", body_style), Paragraph("Coordinates all CRUD requests, connects Firebase Firestore APIs, compresses files, and holds fallback tables.", body_style)],
        [Paragraph("api/create-order.js", code_cell_style), Paragraph("Node Serverless Function", body_style), Paragraph("Secures API keys server-side and negotiates transaction setups directly with Razorpay.", body_style)]
    ]
    
    # Set header color
    for i in range(3):
        reg_rows[0][i].style.textColor = colors.white
        
    reg_table = Table(reg_rows, colWidths=[150, 110, 244])
    reg_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), HEX_DARK_BG),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,0), 6),
        ('TOPPADDING', (0,0), (-1,0), 6),
        ('GRID', (0,0), (-1,-1), 0.5, HEX_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, HEX_LIGHT_BLUE]),
        ('TOPPADDING', (0,1), (-1,-1), 6),
        ('BOTTOMPADDING', (0,1), (-1,-1), 6),
    ]))
    
    story.append(reg_table)
    
    story.append(Spacer(1, 20))
    story.append(Paragraph("5. Verification and Operation", h1_style))
    story.append(Paragraph(
        "To ensure the application operates correctly in all environments:<br/>"
        "&bull; Run <code>npm run dev</code> for local development. Vite will boot and mock the API calls via local routing configurations.<br/>"
        "&bull; Build the production assets using <code>npm run build</code>, compiling JSX into single-page JS structures suitable for hosting.<br/>"
        "&bull; Deploy directly to Vercel using the <code>vercel</code> command. Vercel automatically detects configurations in <code>vercel.json</code> to route database traffic.",
        body_style
    ))
    
    # Build Document using NumberedCanvas
    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"PDF successfully created at: {output_path}")


# -------------------------------------------------------------
# MAIN EXECUTION
# -------------------------------------------------------------
if __name__ == "__main__":
    pptx_path = os.path.join(WORKSPACE, "Mani_Hastkala_Documentation.pptx")
    pdf_path = os.path.join(WORKSPACE, "Mani_Hastkala_Documentation.pdf")
    
    try:
        build_pptx(pptx_path)
    except Exception as e:
        print(f"Error building PPTX: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
        
    try:
        build_pdf(pdf_path)
    except Exception as e:
        print(f"Error building PDF: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

    print("All documentation generated successfully!")
