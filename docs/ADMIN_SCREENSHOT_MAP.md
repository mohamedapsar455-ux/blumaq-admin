# Admin Screenshot Map

> **STATUS: BLOCKED. No admin screenshots have been supplied.**
> A search of `D:\Project` (all sub-folders, `*.png`/`*.jpg`, any `Reference`/`*screenshot*` folder) found no admin panel screenshots.
> The only images outside the customer site belong to unrelated projects (`shoponzy`).
> Expected location: `D:\Project\blumaq-diamonds\Reference\Admin-Screenshots\` (create it and drop the files there).

Until screenshots arrive, the table below maps every admin page described in `phase-1.md` §10–§35 to its route, forms and tables. **Every row is "spec-described", not "screenshot-confirmed".** When screenshots are supplied, fill in the *Screenshot* column, measure each layout (excluding browser chrome and taskbar), and move the row to *Confirmed*.

Legend for *Spec says screenshot exists*: **Yes** means the spec describes the page as an exact screenshot replica, so a screenshot is expected. **No** means the spec states that no screenshot exists and the layout is proposed.

## Global layout (spec §5, §10)

| Element | Spec description | Screenshot | Status |
|---|---|---|---|
| Sidebar | dark navy-blue, own scroll, search box, expandable groups, collapse button, active bg, **green active text**, icons, section captions (ORDER MANAGEMENT …) | — | awaiting |
| Topbar | white; logo; admin name, "Super Admin" label, avatar, dropdown arrow | — | awaiting |
| Content | light grey bg, white rounded cards, soft shadows, blue primary buttons | — | awaiting |
| Tables | header style, row height, toggles (blue on / grey off), action icons, pagination, empty-data illustration | — | awaiting |
| Footer | admin footer | — | awaiting |
| Rich-text editor | CKEditor-style toolbar in screenshots (legacy/insecure). Replace with a maintained editor with a similar toolbar, **without** the security warning banner | — | awaiting |

## Page map

| # | Sidebar path | Route | Page heading | Forms | Table columns | Spec says screenshot exists | Screenshot | Status |
|---:|---|---|---|---|---|:-:|---|---|
| 1 | Dashboard | `/admin` | Dashboard + welcome | — | Business Analytics cards: Total Sale, Total Products, Total Customers / Pending, Confirmed, Processing, Delivered | Yes | — | awaiting |
| 2 | Orders › All | `/admin/orders/list/all` | All Orders (+count) | Date range (Start, End, Show Data, Reset); search by Order ID; Export | SL, Order ID, Order Date, Customer Info, Address, Total Amount (+payment status), Order Status, Action (view, invoice) | Yes | — | awaiting |
| 2a | (order detail) | `/admin/orders/details/:id` (proposed) | Order details | status update, tracking no. | items | No | — | proposed |
| 3 | Category Setup › Categories | `/admin/category/view` | Category Setup | EN tab, Category Name (EN), Category Logo 1:1, Choose File/Browse, preview, Reset, Submit | SL, Category Image, Name, Home Category Status, Action (edit, delete) + search/reset | Yes | — | awaiting |
| 4 | InHouse Products › Products | `/admin/product/list/in_house` | In-House Product List (+count) | search, reset, export, Add New Product | SL, Product Name (+img), Gold Karat, Gold Weight, Gold Price, Diamond Weight, Diamond Price, Active Status, Action | Yes | — | awaiting |
| 5 | (add product) | `/admin/product/add-new` | Add New Product | 9 sections: Basic info (EN, Name, Description RTE) · General (SKU + Generate Code, Category, Brand) · Gold (Karat, Gram, Gram Price, Total Gram Weight) · Diamond (Carat, 1 Diamond Cent Price, Total Diamond Weight, Total Diamond Price) · Additional (Metal Purity, VA, HUID Hallmark, Certification, Net Weight, Diamond Pcs, Diamond Weight, Clarity, Color) · Discount/Tax/Shipping (Tax %, Discount, Type Flat/Percentage, MOQ, Shipping Cost, multiply-by-qty toggle) · SEO (Meta Title, Meta Description, Meta Image) · Media (YouTube link, Product Images 1:1, Thumbnail 1:1) · Reset/Submit | — | Yes | — | awaiting |
| 5a | (edit product) | `/admin/product/edit/:id` (proposed) | same form, prefilled | — | — | derived | — | proposed |
| 6 | InHouse Products › Bulk Product | `/admin/bulk/list` | Bulk Product (+count) | Add Bulk Product | SL, Product Name, Product Type, Purchase Price, Selling Price, Active Status, Action; empty illustration | Yes | — | awaiting. **Business meaning unknown** |
| 7 | InHouse Products › Product Enquiry | `/admin/product/product-enquiry` | Enquiry (+count) | — | SL, Product, Customer, Message; empty state | Yes | — | awaiting |
| 8 | Blog Category | `/admin/blog_category/list` | Blog Category | Blog Category Form: input, Reset, Save | SL, Blog Category, Published, Action | Yes | — | awaiting |
| 9 | Blog | `/admin/blog/list` | Blog | Title, Slug, Description, Brief Description, RTE, Image 4:1 | SL, Image, Title, Action (edit, delete, view) | Yes | — | awaiting |
| 10 | Wishlisted Products | `/admin/stock/product-in-wishlist` | Product In Wishlist | search, Seller dropdown (All), Sort, Filter, Export | SL, Product Name, Date, Total In Wishlist | Yes | — | awaiting. "Date" meaning unknown |
| 11 | Coupon | `/admin/coupon/add-new` (proposed) | Coupon | full coupon form | code, title, type, amount, validity, usage, status, action | No | — | proposed |
| 12 | Enquiry | `/admin/enquiry` | Enquiry | — | SL, Name, Phone, Email, Message | Yes | — | awaiting |
| 13 | Banners | `/admin/banner/list` | Banner | 2-col form above table. L: preview, upload 4:1, Button 2 (Name, Link). R: Small Title, Big Title, Button 1 (Name, Link). Save bottom-right | SL, Image, Published, Action; search by Banner Type; Add banner | Yes | — | awaiting |
| 14 | Latest Product | `/admin/deal/day` | **Deal Of The Day** | EN tab, Products › Select Product, Reset, Submit | "Deal of the day" (+count): SL, Product Info, Status, Action | Yes | — | awaiting |
| 15 | Announcement | `/admin/business-settings/announcement` | Announcement Setup | card "Announcement setup": Active/Inactive, Background Color, Text Color (side by side, hex below), Text, Publish | — | Yes | — | awaiting |
| 16 | Customers › Customer List | `/admin/customer/list` | Customer List (+count) | search name/email, Export | SL, Customer Name (+avatar), Contact Info (email, phone), Address, City; horizontal scroll | Yes | — | awaiting |
| 17 | Employees › Employee Role Setup | `/admin/custom-role/create` | Employee Role Setup | Role Name, Module Permission, Select All, 4-col grid (Dashboard, Order Mgmt, Product Mgmt, Promotion Mgmt / Help & Support, Reports & Analytics, User Mgmt, System Settings), Submit bottom-right | Employee Roles (+count), search, export: SL, Role Name, Modules, Created At, Status, Action | Yes | — | awaiting |
| 18 | Employees › Employees | `/admin/employee/list` | Employee List | search, Add New | SL, Name, Email, Phone, Role, Status, Action | Yes | — | awaiting |
| 19 | (add employee) | `/admin/employee/add-new` | Add New Employee | Card 1 (2-col): Full Name, Phone, Role / Employee Image 1:1. Card 2 (3-col): Email, Password, Confirm Password. Reset/Submit | — | Yes | — | awaiting |
| 20 | Business Setup | `/admin/business-settings/web-config` | Business Setup (tab: General) | Maintenance mode (blue outlined) · Company info (3-col) · Business info (3 rows) · Website Branding (6 cards) · Submit | — | Yes | — | awaiting |
| 21 | 3rd party › SMS Config | `/admin/business-settings/sms-module` | 3rd Party | 5 provider cards: Releans, Twilio / Nexmo, 2factor / Msg91 | — | Yes | — | awaiting |
| 22 | 3rd party › Mail Config | `/admin/business-settings/mail-config` (proposed) | 3rd Party | SMTP fields + Test Email | — | No | — | proposed |
| 23 | 3rd party › Payment Methods | `/admin/business-settings/payment-method` (proposed) | 3rd Party | Razorpay, COD (proposed) | — | No | — | proposed |
| 24 | 3rd party › Recaptcha | `/admin/business-settings/captcha` (proposed) | 3rd Party | Active/Inactive, Site Key, Secret Key | — | No | — | proposed |
| 25 | 3rd party › Google Map APIs | `/admin/business-settings/map-api` (proposed) | 3rd Party | keys | — | No | — | proposed |
| 26 | 3rd party › Push Notification Setup | `/admin/business-settings/fcm` (proposed) | 3rd Party | FCM | — | No | — | proposed |
| 27 | 3rd party › Social Media Login | `/admin/business-settings/social-login` (proposed) | 3rd Party | Google/Apple/Facebook | — | No | — | proposed |
| 28 | Pages & Media › Pages | `/admin/business-settings/{terms-condition,privacy-policy,shipping-and-return,csr-policy}` | Pages (4 tabs) | full-width RTE card + Save | — | Yes | — | awaiting. Screenshot policy text belongs to another business and **must not be copied** |
| 29 | Pages & Media › Social Media Links | `/admin/business-settings/social-media` | Social Media | "Social media form": Name (YouTube/Facebook/Instagram), Link, Save | "Social media table": SL, Name, Link, Status, Action | Yes | — | awaiting |
| 30 | System Setup › Environment Setup | `/admin/business-settings/web-config/environment-setup` | System Setup | "Environment Information": APP NAME / APP DEBUG, APP MODE, APP URL / DB CONNECTION, HOST, PORT / DB DATABASE, USERNAME, PASSWORD / BUYER USERNAME, PURCHASE CODE; Submit. **Read-only/redacted** | — | Yes | — | awaiting. Screenshot DB credentials **must not be copied** |
| 31 | System Setup › Generate Site Map | `…/system-setup/sitemap` (proposed) | System Setup | — | — | No | — | proposed |
| 32 | System Setup › Analytic Script | `…/system-setup/analytics` (proposed) | System Setup | — | — | No | — | proposed |
| 33 | System Setup › Currency Setup | `…/system-setup/currency` (proposed) | System Setup | — | — | No | — | proposed |
| 34 | System Setup › Languages | `…/system-setup/language` (proposed) | System Setup | — | — | No | — | proposed |
| 35 | System Setup › Clean Database | `…/system-setup/db-clean` (proposed) | System Setup | dry-run + confirm | — | No | — | proposed |
| 36 | (auth) Login / Forgot / Reset / Profile / Change password | `/admin/auth/login` etc. (proposed) | — | — | — | No | — | proposed |

## Existing Admin-panel scaffold vs. spec

`Admin-panel/src/pages/` contains **35 empty folders** (no files) from an earlier generic plan (Appointments, Collections, GiftCards, GoldRates, DiamondRates, JewelleryPlans, MakingCharges, MetalManagement, Navigation, Notifications, Offers, Payments, ProductVariants, Refunds, Reports, Returns, Reviews, SEO, Shipping, Stores, Subcategories, Inventory, …). Most are **not in the confirmed sidebar**. Phase 9 will restructure the folders to match this map. Gold and diamond rate management stays as an internal part of the pricing engine (Phase 12), and no extra sidebar entries are added without approval.

## Information needed per screenshot (when supplied)

For each file: filename → row #, viewport size, sidebar width (px), topbar height, card padding/radius/shadow, font family and sizes, primary/active colours (hex), table row height, toggle size, empty-state illustration (extract asset), and any visible data. Mask or omit personal data. Do not copy personal data, credentials or another business's policy text.
