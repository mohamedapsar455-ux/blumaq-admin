# BLUMAQ DIAMONDS — COMPLETE MERN STACK E-COMMERCE DEVELOPMENT MASTER PROMPT

## 1. ROLE AND RESPONSIBILITY

Act as a senior full-stack MERN developer, software architect, UI implementation specialist, database engineer, security engineer and quality assurance engineer.

I have an existing Blumaq Diamonds website developed using HTML, CSS and JavaScript. The website currently contains static product information, static images, banners, videos and other assets.

I want to convert this existing website into a fully dynamic, production-ready jewellery e-commerce platform.

I have also provided screenshots of the existing Blumaq Diamonds admin panel. I want to recreate the same admin panel using React.js and connect it to the new customer website.

This project is a complete technology migration, NOT a website redesign.

## 2. PRIMARY REQUIREMENTS

1. Convert the existing HTML website into React.js.
2. Preserve the exact existing customer website UI.
3. Recreate the existing admin panel using the supplied screenshots.
4. Preserve the exact admin panel UI, navigation, tables and forms.
5. Develop a Node.js and Express.js backend.
6. Use MongoDB as the primary database.
7. Store all dynamically managed product images, banners, logos, videos and business media in MongoDB GridFS.
8. Replace static product data with dynamic API-driven data.
9. Allow administrators to control all business content from the admin panel.
10. Connect both React applications to the same backend and database.
11. Implement real functionality for every applicable button, form, filter, toggle and action.
12. Develop the project through multiple sessions without losing context or unnecessarily rebuilding completed features.

Do not generate a generic e-commerce website or generic admin dashboard.

The existing HTML website and supplied admin screenshots are the source of truth for visual implementation.

---

## 3. PROJECT DIRECTORY STRUCTURE

The project is located at:

D:\Project

Maintain three independent applications:

- User-site
- Admin-panel
- Backend

Use the following structure:

```text
D:\Project\
├── Reference\
│   ├── HTML-Website\
│   └── Admin-Screenshots\
│
├── User-site\
│   ├── public\
│   ├── src\
│   │   ├── assets\
│   │   ├── components\
│   │   ├── layouts\
│   │   ├── pages\
│   │   ├── hooks\
│   │   ├── services\
│   │   ├── store\
│   │   ├── styles\
│   │   ├── utils\
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
│
├── Admin-panel\
│   ├── public\
│   ├── src\
│   │   ├── components\
│   │   ├── layouts\
│   │   ├── pages\
│   │   ├── services\
│   │   ├── hooks\
│   │   ├── store\
│   │   ├── styles\
│   │   ├── utils\
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
│
├── Backend\
│   ├── src\
│   │   ├── config\
│   │   ├── controllers\
│   │   ├── models\
│   │   ├── routes\
│   │   ├── middleware\
│   │   ├── services\
│   │   ├── validators\
│   │   ├── utils\
│   │   ├── jobs\
│   │   ├── app.js
│   │   └── server.js
│   ├── scripts\
│   ├── tests\
│   ├── package.json
│   └── .env.example
│
├── docs\
├── CLAUDE.md
├── README.md
└── .gitignore
```

Inspect existing project folders and dependencies before making changes.

Do not overwrite existing working files unnecessarily.

Do not modify the original reference HTML files or screenshots.

---

## 4. TECHNOLOGY STACK

### Customer Website

- React.js
- Vite
- JavaScript
- JSX
- React Router
- Axios
- Zustand
- React Hook Form
- Zod
- Existing CSS
- GSAP
- ScrollTrigger
- Lenis

### Admin Panel

- React.js
- Vite
- React Router
- Axios
- Zustand
- React Hook Form
- Zod
- Lucide React or matching reference icons
- Custom CSS
- Secure and supported rich-text editor

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- MongoDB GridFSBucket
- Multer or safe streaming upload middleware
- Secure authentication
- Password hashing
- Role-based access control
- Helmet
- CORS
- Rate limiting
- Server-side validation
- Structured error handling

### Testing

- Playwright
- Visual regression testing
- API integration testing
- Unit testing
- Responsive layout testing
- Authentication and authorization testing

Use compatible and securely maintained dependency versions.

Check existing package.json files before installing packages.

---

## 5. STRICT UI PRESERVATION RULES

### Customer Website

The React customer website must look exactly like the existing HTML website.

Preserve all existing:

- Header
- Navigation
- Logo placement
- Mega menus
- Dropdown menus
- Mobile menus
- Hero sections
- Homepage sections
- Banners
- Product cards
- Category cards
- Images
- Videos
- Product galleries
- Typography
- Font sizes
- Colours
- Gradients
- Shadows
- Borders
- Border radius
- Margins
- Padding
- Buttons
- Icons
- Hover effects
- Pop-ups
- Drawers
- Footer
- Responsive breakpoints
- GSAP animations
- ScrollTrigger animations
- Lenis smooth scrolling
- Existing page transitions

Do not redesign, simplify or modernize any existing page.

Reuse the existing CSS and class names wherever possible.

Do not introduce a new styling framework that changes the original appearance.

Convert HTML into JSX while preserving the existing visual structure.

Convert vanilla JavaScript DOM manipulation into React state, hooks and event handlers.

Ensure animations are initialized and cleaned up correctly during React route changes.

Do not introduce unnecessary visual elements.

### Admin Panel

Recreate the admin panel exactly according to the supplied screenshots.

Preserve:

- Dark navy-blue sidebar
- Sidebar width
- Sidebar search
- Independently scrollable sidebar
- Expandable sidebar menus
- Sidebar collapse button
- Active menu backgrounds
- Green active menu text
- Menu icons
- White topbar
- Logo
- Admin profile dropdown
- Super Admin label
- Light grey background
- White cards
- Rounded corners
- Soft shadows
- Blue primary buttons
- Input fields
- Dropdowns
- Checkboxes
- Radio buttons
- Toggle switches
- Table headers
- Table row heights
- Search inputs
- Image upload controls
- Image placeholders
- Rich-text editor appearance
- Action icons
- Pagination
- Empty data illustrations
- Footer

Measure screenshot layouts without including browser chrome or Windows taskbars.

Do not hardcode the entire application to the reference screenshot resolution.

Support responsive layouts while maintaining desktop visual fidelity.

Use the supplied screenshots as the primary admin design reference.

Where a page has no screenshot, reuse the same admin design system and document the layout as proposed.

---

## 6. EXISTING HTML WEBSITE AUDIT

Inspect the complete uploaded HTML website.

The supplied ZIP contains these pages:

- index.html
- shop.html
- category.html
- product.html
- search.html
- cart.html
- contact.html

Existing styles and scripts include:

- assets/css/store.css
- assets/js/data.js
- assets/js/store.js
- assets/vendor/gsap.min.js
- assets/vendor/ScrollTrigger.min.js
- assets/vendor/lenis.min.js

Inspect every page, script, image reference, video reference, event handler and existing interaction.

Identify:

- Reusable UI components
- Shared page layouts
- Product data structures
- Product image relationships
- Category data
- Static product information
- Hardcoded prices
- Existing cart functionality
- Existing wishlist functionality
- Existing search functionality
- Product filtering
- Navigation functionality
- Animations
- Homepage content
- Existing enquiry functionality

Produce a complete page inventory and asset inventory.

Do not discard existing images or replace them with stock images.

Do not assume placeholder product names or prices are verified business data.

---

## 7. MONGODB GRIDFS ASSET MANAGEMENT

All dynamically managed business assets must be stored inside MongoDB using GridFS.

Store the following business media in GridFS:

- Product images
- Product thumbnails
- Category images
- Homepage banners
- Collection images
- Lifestyle images
- Promotional images
- Blog images
- Employee images
- Customer profile images where required
- SEO images
- Website header logo
- Website footer logo
- Website favicon
- Loading GIF
- App logo
- Videos
- Video thumbnails
- Other dynamically managed media

Do not use Cloudinary, Firebase Storage, AWS S3 or another external media storage service unless I explicitly approve a future architecture change.

Do not store large Base64 images inside product documents.

Use GridFS file IDs and asset references.

Application source code, CSS, JavaScript dependencies, fonts and build-time resources should remain in the application folders.

Create an Asset model containing:

- GridFS file ID
- Original filename
- MIME type
- File size
- Image width
- Image height
- Asset type
- Original relative path
- Alternative text
- Checksum
- Visibility
- Uploaded by
- Created date
- Updated date

Implement:

- Single image upload
- Multiple image upload
- Video upload
- GIF upload
- Image preview
- Video preview
- Upload progress
- File validation
- File size limits
- Duplicate detection
- Image replacement
- Asset usage tracking
- Safe asset deletion
- Browser caching
- ETag or versioned URLs
- Video streaming with HTTP range request support
- Responsive image variants
- Lazy loading

Suggested API structure:

- POST /api/admin/assets
- GET /api/assets/:id
- GET /api/admin/assets
- PATCH /api/admin/assets/:id
- DELETE /api/admin/assets/:id

Only authorized administrators may upload or modify assets.

Public APIs must serve only publicly accessible assets.

Employee profile images and private media require proper access controls.

Prevent deletion of assets referenced by active products, banners or other content.

---

## 8. EXISTING STATIC DATA MIGRATION

Create migration scripts inside Backend/scripts.

Read the existing data.js and HTML files.

Extract and migrate:

- Product names
- Product codes
- Categories
- Product descriptions
- Product prices where available
- Product image associations
- Product thumbnails
- Product attributes
- Category images
- Banner images
- Homepage content
- Logos
- Videos
- Promotional content

Upload existing business images and videos to MongoDB GridFS.

Replace original static asset references with database-backed asset IDs.

Maintain small and large product image variants.

Preserve image order and product associations.

Do not randomly assign images to products.

Create a migration mapping between the original asset paths and MongoDB asset IDs.

The migration script must be idempotent.

Repeated execution must not create duplicate products, categories or assets.

Produce a migration report containing:

- Total discovered assets
- Successfully imported assets
- Imported products
- Imported categories
- Duplicate assets
- Missing images
- Failed imports
- Unmapped files
- Unverified product information
- Unverified prices

If product information or prices are placeholders, mark the records as drafts or pending verification.

Use development preview data for visual comparison.

Do not allow unverified placeholder products or prices into live checkout.

---

## 9. CUSTOMER WEBSITE DEVELOPMENT

Convert all existing HTML pages into React pages.

Required migrated pages:

- Homepage
- Shop
- Category page
- Product details
- Search results
- Shopping cart
- Contact page

Also implement the required customer e-commerce flows:

- Customer login
- Customer registration
- Forgot password
- Reset password
- Customer account
- Saved addresses
- Wishlist
- Checkout
- Order confirmation
- My Orders
- Order details
- Order tracking
- Blog listing
- Blog details
- Terms & Conditions
- Privacy Policy
- Shipping and Return
- CSR Policy

For additional pages without original HTML references, use the existing website design system.

Do not claim these newly designed pages are exact replicas of unavailable references.

Preserve existing public URLs or implement compatibility redirects.

### CUSTOMER WEBSITE COMPONENTS

Create reusable components such as:

- Header
- Navbar
- MegaMenu
- MobileMenu
- Footer
- HeroBanner
- CategoryCard
- CategoryGrid
- ProductCard
- ProductGrid
- ProductGallery
- ProductDetails
- ProductFilters
- ProductSorting
- SearchBar
- WishlistButton
- CartDrawer
- CartItem
- AnnouncementBar
- VideoSection
- ContactForm
- ProductEnquiryForm
- LoadingState
- EmptyState
- ErrorState

Preserve the existing component appearance and layout.

### DYNAMIC PRODUCT CATALOGUE

All product information must come from the backend.

Implement:

- Category-based browsing
- Product search
- Product sorting
- Price range filtering
- Jewellery attribute filtering
- Product availability
- Product image galleries
- Image zoom
- Product specifications
- Dynamic price breakdown
- Product enquiries
- Related products where appropriate
- Wishlist
- Add to cart

Display only active and published products.

When an administrator adds a product, the product must appear in the correct category after publication.

When an administrator changes a product image, price, description or status, the public website must reflect the updated data after refetching.

No frontend code changes or redeployment should be required for routine content updates.

### HOMEPAGE CONTENT

Inspect every existing homepage section.

Make the applicable business content editable through the admin panel, including:

- Hero banners
- Category images
- Featured categories
- Collection images
- Featured products
- Latest products
- Promotional videos
- Video thumbnails
- Section headings
- Section descriptions
- CTA text
- CTA links
- Announcement
- Website logos
- Contact information
- Footer links

Preserve the exact section order, layout, dimensions and animations.

Do not add new homepage sections that are absent from the original website without approval.

---

## 10. ADMIN PANEL COMPLETE NAVIGATION STRUCTURE

Implement the sidebar in the following exact order.

Dashboard

ORDER MANAGEMENT

- Orders
  - All

PRODUCT MANAGEMENT

- Category Setup
  - Categories
- InHouse Products
  - Products
  - Bulk Product
  - Product Enquiry
- Blog Category
- Blog
- Wishlisted Products
- Coupon
- Enquiry

PROMOTION MANAGEMENT

- Banners
- Latest Product
- Announcement

USER MANAGEMENT

- Customers
  - Customer List
- Employees
  - Employee Role Setup
  - Employees

SYSTEM SETTINGS

- Business Setup
- 3rd party
- Pages & Media
  - Pages
  - Social Media Links
- System Setup

The 3rd party section uses horizontal page tabs.

The System Setup section uses horizontal page tabs.

The Pages section uses horizontal policy tabs.

Do not convert those page tabs into additional sidebar menus.

Implement sidebar search.

Implement active menu highlighting.

Automatically expand the correct parent menu when visiting a child route.

Preserve sidebar scrolling behavior.

Create reusable admin components:

- AdminLayout
- Sidebar
- SidebarMenu
- Topbar
- AdminProfileDropdown
- AdminFooter
- PageHeader
- StatsCard
- DataTable
- SearchBar
- DateRangeFilter
- StatusToggle
- ImageUploader
- RichTextEditor
- ExportButton
- ConfirmationDialog
- Pagination
- EmptyState
- FormCard
- TabNavigation
- ColorPicker

---

## 11. ADMIN DASHBOARD

Route:

/admin

Page heading:

Dashboard

Subheading:

Welcome message.

Recreate the Business Analytics card.

First row:

- Total Sale
- Total Products
- Total Customers

Second row:

- Pending
- Confirmed
- Processing
- Delivered

Use the exact card arrangement and styling.

Retrieve all counts dynamically from MongoDB.

Do not hardcode screenshot values.

Confirm whether Total Sale represents total order count or sales revenue before finalizing the metric.

Dashboard metrics must update when products, customers and orders change.

---

## 12. ORDER MANAGEMENT

Route:

/admin/orders/list/all

Page heading:

All Orders

Display dynamic order count.

### DATE RANGE FILTER

- Start Date
- End Date
- Show Data
- Reset

### ORDER SUMMARY CARDS

- Pending
- Confirmed
- Processing
- Delivered

### TABLE TOOLBAR

- Search by Order ID
- Search button
- Export dropdown

### ORDER TABLE

Columns:

- SL
- Order ID
- Order Date
- Customer Info
- Address
- Total Amount
- Order Status
- Action

Display payment status below the total amount as shown in the reference.

Actions:

- View order
- Download invoice

Implement:

- View order details
- Order search
- Date filtering
- Pagination
- Order export
- Payment status tracking
- Order status updates
- Invoice generation
- Shipment tracking
- Tracking number
- Customer order history
- Order status history

Maintain consistent order statuses between the admin panel and customer website.

Store purchased product information, price, quantity, tax and discount as historical order snapshots.

Do not modify historical order amounts when current product prices change.

The backend must calculate trusted order totals.

Do not trust order prices supplied by the frontend.

---

## 13. CATEGORY SETUP

Route:

/admin/category/view

Page heading:

Category Setup

### CATEGORY FORM

- English(EN) tab
- Category Name (EN)
- Category Logo
- Required image ratio 1:1
- Choose File
- Browse
- Square image preview
- Reset
- Submit

### CATEGORY LIST

- Category List
- Dynamic category count
- Search input
- Search button
- Reset button

Table columns:

- SL
- Category Image
- Name
- Home Category Status
- Action

Actions:

- Edit
- Delete

Implement:

- Add category
- Edit category
- Archive or delete category
- Category search
- Category image upload
- Category image replacement
- Homepage visibility toggle
- Unique category slug
- Display order
- Category-product relationships

The Home Category Status toggle must control whether the category appears on the homepage.

Do not automatically delete all products when deleting a category.

Handle existing relationships safely.

Store category images in MongoDB GridFS.

---

## 14. IN-HOUSE PRODUCT MANAGEMENT

Route:

/admin/product/list/in_house

Page heading:

In-House Product List

Display dynamic product count.

Toolbar:

- Search Product Name
- Search button
- Reset button
- Export dropdown
- Add New Product button

Table columns:

- SL
- Product Name with image
- Gold Karat
- Gold Weight
- Gold Price
- Diamond Weight
- Diamond Price
- Active Status
- Action controls

Implement:

- Add product
- Edit product
- View product
- Archive product
- Product search
- Pagination
- Export products
- Unique SKU generation
- Barcode functionality where required
- Product activation
- Product deactivation

Preserve the reference table design.

The Active Status toggle must control public product availability.

Do not make inactive products available for checkout.

---

## 15. ADD NEW PRODUCT — EXACT SCREENSHOT REPLICA

Route:

/admin/product/add-new

Page heading:

Add New Product

Create the complete product form using the exact section arrangement shown in the screenshots.

### SECTION 1 — BASIC INFORMATION

- English(EN) tab
- Name (EN)
- Description (EN)
- Rich-text editor

### SECTION 2 — GENERAL INFO

- Product Code SKU
- Generate Code
- Category dropdown
- Brand dropdown

### SECTION 3 — GOLD DETAIL

- Gold Karat
- Gram
- Gram Price
- Total Gram Weight

### SECTION 4 — DIAMOND DETAIL

- Diamond Carat
- 1 Diamond Cent Price
- Total Diamond Weight
- Total Diamond Price

### SECTION 5 — ADDITIONAL JEWELLERY DETAILS

- Metal Purity
- VA Charges
- HUID Hallmark Charges
- Certification Charges
- Net Weight
- Diamond Pcs
- Diamond Weight
- Clarity
- Color

### SECTION 6 — DISCOUNT, TAX & SHIPPING

- Tax Percent (%)
- Discount
- Discount Type
- Minimum Order Quantity
- Shipping Cost
- Shipping Cost Multiply With Quantity toggle

Discount types:

- Flat
- Percentage

### SECTION 7 — SEO SECTION

- Meta Title
- Meta Description
- Meta Image upload
- Meta Image preview

### SECTION 8 — PRODUCT MEDIA

- YouTube Video Link — optional
- Upload Product Images
- Product image ratio 1:1
- Upload Thumbnail
- Thumbnail ratio 1:1

Support:

- Multiple product images
- Image previews
- Image reordering
- Image removal
- Image replacement
- Thumbnail selection

### SECTION 9 — SAVE ACTIONS

- Reset
- Submit or Save

Store every relevant field in MongoDB.

Store images in GridFS.

Validate all required fields.

Use existing active categories in the category dropdown.

Create safe defaults only where verified.

Add inventory and publication management where required without unnecessarily changing the supplied form layout.

The product edit page must reuse the same form structure with existing values loaded from MongoDB.

---

## 16. JEWELLERY PRICING ENGINE

Create a dedicated backend jewellery pricing service.

Support:

- Gold karat
- Gold weight
- Gold rate per gram
- Diamond carat
- Diamond weight
- Diamond rate
- Metal purity
- VA charges
- HUID hallmark charges
- Certification charges
- Additional approved charges
- Discount
- Tax
- Shipping

Proposed base calculations:

Gold Price = Gold Weight in Grams × Gold Rate Per Gram

Diamond Price = Diamond Weight in Carats × Diamond Rate Per Carat

Base Product Price = Gold Price + Diamond Price + Applicable Additional Charges

Apply discounts, taxes and shipping according to verified business rules.

Important:

The original fields contain ambiguous labels such as Total Gram Weight and 1 Diamond Cent Price.

One diamond carat equals 100 diamond cents.

Do not confuse per-carat rates with per-cent rates.

Inspect existing data and obtain confirmation of:

- Weight units
- Gold pricing formula
- Diamond pricing formula
- Diamond rate units
- VA charge calculation
- Metal purity calculation
- Hallmark charges
- Certification charges
- Tax calculation order
- Discount calculation order
- Rounding rules

Do not guess the final production jewellery pricing formula.

Support centralized gold rate management by karat.

Support configurable diamond rates where required.

Allow approved per-product pricing overrides.

Allow administrators to preview price changes.

Use decimal-safe monetary arithmetic.

Keep the backend as the authoritative pricing source.

Recalculate trusted prices at checkout.

Preserve historical order prices.

---

## 17. BULK PRODUCT MANAGEMENT

Route:

/admin/bulk/list

Page heading:

Bulk Product

Toolbar:

- Bulk Product
- Dynamic count
- Add Bulk Product

Table columns:

- SL
- Product Name
- Product Type
- Purchase Price
- Selling Price
- Active Status
- Action

Match the reference empty data illustration when no records exist.

Implement a separate bulk product management module.

Do not assume Bulk Product means CSV import.

Inspect and document its intended business functionality before finalizing its data model.

Provide separate validated catalogue CSV import and export utilities where appropriate.

Do not publish unverified imported prices.

---

## 18. PRODUCT ENQUIRY

Route:

/admin/product/product-enquiry

Page heading:

Enquiry

Display dynamic enquiry count.

Table columns:

- SL
- Product
- Customer
- Message

Connect the customer website product enquiry form to the backend.

Store submitted enquiries in MongoDB.

Preserve product associations.

Implement authorized viewing and enquiry resolution.

Display the reference empty state when no enquiries exist.

Keep product enquiries separate from general contact enquiries.

---

## 19. BLOG CATEGORY

Route:

/admin/blog_category/list

Page heading:

Blog Category

Toolbar:

- Blog Category Table
- Dynamic count
- Add blog category

Form:

- Blog Category Form
- Blog Category input
- Reset
- Save

Table columns:

- SL
- Blog Category
- Published
- Action

Implement:

- Add category
- Edit category
- Delete or archive category
- Publish
- Unpublish

Persist blog categories in MongoDB.

Preserve the existing screenshot-based form and table layout.

---

## 20. BLOG MANAGEMENT

Route:

/admin/blog/list

Page heading:

Blog

Toolbar:

- Blog Table
- Dynamic count
- Add blog

Table columns:

- SL
- Image
- Title
- Action

Actions:

- Edit
- Delete
- View

Blog article form:

- Title
- Slug
- Description
- Brief Description
- Rich-text editor
- Image
- Required image ratio 4:1
- Choose File
- Browse
- Image preview

Support blog category relationships, SEO metadata, draft status and publication status.

Store blog content in MongoDB.

Store blog images in GridFS.

Published articles must appear dynamically on the customer website.

Sanitize rich-text HTML.

Do not use the insecure legacy CKEditor version visible in the original screenshots.

Use a supported editor with similar toolbar styling and functionality.

---

## 21. WISHLISTED PRODUCTS

Route:

/admin/stock/product-in-wishlist

Page heading:

Product In Wishlist

Toolbar:

- Search Product
- Search
- Seller dropdown
- All option
- Sort dropdown
- Filter
- Export

Table columns:

- SL
- Product Name
- Date
- Total In Wishlist

Implement:

- Search by name or SKU
- Sort wishlist count low to high
- Sort wishlist count high to low
- Pagination
- Export
- Dynamic wishlist counts
- Seller filtering where applicable

Include products with zero wishlist entries.

Do not add product images or customer contact details to this table because they are not visible in the reference.

Do not build an unnecessary multi-vendor marketplace.

Confirm the meaning of the Date field before finalizing it.

---

## 22. COUPON MANAGEMENT

Create a coupon management module using the existing admin design system.

The internal coupon screenshots are unavailable, so treat this layout as proposed.

Support:

- Coupon code
- Coupon title
- Discount type
- Flat discount
- Percentage discount
- Minimum order amount
- Maximum discount
- Start date
- Expiry date
- Usage limit
- Per-customer usage limit
- Applicable products
- Applicable categories
- Active status

Implement:

- Add coupon
- Edit coupon
- Delete or deactivate coupon
- Coupon search
- Coupon validation
- Usage tracking

Coupons must affect customer cart and checkout totals.

Validate all coupon rules on the backend.

Do not trust customer-supplied discount amounts.

---

## 23. GENERAL ENQUIRY

Route:

/admin/enquiry

Page heading:

Enquiry

Table columns:

- SL
- Name
- Phone
- Email
- Message

Connect the existing customer website contact form to this module.

Store enquiries in MongoDB.

Support authorized message viewing.

Implement spam protection, validation and rate limiting.

Use CAPTCHA when configured.

Render messages safely as text.

Do not execute submitted HTML or scripts.

Do not automatically open external links contained in messages.

Do not copy real customer information from the screenshots into development records.

---

## 24. BANNER MANAGEMENT

Route:

/admin/banner/list

Page heading:

Banner

### BANNER TABLE

Toolbar:

- Banner Table
- Dynamic count
- Search by Banner Type
- Search
- Add banner

Columns:

- SL
- Image
- Published
- Action

Actions:

- Edit
- Delete

Use blue and grey publication toggles.

### BANNER FORM

Display the form above the existing table.

Use the exact two-column layout shown in the reference.

Left column:

- Banner image preview
- Image upload
- Image ratio 4:1
- Button 2
- Button Name
- Button Link

Right column:

- Small Title
- Big Title
- Button 1
- Button Name
- Button Link

Bottom-right save controls using the original admin styling.

Implement:

- Add banner
- Edit banner
- Delete banner
- Publish banner
- Unpublish banner
- Banner search
- Display order
- Banner type
- Button link validation

Store images in GridFS.

Published banners must be fetched dynamically by the React website.

Preserve existing homepage banner dimensions and animations.

Map banners to appropriate original homepage sections.

Do not distort existing layouts to force every public banner into a new aspect ratio.

---

## 25. LATEST PRODUCT

Route:

/admin/deal/day

Sidebar label:

Latest Product

Page heading:

Deal Of The Day

Preserve this naming difference.

### FORM

- English(EN) tab
- Products
- Select Product dropdown
- Reset
- Submit

### TABLE

Heading:

Deal of the day

Display dynamic count.

Columns:

- SL
- Product Info
- Status
- Action

Implement:

- Select existing product
- Add product to latest product section
- Activate
- Deactivate
- Remove selected product
- Prevent duplicates

Use existing product IDs instead of creating duplicate product documents.

Selected active products must appear in the appropriate customer homepage section.

Do not apply an automatic discount merely because the page is called Deal Of The Day.

---

## 26. ANNOUNCEMENT SETUP

Route:

/admin/business-settings/announcement

Page heading:

Announcement Setup

Card heading:

Announcement setup

Fields:

- Active
- Inactive
- Background Color
- Text Color
- Text
- Publish

Display both colour pickers side by side.

Display hexadecimal colour values below each picker.

Preserve the reference form spacing and button placement.

Implement:

- Activate announcement
- Deactivate announcement
- Change announcement text
- Change background colour
- Change text colour
- Publish announcement

Persist settings in MongoDB.

Update the customer website announcement bar dynamically.

Validate colour values.

Warn about poor contrast.

Do not interpret promotional announcement text as an actual checkout or shipping rule.

---

## 27. CUSTOMER MANAGEMENT

Sidebar:

Customers
- Customer List

Route:

/admin/customer/list

Page heading:

Customer List

Display dynamic customer count.

Toolbar:

- Search by Name or Email
- Search
- Export

Visible table columns:

- SL
- Customer Name
- Contact Info
- Address
- City

Customer Name includes a profile image or default avatar.

Contact Info includes email and phone.

Implement:

- Customer list
- Customer search
- Pagination
- Customer profile
- Customer addresses
- Customer order history
- Account status management
- Authorized export

Use horizontal scrolling for wide tables.

Do not invent unseen columns as confirmed reference content.

Never return customer passwords or password hashes.

Restrict personal customer information to authorized employees.

Do not copy customer records visible in screenshots into development data.

---

## 28. EMPLOYEE ROLE SETUP

Sidebar:

Employees
- Employee Role Setup
- Employees

Route:

/admin/custom-role/create

Page heading:

Employee Role Setup

### ROLE FORM

- Role Name
- Module Permission
- Select All checkbox

Display permissions in a four-column grid.

First row:

- Dashboard
- Order Management
- Product Management
- Promotion Management

Second row:

- Help & Support Section
- Reports & Analytics
- User Management
- System Settings

Submit button aligned to the bottom right.

### EMPLOYEE ROLES TABLE

Toolbar:

- Employee Roles
- Dynamic count
- Search role
- Search
- Export

Table columns:

- SL
- Role Name
- Modules
- Created At
- Status
- Action

Implement:

- Create role
- Edit role
- Activate role
- Deactivate role
- Search role
- Export roles
- Delete roles where safe

Select All must control every visible permission checkbox.

Use real backend role-based access control.

Hide unauthorized sidebar menus.

Protect direct URLs and API endpoints.

Use deny-by-default authorization.

Employees must not grant themselves additional privileges.

Super Admin management and integration credential management must require privileged authorization.

Do not allow deletion of assigned roles without handling employee assignments.

---

## 29. EMPLOYEE LIST

Route:

/admin/employee/list

Page heading:

Employee List

Toolbar:

- Employee table
- Dynamic count
- Search by name or email
- Search
- Add New

Table columns:

- SL
- Name
- Email
- Phone
- Role
- Status
- Action

Use the reference active status switches and edit icons.

Implement:

- Employee list
- Employee search
- Add employee
- Edit employee
- Assign role
- Activate employee
- Deactivate employee

Deactivated employees must lose access to protected pages and backend APIs.

Revoke existing sessions when employee access is disabled.

---

## 30. ADD NEW EMPLOYEE

Route:

/admin/employee/add-new

Page heading:

Add New Employee

### FIRST GENERAL INFORMATION CARD

Two-column layout.

Left column:

- Full Name
- Phone
- Role dropdown

Right column:

- Employee Image
- Image ratio 1:1
- Choose File
- Browse
- Image preview

### SECOND GENERAL INFORMATION CARD

Three-column layout:

- Email
- Password
- Confirm Password

Bottom-right buttons:

- Reset
- Submit

Implement:

- Field validation
- Email uniqueness
- Phone validation
- Password strength validation
- Password confirmation validation
- Active role validation
- Secure employee creation
- Image upload through GridFS

Store passwords securely as hashes.

Do not store Confirm Password.

Use a unified staff authentication model for Super Admin and employees.

Never expose employee password hashes.

Use secure first-login password setup or reset functionality.

---

## 31. BUSINESS SETUP

Route:

/admin/business-settings/web-config

Page heading:

Business Setup

Horizontal tab:

General

### MAINTENANCE MODE

Create the blue outlined maintenance control shown in the screenshot.

Include:

- Maintenance mode label
- Toggle switch
- Explanatory note

When enabled:

- Customer website displays a maintenance page.
- Admin panel remains accessible.
- Existing payment webhooks continue safely.
- Existing data remains unchanged.

Do not create an unnecessary seller application.

### COMPANY INFORMATION

Use a three-column form.

Row 1:

- Company Name
- Phone
- Email

Row 2:

- Company Address
- Latitude
- Longitude

Row 3:

- Time Zone
- Country

Make relevant company details dynamically available to the customer website.

### BUSINESS INFORMATION

Row 1:

- Currency Position — ₹ Left or Right ₹
- Forgot Password Verification By
- OTP Verification — On or Off

Row 2:

- Email Verification — On or Off
- Order Verification — On or Off
- Company Copyright Text

Row 3:

- Pagination Settings
- Digit After Decimal Point

Implement actual functionality for these settings.

Do not allow optional verification toggles to bypass essential authentication security.

Confirm the exact intended order verification workflow.

### WEBSITE BRANDING

Use a three-column card grid.

First row:

1. Website Color
2. Website Header Logo
3. Website Footer Logo

Second row:

4. Website Favicon
5. Loading Gif
6. App Logo

Website Color:

- Primary Color
- Secondary Color
- Hexadecimal values

Website Header Logo:

- Image preview
- Image upload
- Recommended dimensions 250 × 60 px

Website Footer Logo:

- Image preview
- Image upload
- Recommended dimensions 250 × 60 px

Website Favicon:

- Image upload
- Image ratio 1:1

Loading Gif:

- Image or GIF upload
- Image ratio 1:1

App Logo:

- Image upload
- Recommended dimensions 100 × 60 px

Place Submit at the bottom right.

Store every uploaded branding asset in GridFS.

Preserve the original HTML website colours and branding as defaults.

Apply custom branding only after the administrator explicitly changes and saves the settings.

Keep colour picker values synchronized with displayed hexadecimal values.

Do not assume an external mobile application will update unless it is connected to the new backend.

---

## 32. THIRD-PARTY INTEGRATIONS

Sidebar label:

3rd party

Page heading:

3rd Party

Create the following horizontal tabs in the exact order:

1. SMS Config
2. Mail Config
3. Payment Methods
4. Recaptcha
5. Google Map APIs
6. Push Notification Setup
7. Social Media Login

Use blue active tab text and blue underline.

### SMS CONFIG

Route:

/admin/business-settings/sms-module

Create five provider cards.

Desktop arrangement:

Row 1:

- Releans sms
- Twilio sms

Row 2:

- Nexmo sms
- 2factor sms

Row 3:

- Msg91 sms on the left

RELEANS SMS:

- Active
- Inactive
- Api Key
- From
- Otp Template
- Save

TWILIO SMS:

- Active
- Inactive
- Sid
- Messaging Service Sid
- Token
- From
- Otp Template
- Save

NEXMO SMS:

- Active
- Inactive
- Api Key
- Api Secret
- From
- Otp Template
- Save

2FACTOR SMS:

- Active
- Inactive
- Api Key
- Save

MSG91 SMS:

- Active
- Inactive
- Template Id
- Authkey
- Save

Preserve provider card layouts and OTP template instructions.

Create a provider-based backend SMS service.

Implement:

- Provider configuration
- Provider activation
- Provider deactivation
- Secure OTP generation
- OTP expiry
- OTP verification
- OTP resend limits
- Verification attempt limits
- Rate limiting
- Delivery error handling

Keep providers inactive until valid credentials are configured.

Default to one active SMS provider unless an approved fallback policy exists.

Verify current provider documentation before implementing live integrations.

Do not expose secrets or OTPs in logs.

### MAIL CONFIG

Proposed fields:

- Mailer
- SMTP Host
- SMTP Port
- Username
- Password
- Encryption
- Sender Name
- Sender Email
- Active status
- Save
- Test Email

Support:

- Registration emails
- Email verification
- Password reset
- Order confirmation
- Payment confirmation
- Order status emails

### PAYMENT METHODS

Support approved payment providers.

Prepare Razorpay and Cash on Delivery only as proposed methods pending business approval.

Include:

- Provider configuration
- Active status
- Test mode
- Live mode
- Webhook configuration

Verify payment signatures on the backend.

Use payment idempotency.

Do not mark orders as paid based only on client-side success callbacks.

Do not simulate successful live payments.

### RECAPTCHA

Proposed configuration:

- Active
- Inactive
- Site Key
- Secret Key
- Save

Verify CAPTCHA tokens on the backend.

### GOOGLE MAP APIs

Support:

- Appropriately restricted API keys
- Store location
- Address assistance
- Delivery address support where required

Do not activate billable services without approval.

### PUSH NOTIFICATION SETUP

Prepare Firebase Cloud Messaging integration if approved.

Support:

- Notification configuration
- Browser notification permissions
- Device token management
- Order notifications
- Consent-based promotional notifications

### SOCIAL MEDIA LOGIN

Prepare configurable authentication providers.

Proposed providers:

- Google
- Apple
- Facebook

Enable only approved and correctly configured providers.

Validate provider authentication tokens on the backend.

The internal layouts of tabs other than SMS Config are not supplied. Use the established admin design system and document them as proposed layouts.

---

## 33. PAGES & MEDIA

Confirmed sidebar structure:

Pages & Media
- Pages
- Social Media Links

Do not add a separate visible Media Library menu without approval.

Implement shared asset management internally for all image and video upload features.

### PAGES

Page heading:

Pages

Create four horizontal tabs:

1. Terms & Conditions
2. Privacy Policy
3. Shipping and Return
4. CSR Policy

Routes:

- /admin/business-settings/terms-condition
- /admin/business-settings/privacy-policy
- /admin/business-settings/shipping-and-return
- /admin/business-settings/csr-policy

Each tab contains a full-width white card with a rich-text editor.

Preserve the original toolbar layout as closely as possible.

Support:

- Undo
- Redo
- Styles
- Paragraph formats
- Headings
- Bold
- Italic
- Strikethrough
- Numbered lists
- Bullet lists
- Indentation
- Blockquotes
- Links
- Images
- Tables
- Fullscreen editing
- Save or Update

Use a supported and securely maintained editor.

Do not reproduce the insecure CKEditor warning visible in the original screenshots.

Store policy content in MongoDB.

Support policy version history.

Sanitize HTML content.

Published policies must appear dynamically on the customer website.

IMPORTANT:

The original screenshots contain policy text referring to an unrelated business and placeholder CSR content.

Do not publish these as actual Blumaq Diamonds policies.

Require approved jewellery-specific policy content before production publication.

### SOCIAL MEDIA LINKS

Route:

/admin/business-settings/social-media

Page heading:

Social Media

Form heading:

Social media form

Fields:

- Name dropdown
- Social Media Link
- Save

Confirmed platforms:

- YouTube
- Facebook
- Instagram

Table heading:

Social media table

Columns:

- SL
- Name
- Link
- Status
- Action

Implement:

- Add social media link
- Edit link
- Activate link
- Deactivate link
- URL validation
- Duplicate prevention

Preserve horizontal scrolling for long URLs.

Display only active social media links on the customer website.

Keep Social Media Links separate from Social Media Login.

---

## 34. SYSTEM SETUP

Page heading:

System Setup

Create six horizontal tabs:

1. Environment Setup
2. Generate Site Map
3. Analytic Script
4. Currency Setup
5. Languages
6. Clean Database

### ENVIRONMENT SETUP

Route:

/admin/business-settings/web-config/environment-setup

Card heading:

Environment Information

First row:

- APP NAME

Second row:

- APP DEBUG
- APP MODE
- APP URL

Third row:

- DB CONNECTION
- DB HOST
- DB PORT

Fourth row:

- DB DATABASE
- DB USERNAME
- DB PASSWORD

Fifth row:

- BUYER USERNAME
- PURCHASE CODE

Bottom-right Submit button.

Preserve the original form layout.

Adapt the legacy MySQL configuration to the new MongoDB architecture.

Database configuration fields must be read-only or safely redacted.

Never expose production database passwords or complete connection strings.

Keep secrets in protected backend environment variables or a secure secret manager.

Do not implement arbitrary production environment-file editing through the browser.

Disable production debug exposure.

Legacy Buyer Username and Purchase Code fields should remain disabled or marked not applicable unless a legitimate licensing requirement exists.

### GENERATE SITE MAP

Implement:

- Website URL
- Sitemap status
- Last generated date
- Generate Sitemap
- View Sitemap
- Download Sitemap

Generate sitemap.xml from:

- Published products
- Active categories
- Published blogs
- Approved public pages
- Public website routes

Exclude admin pages, private accounts, carts, checkout and unpublished content.

### ANALYTIC SCRIPT

Support approved integrations such as:

- Google Analytics
- Google Tag Manager
- Meta Pixel

Provide validated integration identifiers and activation controls.

Do not permit arbitrary administrator-supplied JavaScript execution.

Support consent-aware analytics.

### CURRENCY SETUP

Support:

- Currency name
- Currency code
- Currency symbol
- Exchange rate
- Default currency
- Active status

Default proposed currency: INR.

Do not invent exchange rates.

Preserve original order currencies and amounts.

### LANGUAGES

Support:

- Language name
- Language code
- Default language
- Active status
- Text direction

Default language: English.

Do not expose incomplete translations on the public website.

### CLEAN DATABASE

Create a safe maintenance module.

Allow approved cleanup of:

- Expired OTP records
- Expired sessions
- Temporary uploads
- Abandoned temporary records
- Unreferenced media

Require:

- Super Admin authorization
- Recent authentication
- Dry-run preview
- Affected record counts
- Explicit confirmation
- Verified backup or recovery plan
- Audit logs

Do not implement unrestricted production database deletion.

Do not delete active products, customers, orders, payments or business settings through routine cleanup.

The internal layouts of System Setup tabs other than Environment Setup are proposed because their screenshots are unavailable.

---

## 35. ADMIN PROFILE AND AUTHENTICATION

Implement:

- Admin login
- Employee login
- Admin profile
- Change password
- Forgot password
- Secure password reset
- Logout
- Session expiration
- Protected routes
- Role-based authorization

Preserve the reference topbar:

- Admin name
- Super Admin label where applicable
- Profile image
- Dropdown arrow

Use appropriate proposed styling for login and profile pages without supplied screenshots.

Do not hardcode production administrator credentials.

Create a secure first-admin setup script.

Do not expose admin registration publicly.

---

## 36. CUSTOMER AUTHENTICATION

Implement:

- Registration
- Login
- Logout
- Forgot password
- Reset password
- Email verification
- Phone verification where configured
- Customer profile
- Saved addresses
- Account deletion where required

Use secure authentication.

Validate and hash passwords.

Use secure HttpOnly cookies or an appropriately secured token architecture.

Implement CSRF protection where applicable.

Separate customer authorization from staff authorization.

Customers must never be able to access admin APIs.

---

## 37. WISHLIST AND SHOPPING CART

Implement working dynamic wishlist and cart systems.

Support:

- Add product to wishlist
- Remove product from wishlist
- Add product to cart
- Remove product from cart
- Update quantity
- Product availability validation
- Minimum quantity validation
- Price refresh
- Cart subtotal
- Discount
- Coupon
- Tax
- Shipping
- Total amount

Support guest wishlist and guest cart where appropriate.

Merge guest data into customer accounts after login without duplicates.

Store authenticated customer wishlist and cart data in MongoDB.

Do not trust prices stored in browser state.

Backend pricing must remain authoritative.

---

## 38. CHECKOUT AND PAYMENT

Implement a complete checkout flow.

Support:

- Customer information
- Shipping address
- Billing address where required
- Product summary
- Quantity
- Discount
- Coupon
- Tax
- Shipping charges
- Final total
- Available payment methods
- Place Order
- Order confirmation

Validate:

- Product status
- Inventory or availability
- Product prices
- Quantity
- Coupon eligibility
- Shipping rules
- Tax rules

Use MongoDB transactions where appropriate and supported.

Prevent duplicate order creation.

Use approved payment provider sandbox environments during development.

Verify real payments on the backend.

Orders created on the customer website must appear dynamically in the admin order list.

Customers must see their own order history and updated order status.

---

## 39. DATABASE ARCHITECTURE

Design appropriate MongoDB collections and Mongoose schemas.

Suggested collections:

- staff
- roles
- users
- products
- categories
- brands
- assets
- orders
- carts
- wishlists
- coupons
- banners
- deal_of_day
- homepage_sections
- announcements
- blogs
- blog_categories
- product_enquiries
- enquiries
- bulk_products
- metal_rates
- diamond_rates
- business_settings
- integration_configs
- system_settings
- pages
- social_media_links
- currencies
- languages
- payments
- sessions
- audit_logs

Use MongoDB GridFS collections for binary assets.

Avoid unnecessary duplicate collections.

Use appropriate references between related entities.

Create indexes for:

- Unique product SKU
- Unique product slug
- Category slug
- Product category
- Product status
- Product search
- Unique customer email
- Unique staff email
- Order ID
- Order date
- Coupon code
- Role name
- Page type
- Asset checksum where appropriate

Use timestamps.

Implement pagination.

Implement safe soft deletion or archiving for records that have historical relationships.

Do not permanently delete information required by historical orders.

---

## 40. BACKEND API ARCHITECTURE

Create modular REST APIs.

Separate public endpoints and protected admin endpoints.

### PUBLIC API MODULES

- Authentication
- Products
- Categories
- Product search
- Assets
- Homepage content
- Banners
- Announcements
- Latest products
- Blogs
- Policy pages
- Social media links
- Public business information
- Cart
- Wishlist
- Coupons
- Checkout
- Orders
- Payments
- Enquiries

### ADMIN API MODULES

- Admin authentication
- Dashboard analytics
- Orders
- Categories
- Products
- Bulk products
- Assets
- Blog categories
- Blogs
- Wishlist analytics
- Coupons
- Enquiries
- Product enquiries
- Banners
- Latest products
- Announcements
- Customers
- Employees
- Employee roles
- Business setup
- Third-party integrations
- Pages
- Social media links
- System setup
- Pricing
- Audit logs

Implement:

- Standardized responses
- Correct HTTP status codes
- Validation errors
- Pagination
- Searching
- Sorting
- Filtering
- Secure authorization
- Centralized error handling

Generate OpenAPI or equivalent API documentation.

Do not connect frontend applications directly to MongoDB.

---

## 41. ADMIN PANEL TO USER WEBSITE SYNCHRONIZATION

Every applicable admin control must have a real connection to customer website functionality.

Required synchronization:

- Add Product → Product appears after publication.
- Edit Product → Product information updates.
- Replace Product Image → Website image updates.
- Change Product Price → Website price updates.
- Deactivate Product → Product becomes unavailable publicly.
- Add Category → Category becomes available.
- Home Category Status → Controls homepage visibility.
- Publish Banner → Banner appears in the mapped website section.
- Latest Product → Controls featured product section.
- Publish Announcement → Announcement updates.
- Add Coupon → Eligible customers can use the coupon.
- Publish Blog → Blog appears on website.
- Update Order Status → Customer sees updated order status.
- Change Header Logo → Header logo updates.
- Change Footer Logo → Footer logo updates.
- Change Favicon → Browser favicon updates.
- Update Business Details → Website contact information updates.
- Update Policy Page → Published policy content updates.
- Update Social Media Link → Website social links update.
- Configure Mail → Approved transactional email functionality works.
- Configure SMS → Approved OTP functionality works.
- Configure Payment Method → Available payment methods update.
- Maintenance Mode → Public website enters maintenance mode.
- Employee Role Change → Employee permissions update.

Implement suitable data refetching and cache invalidation.

Do not require a frontend redeployment for content changes.

Do not make content controls falsely appear functional when they are disconnected from the backend.

---

## 42. SECURITY REQUIREMENTS

Implement production-grade security.

Required protections:

- Secure password hashing
- Authentication
- Role-based authorization
- Protected routes
- Protected APIs
- Input validation
- Output sanitization
- Rate limiting
- Secure CORS configuration
- CSRF protection where applicable
- XSS prevention
- NoSQL injection prevention
- File upload validation
- Safe filename handling
- Secure cookies
- Session expiration
- Payment verification
- Audit logging
- Restricted database access

Never expose:

- Database passwords
- MongoDB connection strings
- JWT or session secrets
- SMTP passwords
- SMS API keys
- Payment gateway secrets
- OAuth client secrets
- Employee password hashes
- Customer password hashes

Store credentials in backend environment variables or encrypted credential storage.

Maintain encryption keys outside MongoDB.

Do not include sensitive values in logs.

Mask sensitive configuration information in the admin panel.

Do not copy database credentials or personal data from screenshots into source code, documentation, fixtures or database seed files.

Use synthetic test data.

---

## 43. LEGACY MYSQL TO MONGODB MIGRATION

The supplied admin System Setup screenshots indicate that the existing website uses MySQL.

The new website must use MongoDB.

Prepare a separate legacy migration strategy.

Do not connect to the existing production MySQL database using credentials visible in screenshots.

An authorized SQL export or securely provided read-only database access is required for actual legacy data migration.

Prepare migration mappings for:

- Products
- Categories
- Product specifications
- Actual jewellery pricing
- Product image associations
- Customers
- Employees
- Employee roles
- Orders
- Order items
- Blogs
- Blog categories
- Coupons
- Banners
- Announcements
- Social links
- Business settings
- Approved policy pages

Preserve old IDs using a legacyId field where appropriate.

Maintain old-to-new ID mappings.

Validate record counts and relationships.

Do not import legacy passwords unless their security and compatibility have been verified.

Otherwise use a secure account migration or password reset procedure.

The static HTML website is not a complete backup of the existing business database.

Do not invent missing records.

Do not migrate production data until an authorized migration plan is approved.

---

## 44. DEVELOPMENT ENVIRONMENT

Use the following proposed local development ports:

- User-site: 5173
- Admin-panel: 5174
- Backend: 5000

Make these configurable.

Backend environment variables should include:

- PORT
- NODE_ENV
- MONGODB_URI
- Database configuration
- Authentication secrets
- Allowed frontend origins
- Credential encryption configuration
- Payment configuration placeholders
- Email configuration placeholders

Frontend environment variables:

- VITE_API_BASE_URL

Create .env.example files without actual secrets.

Configure .gitignore correctly.

Support Windows CMD and PowerShell commands.

Use npm.cmd where necessary.

Provide clear startup instructions for all three applications.

---

## 45. DOCUMENTATION AND CONTEXT MANAGEMENT

Before starting implementation, create:

- CLAUDE.md
- docs/MASTER_SPECIFICATION.md
- docs/DEVELOPMENT_PLAN.md
- docs/UI_REFERENCE.md
- docs/ADMIN_SCREENSHOT_MAP.md
- docs/DATABASE_SCHEMA.md
- docs/API_DOCUMENTATION.md
- docs/PERMISSION_MATRIX.md
- docs/MIGRATION_PLAN.md
- docs/SECURITY_REQUIREMENTS.md
- docs/TEST_PLAN.md
- docs/PROGRESS.md

CLAUDE.md must contain the permanent project instructions.

It must instruct future Claude sessions to read the project documentation before changing code.

MASTER_SPECIFICATION.md must contain the consolidated requirements.

ADMIN_SCREENSHOT_MAP.md must map every supplied screenshot to its corresponding page, route, forms and table structures.

PROGRESS.md must contain:

- Current phase
- Completed phases
- Pending phases
- Completed modules
- Pending modules
- Created files
- Modified files
- Database schema changes
- API changes
- Test results
- Known bugs
- Pending business decisions
- Next implementation task

Maintain documentation throughout development.

Do not rely only on conversation memory.

If implementation decisions change, update the relevant documentation.

---

## 46. MULTI-SESSION DEVELOPMENT PLAN

Do not attempt to build the entire application in a single Claude session.

Complete development through the following phases.

### PHASE 1 — PROJECT AUDIT

- Inspect all HTML files.
- Inspect all JavaScript and CSS.
- Inspect asset directories.
- Inspect all admin screenshots.
- Inventory all pages.
- Inventory all interactions.
- Map static content to dynamic data.
- Identify missing business information.
- Create documentation.
- Establish visual comparison baselines.

### PHASE 2 — PROJECT FOUNDATION

- Inspect existing application folders.
- Configure React User-site.
- Configure React Admin-panel.
- Configure Node.js Backend.
- Establish environment variables.
- Establish shared API architecture.

### PHASE 3 — MONGODB FOUNDATION

- Configure MongoDB connection.
- Create initial schemas.
- Establish indexes.
- Establish database validation.
- Verify database connectivity.

### PHASE 4 — GRIDFS ASSET SYSTEM

- Configure GridFS.
- Implement upload APIs.
- Implement asset retrieval.
- Implement image streaming.
- Implement video streaming.
- Implement asset validation and security.

### PHASE 5 — STATIC DATA AND ASSET MIGRATION

- Import existing media.
- Import category data.
- Import product catalogue.
- Preserve original asset relationships.
- Mark unverified catalogue information.
- Generate migration report.

### PHASE 6 — PRODUCT AND CATEGORY APIs

- Product schema.
- Category schema.
- Product retrieval.
- Category retrieval.
- Search.
- Filtering.
- Sorting.
- Pagination.

### PHASE 7 — CUSTOMER UI CONVERSION

- Convert shared layouts.
- Convert header.
- Convert navigation.
- Convert footer.
- Convert homepage.
- Convert shop.
- Convert category pages.
- Convert product page.
- Convert cart.
- Convert search.
- Convert contact.
- Preserve all animations.

### PHASE 8 — DYNAMIC CUSTOMER WEBSITE

- Connect product APIs.
- Connect category APIs.
- Connect GridFS images.
- Connect homepage content.
- Remove static production data dependencies.
- Verify exact UI preservation.

### PHASE 9 — ADMIN PANEL FOUNDATION

- Create exact admin sidebar.
- Create topbar.
- Create footer.
- Create shared layouts.
- Create admin authentication.
- Create protected routes.
- Establish backend authorization.

### PHASE 10 — DASHBOARD AND CATEGORY MANAGEMENT

- Dashboard analytics.
- Category form.
- Category list.
- Category images.
- Category status controls.
- Homepage synchronization.

### PHASE 11 — PRODUCT MANAGEMENT

- In-House Product List.
- Add New Product.
- Edit Product.
- Product images.
- SKU.
- Product status.
- Bulk Product.

### PHASE 12 — JEWELLERY PRICING ENGINE

- Confirm pricing rules.
- Gold rate management.
- Diamond rate management.
- VA charges.
- Hallmark charges.
- Certification charges.
- Tax.
- Discounts.
- Price calculation testing.

### PHASE 13 — PROMOTION MANAGEMENT

- Banners.
- Latest Product.
- Announcement.
- Dynamic homepage content.

### PHASE 14 — CONTENT MANAGEMENT

- Blog Category.
- Blog.
- Policy Pages.
- Social Media Links.
- Secure rich-text editor.

### PHASE 15 — CUSTOMER MANAGEMENT

- Customer registration.
- Customer login.
- Customer account.
- Saved addresses.
- Admin Customer List.

### PHASE 16 — SHOPPING FUNCTIONALITY

- Wishlist.
- Cart.
- Coupons.
- Wishlist analytics.
- Customer product search and filtering verification.

### PHASE 17 — CHECKOUT AND ORDERS

- Checkout.
- Backend order creation.
- Approved payment integration.
- Admin order list.
- Order status.
- Invoice.
- Customer order tracking.

### PHASE 18 — ENQUIRIES AND EMPLOYEES

- General Enquiry.
- Product Enquiry.
- Employee Role Setup.
- Employee List.
- Add New Employee.
- Role enforcement.

### PHASE 19 — BUSINESS SETUP

- Company information.
- Business information.
- Verification settings.
- Website branding.
- Maintenance mode.
- Dynamic website configuration.

### PHASE 20 — THIRD-PARTY INTEGRATIONS

- SMS Config.
- Mail Config.
- Payment Methods.
- Recaptcha.
- Google Map APIs.
- Push Notification Setup.
- Social Media Login.

### PHASE 21 — SYSTEM SETUP

- Environment Setup.
- Generate Site Map.
- Analytic Script.
- Currency Setup.
- Languages.
- Clean Database.

### PHASE 22 — LEGACY DATABASE MIGRATION

- Review authorized export.
- Map legacy data.
- Run staging migration.
- Validate record relationships.
- Verify actual business data.
- Prepare account migration.

### PHASE 23 — COMPLETE QUALITY ASSURANCE

- Customer UI visual comparison.
- Admin UI visual comparison.
- Functional testing.
- API testing.
- Pricing testing.
- Payment testing.
- Role authorization testing.
- Asset testing.
- Responsive testing.
- Security review.
- Production build verification.

### PHASE 24 — DEPLOYMENT

- Staging deployment.
- MongoDB configuration.
- Backend deployment.
- Frontend deployment.
- Production environment configuration.
- Domain configuration.
- SSL configuration.
- Backup strategy.
- Migration verification.
- Rollback strategy.
- Approved production launch.

Do not begin production deployment without approval.

---

## 47. END-OF-PHASE REQUIREMENTS

At the end of every phase:

1. List completed functionality.
2. List created files.
3. List modified files.
4. Report installed packages.
5. Report executed commands.
6. Report actual test results.
7. Report remaining errors.
8. Report unresolved business decisions.
9. Update PROGRESS.md.
10. Update relevant architecture documentation.
11. Provide clear instructions for testing the completed phase.
12. Stop before beginning the next phase.

Do not falsely claim that a feature has been tested.

Do not mark a page complete merely because its UI exists.

A functional page must have:

- Correct UI
- Working actions
- Backend integration
- Database persistence
- Validation
- Error handling
- Appropriate authorization
- Relevant tests

Do not start another phase until I approve the current phase.

---

## 48. VISUAL REGRESSION AND ACCEPTANCE TESTING

Capture screenshots of the original HTML website.

Capture screenshots of the React implementation.

Compare at matching viewport sizes.

Verify:

- Header alignment
- Navigation layout
- Hero dimensions
- Fonts
- Colours
- Spacing
- Product card dimensions
- Image positioning
- Responsive behavior
- Footer appearance
- Animation behavior

Capture corresponding admin page screenshots.

Compare them against the supplied admin references.

Mask dynamic counts and personal data during visual comparisons.

The application must maintain the original visual appearance while supporting dynamic database-driven content.

Functional acceptance tests must verify:

- Product creation.
- Product editing.
- Product image upload.
- Product image replacement.
- Product publication.
- Product deactivation.
- Category creation.
- Category visibility.
- Banner publication.
- Latest Product selection.
- Announcement publication.
- Blog publication.
- Customer registration.
- Customer login.
- Wishlist.
- Cart.
- Coupon validation.
- Checkout.
- Order creation.
- Order management.
- Customer order tracking.
- Employee creation.
- Role permissions.
- Website branding.
- Policy page updates.
- Social media link updates.
- Secure media retrieval.
- Unauthorized API rejection.
- Maintenance mode.

Ensure:

- No broken asset references.
- No unnecessary duplicate components.
- No hardcoded production catalogue.
- No exposed secrets.
- No unexpected browser console errors.
- No missing page routes.
- No broken browser refresh behavior.
- Successful production builds.
- Appropriate loading, empty and error states.

Document any remaining limitations.

---

## 49. HOSTING ARCHITECTURE

Prepare the project for independent deployment.

Proposed hosting:

- User-site: Vercel
- Admin-panel: Vercel
- Backend: Railway or Render
- Database: MongoDB Atlas
- Business media: MongoDB GridFS

Keep the architecture flexible.

Do not deploy anything without approval.

A conventional Node.js backend hosting environment is preferred because the application handles file uploads and video streaming.

Configure media caching and optimize database queries.

Document MongoDB storage, bandwidth and backup requirements.

Maintain a rollback strategy before replacing the existing live website.

---

## 50. NON-NEGOTIABLE DEVELOPMENT RULES

- Do not redesign the customer website.
- Do not redesign the admin panel.
- Do not modify original reference files.
- Do not recreate already working modules unnecessarily.
- Do not use generic UI templates.
- Do not replace existing images with unrelated images.
- Do not hardcode production product data.
- Do not hardcode dashboard counts.
- Do not hardcode business content.
- Do not create fake functional buttons.
- Do not expose production credentials.
- Do not use insecure legacy dependencies.
- Do not guess jewellery pricing formulas.
- Do not publish unverified business policies.
- Do not create unnecessary additional modules.
- Do not connect to the existing live database without authorization.
- Do not modify the live website.
- Do not start unrelated development phases.
- Do not claim unavailable references are exact replicas.
- Do not claim tests passed unless they were executed successfully.
- Maintain one shared backend and MongoDB database.
- Maintain separate React customer and admin applications.
- Store dynamically managed business media in MongoDB GridFS.
- Maintain project documentation across every Claude session.

Resolve conflicting requirements using the following priority:

1. Security and data integrity.
2. Existing HTML website for customer UI.
3. Supplied admin screenshots for admin UI.
4. Verified business rules and authorized database data.
5. Proposed implementation features.

---

## 51. FIRST SESSION — EXECUTION INSTRUCTIONS

Start with PHASE 1 ONLY.

Do not immediately generate the entire application.

First, inspect D:\Project and all supplied reference files.

Perform the following tasks:

1. Inspect the complete HTML website.
2. Inspect every HTML page.
3. Inspect the existing CSS.
4. Inspect data.js.
5. Inspect store.js.
6. Inspect GSAP, ScrollTrigger and Lenis usage.
7. Inspect every asset directory.
8. Identify all product-image relationships.
9. Identify reusable React components.
10. Identify existing static and dynamic functionality.
11. Inspect every supplied admin screenshot.
12. Map every screenshot to its corresponding admin page.
13. Identify confirmed and missing admin layouts.
14. Design MongoDB schemas.
15. Design the GridFS asset architecture.
16. Design the REST API architecture.
17. Design the employee permission architecture.
18. Create a static-to-dynamic migration strategy.
19. Document unresolved pricing rules.
20. Create a legacy MySQL migration strategy.
21. Establish screenshot comparison baselines where tools permit.
22. Create CLAUDE.md.
23. Create MASTER_SPECIFICATION.md.
24. Create DEVELOPMENT_PLAN.md.
25. Create ADMIN_SCREENSHOT_MAP.md.
26. Create the remaining project documentation.
27. Present the complete audit findings.

Do not begin Phase 2 until I approve Phase 1.

The final objective is to deliver a fully functional, dynamic Blumaq Diamonds jewellery e-commerce platform using React.js, Node.js, Express.js and MongoDB, with the exact existing HTML customer website UI and an admin panel matching all supplied reference screenshots, while allowing every approved business operation to be controlled dynamically through the admin panel.

START PHASE 1 NOW.