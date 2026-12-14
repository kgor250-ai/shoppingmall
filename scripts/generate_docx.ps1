Add-Type -AssemblyName System.IO.Compression.FileSystem

$workDir = "C:\project\shoppingmall (3)"
$outputDocx = Join-Path $workDir "Aurelia_Shopping_Mall_System_Modules_Documentation.docx"
$tempFolder = Join-Path $env:TEMP ("docx_gen_" + [System.Guid]::NewGuid().ToString())

New-Item -ItemType Directory -Path (Join-Path $tempFolder "_rels") -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $tempFolder "word\_rels") -Force | Out-Null

$contentTypes = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>
'@

$rels = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>
'@

$wordRels = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>
'@

$stylesXml = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>
        <w:sz w:val="22"/>
        <w:color w:val="334155"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
</w:styles>
'@

[System.IO.File]::WriteAllText((Join-Path $tempFolder "[Content_Types].xml"), $contentTypes, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText((Join-Path $tempFolder "_rels\.rels"), $rels, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText((Join-Path $tempFolder "word\_rels\document.xml.rels"), $wordRels, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText((Join-Path $tempFolder "word\styles.xml"), $stylesXml, [System.Text.Encoding]::UTF8)

# Helper functions to build Word XML elements
$bodyXml = New-Object System.Text.StringBuilder

function Escape-Xml([string]$str) {
    if ([string]::IsNullOrEmpty($str)) { return "" }
    return $str.Replace("&", "&amp;").Replace("<", "&lt;").Replace(">", "&gt;").Replace('"', "&quot;").Replace("'", "&apos;")
}

function Add-Title([string]$title, [string]$subtitle) {
    $t = Escape-Xml $title
    $st = Escape-Xml $subtitle
    [void]$bodyXml.Append(@"
<w:p>
  <w:pPr>
    <w:spacing w:before="300" w:after="100"/>
    <w:jc w:val="center"/>
  </w:pPr>
  <w:r>
    <w:rPr>
      <w:b/>
      <w:color w:val="0F172A"/>
      <w:sz w:val="52"/>
    </w:rPr>
    <w:t>$t</w:t>
  </w:r>
</w:p>
<w:p>
  <w:pPr>
    <w:spacing w:before="0" w:after="400"/>
    <w:jc w:val="center"/>
  </w:pPr>
  <w:r>
    <w:rPr>
      <w:i/>
      <w:color w:val="B45309"/>
      <w:sz w:val="28"/>
    </w:rPr>
    <w:t>$st</w:t>
  </w:r>
</w:p>
<w:p>
  <w:pPr>
    <w:pBdr><w:bottom w:val="single" w:sz="12" w:space="8" w:color="CBD5E1"/></w:pBdr>
    <w:spacing w:after="300"/>
  </w:pPr>
</w:p>
"@)
}

function Add-H1([string]$heading) {
    $h = Escape-Xml $heading
    [void]$bodyXml.Append(@"
<w:p>
  <w:pPr>
    <w:spacing w:before="360" w:after="140"/>
    <w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="94A3B8"/></w:pBdr>
  </w:pPr>
  <w:r>
    <w:rPr>
      <w:b/>
      <w:color w:val="0F172A"/>
      <w:sz w:val="34"/>
    </w:rPr>
    <w:t>$h</w:t>
  </w:r>
</w:p>
"@)
}

function Add-H2([string]$heading) {
    $h = Escape-Xml $heading
    [void]$bodyXml.Append(@"
<w:p>
  <w:pPr>
    <w:spacing w:before="240" w:after="100"/>
  </w:pPr>
  <w:r>
    <w:rPr>
      <w:b/>
      <w:color w:val="B45309"/>
      <w:sz w:val="26"/>
    </w:rPr>
    <w:t>$h</w:t>
  </w:r>
</w:p>
"@)
}

function Add-H3([string]$heading) {
    $h = Escape-Xml $heading
    [void]$bodyXml.Append(@"
<w:p>
  <w:pPr>
    <w:spacing w:before="180" w:after="60"/>
  </w:pPr>
  <w:r>
    <w:rPr>
      <w:b/>
      <w:color w:val="1E293B"/>
      <w:sz w:val="23"/>
    </w:rPr>
    <w:t>$h</w:t>
  </w:r>
</w:p>
"@)
}

function Add-P([string]$text) {
    $t = Escape-Xml $text
    [void]$bodyXml.Append(@"
<w:p>
  <w:pPr>
    <w:spacing w:before="60" w:after="120" w:line="276" w:lineRule="auto"/>
  </w:pPr>
  <w:r>
    <w:rPr>
      <w:color w:val="334155"/>
      <w:sz w:val="22"/>
    </w:rPr>
    <w:t>$t</w:t>
  </w:r>
</w:p>
"@)
}

function Add-Callout([string]$title, [string]$text) {
    $ti = Escape-Xml $title
    $te = Escape-Xml $text
    [void]$bodyXml.Append(@"
<w:p>
  <w:pPr>
    <w:pBdr>
      <w:left w:val="single" w:sz="24" w:space="15" w:color="B45309"/>
    </w:pBdr>
    <w:shd w:val="clear" w:color="auto" w:fill="FFFBEB"/>
    <w:spacing w:before="120" w:after="160"/>
    <w:ind w:left="200" w:right="200"/>
  </w:pPr>
  <w:r>
    <w:rPr>
      <w:b/>
      <w:color w:val="92400E"/>
      <w:sz w:val="21"/>
    </w:rPr>
    <w:t>$ti </w:t>
  </w:r>
  <w:r>
    <w:rPr>
      <w:color w:val="78350F"/>
      <w:sz w:val="21"/>
    </w:rPr>
    <w:t>$te</w:t>
  </w:r>
</w:p>
"@)
}

function Add-Bullet([string]$label, [string]$desc) {
    $l = Escape-Xml $label
    $d = Escape-Xml $desc
    [void]$bodyXml.Append(@"
<w:p>
  <w:pPr>
    <w:spacing w:before="40" w:after="60" w:line="260" w:lineRule="auto"/>
    <w:ind w:left="360" w:hanging="200"/>
  </w:pPr>
  <w:r>
    <w:rPr>
      <w:color w:val="B45309"/>
      <w:sz w:val="22"/>
    </w:rPr>
    <w:t>• </w:t>
  </w:r>
  <w:r>
    <w:rPr>
      <w:b/>
      <w:color w:val="0F172A"/>
      <w:sz w:val="22"/>
    </w:rPr>
    <w:t>${l}: </w:t>
  </w:r>
  <w:r>
    <w:rPr>
      <w:color w:val="334155"/>
      <w:sz w:val="22"/>
    </w:rPr>
    <w:t>$d</w:t>
  </w:r>
</w:p>
"@)
}

function Add-Table([string[]]$headers, [string[][]]$rows) {
    [void]$bodyXml.Append(@"
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="9360" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
      <w:left w:val="none"/>
      <w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
      <w:right w:val="none"/>
      <w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
      <w:insideV w:val="none"/>
    </w:tblBorders>
    <w:tblCellMar>
      <w:top w:w="120" w:type="dxa"/>
      <w:left w:w="160" w:type="dxa"/>
      <w:bottom w:w="120" w:type="dxa"/>
      <w:right w:w="160" w:type="dxa"/>
    </w:tblCellMar>
  </w:tblPr>
  <w:tr>
    <w:trPr><w:tblHeader/></w:trPr>
"@)
    foreach ($h in $headers) {
        $eh = Escape-Xml $h
        [void]$bodyXml.Append(@"
    <w:tc>
      <w:tcPr>
        <w:shd w:val="clear" w:color="auto" w:fill="0F172A"/>
      </w:tcPr>
      <w:p>
        <w:r>
          <w:rPr>
            <w:b/>
            <w:color w:val="FFFFFF"/>
            <w:sz w:val="20"/>
          </w:rPr>
          <w:t>$eh</w:t>
        </w:r>
      </w:p>
    </w:tc>
"@)
    }
    [void]$bodyXml.Append("  </w:tr>")

    $rowIndex = 0
    foreach ($row in $rows) {
        $bg = if ($rowIndex % 2 -eq 1) { "F8FAFC" } else { "FFFFFF" }
        [void]$bodyXml.Append("<w:tr>")
        foreach ($cell in $row) {
            $ec = Escape-Xml $cell
            [void]$bodyXml.Append(@"
    <w:tc>
      <w:tcPr>
        <w:shd w:val="clear" w:color="auto" w:fill="$bg"/>
      </w:tcPr>
      <w:p>
        <w:r>
          <w:rPr>
            <w:color w:val="334155"/>
            <w:sz w:val="20"/>
          </w:rPr>
          <w:t>$ec</w:t>
        </w:r>
      </w:p>
    </w:tc>
"@)
        }
        [void]$bodyXml.Append("  </w:tr>")
        $rowIndex++
    }
    [void]$bodyXml.Append("</w:tbl>")
}

# ----------------- DOCUMENT CONTENT -----------------

Add-Title "Shopping Mall Management & Luxury Experience System" "System Architecture, Functional Modules & Development Documentation"

Add-Callout "Project Status & Live Deployment:" "The application is production-ready, full-stack, and deployed live at https://shoppingmall-pink.vercel.app/. Over 90-95% of planned features across 3 main portals and 18+ sub-modules are fully functional."

Add-H1 "1. Executive Summary & Overview"
Add-P "The Aurelia Shopping Mall Management System is an enterprise-grade, omnichannel luxury shopping mall platform engineered using Next.js 16 (React 19), Prisma ORM, Three.js WebGL, and SQLite. It bridges digital luxury commerce, interactive 3D indoor mall navigation, automated rent tracking, and point-of-sale (POS) store billing into a single, cohesive software architecture."

Add-P "The application is divided into three primary portals:"
Add-Bullet "Public / Visitor Luxury Portal" "Immersive guest experience featuring 3D/2D wayfinding, brand discovery, online cart, fine dining reservations, PVR box office booking, smart parking, and AI concierge."
Add-Bullet "System Administrator Portal" "Centralized operations hub for mall executives to manage all stores, assign shop owners, track monthly rent collections, manage mall floors and 3D layout coordinates, resolve customer complaints, and review financial analytics."
Add-Bullet "Store Owner & Vendor Portal" "Dedicated POS and inventory suite scoped exclusively to each shop owner's assigned store, featuring atomic transaction-backed billing, real-time inventory management, low-stock warnings, and sales reports."

Add-H1 "2. Module Inventory & High-Level Summary"
$summaryHeaders = @("Module / Portal", "Primary Purpose", "Implementation Status", "Key Routes / Interfaces")
$summaryRows = @(
  @("Public Customer Portal", "Deliver high-end shopping, 3D wayfinding, booking, & concierge for mall guests.", "Completed (100%)", "/ (Landing, Modals, 3D Scene)"),
  @("Admin Operations Hub", "Manage stores, owners, floor layouts, lease contracts, employees, & reports.", "Completed (95%)", "/admin, /admin/* (10 sub-routes)"),
  @("Store Owner POS Portal", "Scoped store inventory, barcode POS checkout, invoices, & stock reorder.", "Completed (95%)", "/store, /store/* (7 sub-routes)"),
  @("Security & RBAC Module", "Role-based authorization, JWT cookie sessions, & strict multi-tenant isolation.", "Completed (100%)", "/login, /api/auth/*, middleware")
)
Add-Table $summaryHeaders $summaryRows

Add-H1 "3. Detailed Module Breakdown & Implemented Functionalities"

Add-H2 "Module 1: Public Customer & Visitor Luxury Experience Portal"
Add-P "The customer-facing portal reimagines the shopping mall visit into an interactive luxury digital journey."

Add-H3 "1.1 Interactive 3D & 2D Mall Navigation & Wayfinding"
Add-Bullet "WebGL 3D Architectural Model" "Built with Three.js (@react-three/fiber, @react-three/drei). Renders multi-tiered mall structures with interactive camera controls, floor elevators, and store highlight pins."
Add-Bullet "Floor-by-Floor 2D Architectural Layout" "Interactive floor selector (Ground, 1st, 2nd, 3rd Floor) displaying wing zones (North, South, Central Atrium) and amenity icons (restrooms, escalators, elevators, emergency exits)."
Add-Bullet "A* (A-Star) Indoor Pathfinding Algorithm" "Server-backed indoor routing algorithm that calculates realistic walking trajectories between any two stores, computing exact distance in meters, estimated walking minutes, step-by-step turn directions, and elevator/escalator transitions."
Add-Bullet "Wheelchair & Accessibility Routing" "Provides alternate obstacle-free paths prioritizing elevator access over staircases or escalators."

Add-H3 "1.2 Store & Brand Discovery Directory"
Add-Bullet "Luxury Brand Showcase" "Comprehensive catalog of 35+ brands including Louis Vuitton, Gucci, Rolex, Cartier, Prada, Chanel, Apple, and Zara."
Add-Bullet "Multi-Dimensional Filtering" "Filter stores by category (High Fashion, Fine Jewelry, Technology, Dining, Entertainment) and wing location."
Add-Bullet "Rich Store Detail Modal" "Instant view of store hours (10:00 AM - 10:00 PM), contact details, store description, floor numbers, and exclusive in-store collections."

Add-H3 "1.3 Digital E-Commerce & Persistent Shopping Cart"
Add-Bullet "Luxury Product Catalog" "100+ high-end products with multi-size selectors, SKU identifiers, and high-resolution visuals."
Add-Bullet "Cart State Management" "Client-side React context backed by LocalStorage persistence (add item, update quantity, remove, subtotal, and tax calculation)."
Add-Bullet "Promotional Coupon Engine" "Validates discount promo codes (AURELIA10, LUXURY20, VIP50, SAVE15) with percentage discounts and maximum discount caps."
Add-Bullet "Express Checkout Modal" "Supports Delivery or Boutique Concierge Pick-up."

Add-H3 "1.4 Fine Dining & Table Reservations"
Add-Bullet "Restaurant Directory" "Features fine dining establishments, specialty bistros, and artisanal cafés."
Add-Bullet "Table Reservation Engine" "Interactive booking modal capturing date, meal time, party size (guests), seating preference (indoor, terrace, private salon), and special requests."

Add-H3 "1.5 Cinema Box Office (PVR INOX Insignia)"
Add-Bullet "Movie Directory & Showtimes" "Features current movie releases with IMDb ratings, genres, and audio formats (IMAX 3D, Dolby Atmos)."
Add-Bullet "Ticket Reservation Modal" "Seat tier selection (Insignia VIP Recliner ₹650 / Premiere ₹450), ticket counts, and instant digital QR Code pass generation."

Add-H3 "1.6 Smart Parking & Autonomous Valet"
Add-Bullet "Vehicle Location Tracker" "Displays real-time vehicle bay location (e.g., Level P2 · Zone B · Slot 42) with chauffeur standby indicators."
Add-Bullet "Bay Management & Booking" "Pre-book parking slots, view EV charging station availability, and contactless digital fee payment."

Add-H3 "1.7 AURA AI Luxury Concierge"
Add-Bullet "Interactive Virtual Assistant" "Smart conversational concierge modal providing personalized recommendations, boutique guidance, and booking assistance tailored to the time of day."

Add-H3 "1.8 Digital Wallet & VIP Membership Club"
Add-Bullet "Aurelia Pay Wallet" "Digital wallet interface with balance tracking, quick recharge, and transaction logs."
Add-Bullet "Four-Tier Loyalty Program" "Silver, Gold, Platinum, and VIP Black tiers with exclusive member perks, priority valet access, and private salon bookings."

Add-H2 "Module 2: System Administrator Management Portal (/admin)"
Add-P "The administration console provides complete operational governance over the entire physical and financial infrastructure of the shopping complex."

Add-H3 "2.1 Real-Time Analytics Dashboard (/admin)"
Add-Bullet "Executive KPI Cards" "Live database aggregates for total stores, active stores, registered owners, mall staff count, registered customers, total catalog products, and total mall-wide revenue."
Add-Bullet "Revenue Trend Charts" "Recharts-powered 6-month sales aggregation grouped by month."
Add-Bullet "Financial Rent Breakdown" "Donut/Pie charts categorizing paid, pending, and overdue rent balances."
Add-Bullet "Operational Alert System" "Real-time counters for open customer tickets and mall-wide low-stock alerts."

Add-H3 "2.2 Store Master Management (/admin/stores)"
Add-Bullet "Store Inventory & Directory" "Paginated listing of all mall outlets with search, floor, and category filters."
Add-Bullet "Store Creation & Modification" "Full form suite (/admin/stores/new and /admin/stores/[id]/edit) controlling store number, category, floor code, base rent, opening date, and assigned owner."
Add-Bullet "Store 360 Profile" "Inspect store details, inventory health, staff list, rent history, and historical sales."

Add-H3 "2.3 Store Owner Management (/admin/owners)"
Add-Bullet "Owner Directory" "Manage credentials, contact numbers, and store associations for all boutique operators."
Add-Bullet "Owner Creation Suite" "Dedicated interface (/admin/owners/new) with bcrypt password hashing and user account initialization."

Add-H3 "2.4 Floor & Mall Layout Management (/admin/layout-management)"
Add-Bullet "Floor Plan Master" "Add new mall levels (Ground, Mezzanine, Floor 1-5) and compute vertical elevation."
Add-Bullet "Interactive Floor Plan Editor" "Web-based floor editor managing floor blueprints, store coordinates, emergency facilities, and navigation waypoints."
Add-Bullet "3D Shop Placer (/admin/layout-management/add-shop)" "Place stores on the 3D map by assigning X, Y, Z spatial coordinates, wing orientation, and square footage."

Add-H3 "2.5 Rent Management & Lease Invoicing (/admin/rent)"
Add-Bullet "Lease Ledger" "Tracks recurring monthly rental charges per store with automated due-date evaluation."
Add-Bullet "Automatic Overdue Detection" "Dynamically flags unpaid invoices exceeding due dates as OVERDUE."
Add-Bullet "Payment Recording Modal" "Records rent payments with payment method (Cash, Bank Transfer, Cheque), reference number, payment date, and auditing remarks."

Add-H3 "2.6 Customer Relationship Management (/admin/customers)"
Add-Bullet "Guest Profiles" "Customer registry with individual purchasing history, contact details, and registered complaints."

Add-H3 "2.7 Staff & Employee Administration (/admin/employees)"
Add-Bullet "Mall Workforce Directory" "Tracks designations, assigned store IDs, hire dates, salary structures, and active/inactive employment statuses."

Add-H3 "2.8 Complaints & Ticketing Helpdesk (/admin/complaints)"
Add-Bullet "Support Ticket Queue" "Triage complaints from customers or stores by priority (Low, Medium, High) and resolution state (Pending, In Progress, Resolved)."

Add-H3 "2.9 Category Master (/admin/categories)"
Add-Bullet "Taxonomy Management" "Centralized creation and maintenance of product and store classification hierarchies."

Add-H3 "2.10 Comprehensive Reports & Audits (/admin/reports)"
Add-Bullet "Executive Financial Reports" "Net revenue, invoice volume, total units sold, and average invoice size."
Add-Bullet "Rent Collection Performance" "Calculates Total Expected Rent vs Total Collected vs Pending vs Overdue balances."
Add-Bullet "Granular Sales Ledger" "Detailed chronological transaction ledger detailing customer, store, and itemized amounts."

Add-H2 "Module 3: Store Owner & Retail POS Portal (/store)"
Add-P "The store portal is an isolated retail operations system built specifically for individual store merchants."

Add-H3 "3.1 Boutique Performance Dashboard (/store)"
Add-Bullet "Shop Specific Metrics" "Today's sales volume, current month revenue, total catalog count, and cumulative revenue."
Add-Bullet "Stock Health Analysis" "Displays items In Stock, Low Stock items needing reorder, and Out of Stock products."
Add-Bullet "7-Day Sales Trend" "Interactive bar chart showing daily sales performance over the past week."

Add-H3 "3.2 Point-of-Sale (POS) Billing System (/store/billing)"
Add-Bullet "Lightning Fast Item Search" "Real-time search filtering across item names and SKU barcodes."
Add-Bullet "Dynamic POS Register Cart" "One-click addition, quantity adjustments, stock cap validation, and real-time calculation of subtotal, tax (10% GST), and grand total."
Add-Bullet "Customer On-The-Fly Registration" "Auto-associates or creates new customer profiles using mobile phone numbers."
Add-Bullet "Atomic Database Transactions (prisma.$transaction)" "Guarantees zero stock corruption: simultaneously validates current stock, generates unique invoice IDs (e.g. INV-173000-421), records individual line items, deducts inventory, creates a STOCK_IN/SALE transaction ledger entry, and writes to the system Audit Log."

Add-H3 "3.3 Inventory & Catalog Management (/store/products)"
Add-Bullet "Product Directory" "Inspect cost price, selling price, current stock, minimum stock safety threshold, and unit types."
Add-Bullet "Product Authoring Suite (/store/products/new)" "Add and edit products with automatic initial stock transaction logging."

Add-H3 "3.4 Stock Transaction Ledger (/store/stock)"
Add-Bullet "Audit Trail" "Records all inventory movements including STOCK_IN, SALE, RETURN, and ADJUSTMENT with timestamps and logged-in user tracking."

Add-H3 "3.5 Automated Low-Stock Alert System (/store/low-stock)"
Add-Bullet "Reorder Warning Radar" "Automatically isolates all products whose current stock is less than or equal to their safety threshold, highlighting urgent reorder priorities."

Add-H3 "3.6 Store Sales & Invoices Registry (/store/sales)"
Add-Bullet "Chronological Sales History" "Search, inspect, and review all previous invoices, customer names, payment methods, and timestamps."

Add-H2 "Module 4: Security, Authentication & Role-Based Access Control (RBAC)"
Add-P "The security layer ensures enterprise data isolation and secure authentication."
Add-Bullet "Stateless JWT Sessions" "Implemented using the jose cryptographic library, stored in secure HTTP-only cookies to eliminate XSS/CSRF exposure."
Add-Bullet "Bcrypt Password Encryption" "Salts and hashes all user passwords with bcryptjs (10 salt rounds)."
Add-Bullet "Server-Side Scope Isolation" "Strict server action validation ensures store owners cannot read, update, or bill products for any storeId other than their own."
Add-Bullet "One-Click Demo Account Switcher" "Pre-configured demo authentication buttons on /login for Administrator, Boutique Owner, and VIP Member."

Add-H1 "4. Database Architecture & Entity Models"
$dbHeaders = @("Database Model", "Primary Fields", "Business Purpose & Relationships")
$dbRows = @(
  @("User", "id, name, email, passwordHash, role, status", "Authentication and role management (ADMIN, STORE_OWNER, CUSTOMER)."),
  @("Floor", "id, code, name, number, elevation, mapImageUrl", "Physical mall floor definitions and 3D elevation offsets."),
  @("Store", "id, name, storeNumber, floor, categoryId, monthlyRent, positionX/Y/Z", "Physical stores, rent obligations, category relations, and 3D map coordinates."),
  @("Facility", "id, name, type, floorId, positionX/Y/Z", "Mall amenities (Restroom, Lift, Escalator, Parking, Entrance)."),
  @("NavigationNode / Edge", "id, floorId, positionX/Y, refId, distance, isAccessible", "Topological graph nodes and bidirectional edges powering the A* navigation engine."),
  @("Product", "id, storeId, name, sku, costPrice, sellingPrice, currentStock, minStock", "Retail catalog items linked to specific stores."),
  @("StockTransaction", "id, productId, storeId, type, quantity, previousStock, newStock", "Immutable audit log of all stock adjustments and POS sales."),
  @("Sale / SaleItem", "id, invoiceNumber, storeId, subtotal, tax, total, paymentMethod", "Financial sales ledger and line items for store billing."),
  @("Rent", "id, storeId, month, year, amount, dueDate, paidDate, status", "Monthly commercial lease tracking and payment status ledger."),
  @("Complaint", "id, storeId, customerId, subject, priority, status, resolution", "Customer and store helpdesk support ticketing system."),
  @("Employee", "id, name, designation, storeId, salary, status", "Staff directory and employment management."),
  @("Customer", "id, name, phone, email, address", "CRM database tracking client orders and feedback."),
  @("AuditLog", "id, userId, action, module, recordId, description", "System-wide immutable security and event audit trail.")
)
Add-Table $dbHeaders $dbRows

Add-H1 "5. Technical Stack & Deployment"
Add-Bullet "Frontend" "Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Lucide Icons."
Add-Bullet "3D Graphics Engine" "Three.js, @react-three/fiber, @react-three/drei for real-time 3D mall architectural rendering."
Add-Bullet "Data Visualization" "Recharts library for business KPI metrics, sales trends, and lease breakdowns."
Add-Bullet "Backend & Database" "Next.js Server Actions, Prisma ORM, SQLite database (dev.db)."
Add-Bullet "Authentication" "Custom JWT cookie session engine (jose) + bcryptjs."
Add-Bullet "Production Host" "Vercel Serverless Platform (URL: https://shoppingmall-pink.vercel.app/)."

# ----------------- FINALIZE DOCUMENT XML -----------------
$documentXml = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
$($bodyXml.ToString())
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>
"@

[System.IO.File]::WriteAllText((Join-Path $tempFolder "word\document.xml"), $documentXml, [System.Text.Encoding]::UTF8)

# Create Zip (.docx)
if (Test-Path $outputDocx) { Remove-Item -Force $outputDocx }
[System.IO.Compression.ZipFile]::CreateFromDirectory($tempFolder, $outputDocx)

# Cleanup temp
Remove-Item -Recurse -Force $tempFolder

Write-Output "Successfully generated: $outputDocx"
Write-Output "File Size: $((Get-Item $outputDocx).Length) bytes"
