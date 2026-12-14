# Admin Screenshot Map

Source of truth: [Blumaq Admin Panel Reference PDF](../Reference/Admin-Screenshots/Blumaq_Admin_Panel_Reference.pdf/Blumaq_Admin_Panel_Reference.pdf). All 53 physical PDF pages were rendered and visually reviewed individually. The address bar identifies **26 distinct routes with visible content**, including four policy tabs with separate addresses. Two pages are navigation-only crops. Captions are secondary to the visible address and screen.

## Confirmed routes

Paths are relative to `/admin`. The root is `/admin`.

| Screen | Path | PDF pages |
| --- | --- | --- |
| Dashboard | root | 1 |
| All Orders | `/orders/list/all` | 2 |
| Category Setup | `/category/view` | 3–5 |
| In-House Product List | `/product/list/in_house` | 6 |
| Add New Product | `/product/add-new` | 7–12, 14 |
| Bulk Product | `/bulk/list` | 13 |
| Product Enquiry | `/product/product-enquiry` | 15–16 |
| Blog Category | `/blog_category/list` | 17–18 |
| Blog | `/blog/list` | 19–20 |
| 3rd Party → SMS Config | `/business-settings/sms-module` | 23–26, 43–45 |
| Product In Wishlist | `/stock/product-in-wishlist` | 27 |
| Enquiry | `/enquiry` | 28 |
| Banner | `/banner/list` | 29–31 |
| Deal Of The Day | `/deal/day` | 32 |
| Announcement Setup | `/business-settings/announcement` | 33 |
| Customer List | `/customer/list` | 34 |
| Employee Role Setup | `/custom-role/create` | 35 |
| Employee List | `/employee/list` | 36 |
| Add New Employee | `/employee/add-new` | 37–38 |
| Business Setup → General | `/business-settings/web-config` | 39–42 |
| Pages → Terms & Conditions | `/business-settings/terms-condition` | 46 |
| Pages → Privacy Policy | `/business-settings/privacy-policy` | 47 |
| Pages → Shipping and Return | `/business-settings/shipping-and-return` | 48 |
| Pages → CSR Policy | `/business-settings/csr-policy` | 49 |
| Social Media | `/business-settings/social-media` | 50–51 |
| System Setup → Environment Setup | `/business-settings/web-config/environment-setup` | 52–53 |

The Banner screen also contains an owner-requested Our Story editor for the separate customer page. That editor is an extension and is not shown in the reference PDF.

## Page-by-page inventory

| PDF page | Visible state and controls |
| ---: | --- |
| 1 | Dashboard welcome and Business Analytics. Three headline cards (Total Sale, Total Products, Total Customers), four status tiles (Pending, Confirmed, Processing, Delivered), footer. |
| 2 | All Orders count, Start/End Date, Show Data, Reset, four status tiles, Order ID search and Export dropdown. Table: SL, Order ID, Order Date, Customer Info, Address, Total Amount with payment status, Order Status, Action with eye and download icons. |
| 3 | Category Setup upper view. English(EN), category name, 1:1 logo Browse and square preview, Reset/Submit, beginning of Category List. |
| 4 | Same category form viewport, including category count, search and list Reset at the bottom. |
| 5 | Category List scroll. SL, Category Image, Name, Home Category Status switch, Action with pencil/trash. |
| 6 | In-House Product List. Product Name search, Reset, Export, Add New Product. SL, Product Name with thumbnail, Gold Karat, Gold Weight, Gold Price, Diamond Weight, Diamond Price, Active Status. A barcode-shaped action is visible at the clipped right edge. |
| 7 | Add New Product top. English(EN), Name (EN), full-width Description (EN) rich-text editor. |
| 8 | General Info scroll. SKU and Generate Code, Category and Brand selectors. Gold Detail (Karat, Gram, Gram Price, Total Gram Weight). Diamond Detail (Carat, 1 Diamond Cent Price, Total Diamond Weight, Total Diamond Price). |
| 9 | Jewellery field continuation: Metal Purity, VA Charges, HUID Hallmark Charges, Certification Charges, Net Weight, Diamond Pcs, Diamond Weight, Clarity, Color. Discount, Tax & Shipping starts below. |
| 10 | Tax Percent, Discount, Discount Type selector (Flat displayed), Minimum Order Quantity, Shipping Cost, Shipping Cost Multiply With Quantity switch. SEO starts below. |
| 11 | SEO scroll. Meta Title full width, Meta Description left, Meta Image upload right. |
| 12 | Media scroll. Optional YouTube embed link, 1:1 product images left and 1:1 thumbnail right. Bottom button edges are clipped. |
| 13 | Bulk Product count and Add Bulk Product. Empty table: SL, Product Name, Product Type, Purchase Price, Selling Price, Active Status, Action. Folder illustration and “No data to show.” |
| 14 | Actual route and heading are Add New Product, with focused Name field and English editor, as on p. 7. PDF caption says Bulk Product add form. |
| 15 | Product Enquiry empty table: SL, Product, Customer, Message. Sidebar group collapsed. |
| 16 | Same table and empty state with InHouse Products expanded. |
| 17 | Blog Category Table and Add blog category. Empty table: SL, Blog Category, Published, Action. |
| 18 | Blog Category Form on same route, with Blog Category input, Reset/Save and table below. |
| 19 | Blog Table and Add blog. SL, Image, Title, Action with pencil, trash and eye. |
| 20 | Same route with “Article From” card. Title, Slug, Description textarea and Brief Description editor on left. Preview and 4:1 Image Browse on right. Lower actions are outside capture. |
| 21 | Upper of two cropped sidebar references. Enquiry, Promotion Management, User Management and beginning of System Settings. |
| 22 | Lower sidebar crop includes Business Setup, 3rd party, Pages & Media and System Setup. |
| 23 | 3rd Party tabs and first SMS card row. Releans and Twilio with Active/Inactive radios and cyan OTP guidance. Releans API Key and From, Twilio SID and Messaging Service SID. |
| 24 | SMS scroll: Releans OTP Template and Save, Twilio Token, From, OTP Template and Save, and start of Nexmo and 2factor cards. |
| 25 | Nexmo and 2factor paired cards. Nexmo API Key, API Secret, From, OTP Template. 2factor API Key and Save, with provider-template guidance. Both show Active/Inactive. |
| 26 | Msg91 final left card, Active/Inactive, Template Id, Authkey and Save, then footer. |
| 27 | Product In Wishlist. Search Product, Seller (All shown), Sort, Filter, Export. SL, Product Name, Date, Total In Wishlist. |
| 28 | General Enquiry populated table: SL, Name, Phone, Email, Message. Row values masked. |
| 29 | Banner Table and Search by Banner Type, Add banner. SL, Image, Published, Action with pencil/trash. |
| 30 | Same route, Banner Form. Left: 4:1 preview, Browse, Button 2 name/link. Right: Small Title, Big Title, Button 1 name/link. Bottom action buttons clipped. |
| 31 | Banner Table scrolled with active Banners nav and additional visible rows. |
| 32 | Latest Product opens Deal Of The Day. English(EN), Products selector, Reset/Submit, then empty table with SL, Product Info, Status, Action. |
| 33 | Announcement setup card with Active/Inactive, adjacent Background Color and Text Color pickers with hex beneath, full-width Text, Publish. |
| 34 | Customer List count, search by name/email, Export. Visible columns: SL, Customer Name with avatar, Contact Info, Address, City. Right extent and bottom beyond capture. |
| 35 | Role Name, Module Permission with Select All and four-column, two-row module grid, Submit. Employee Roles count, search, Export. SL, Role Name, Modules, Created At, Status, Action. |
| 36 | Employee List count, search, Add New. SL, Name, Email, Phone, Role, Status switch, Action with pencil. |
| 37 | Add New Employee upper General Information card. Full Name, Phone and Role on left. 1:1 Employee Image Browse and preview on right. |
| 38 | Second General Information card, Email, Password and Confirm Password in a row, Reset/Submit, footer. |
| 39 | Business Setup General tab. Bordered Maintenance mode switch and help. Company Information grid with Company Name, Phone, Email, Company Address, Latitude, Longitude, Time Zone and Country. |
| 40 | Business Information scroll. Currency Position, Forgot Password Verification By, OTP Verification, Email Verification, Order Verification, Company Copyright Text, Pagination Settings, Digit After Decimal Point. Branding cards start below. |
| 41 | Branding first row: Website Color with Primary/Secondary swatches, Website Header Logo and Website Footer Logo (both labelled 250×60 px), previews and Browse. |
| 42 | Branding second row: Website Favicon and Loading Gif (1:1), App Logo (100×60 px), previews and Browse. Submit below at right. |
| 43 | Same SMS Config top as p. 23, with the lower sidebar positioned on active 3rd party. |
| 44 | Same Nexmo/2factor row as p. 25, at a different scroll offset and without the focused API Secret field. |
| 45 | Same Msg91 final card as p. 26, with lower sidebar and footer. |
| 46 | Pages, Terms & Conditions tab active. Terms and condition card with full-width independently scrollable editor. |
| 47 | Same page family, Privacy Policy active. Privacy policy editor. |
| 48 | Same page family, Shipping and Return active. Shipping & Return editor, sidebar reset to top. |
| 49 | Same page family, CSR Policy active. CSR Policy editor. |
| 50 | Social media form with Name selector, Social Media Link and Save, plus start of list. |
| 51 | Social media table scrolled. Serial, Name, Link, Status switch and pencil action. Horizontal scrollbar and footer visible. |
| 52 | System Setup tabs, Environment Information card. Full-width APP NAME, then APP DEBUG / APP MODE / APP URL, DB CONNECTION / DB HOST / DB PORT, then masked DB fields. |
| 53 | Same Environment Setup scrolled. DB DATABASE / DB USERNAME / DB PASSWORD, BUYER USERNAME / PURCHASE CODE and legacy Submit. Preserve field grouping with read-only, redacted diagnostics. |

## Navigation, tabs and visual treatment

- Sidebar order: Dashboard. **Order Management** → Orders → All. **Product Management** → Category Setup → Categories, InHouse Products → Products / Bulk Product / Product Enquiry, Blog Category, Blog, Wishlisted Products, Coupon, Enquiry. **Promotion Management** → Banners, Latest Product, Announcement. **User Management** → Customers → Customer List, Employees → Employee Role Setup / Employees. **System Settings** → Business Setup, 3rd party, Pages & Media → Pages / Social Media Links, System Setup. See pp. 1–6, 16, 21–22, 27, 32, 34–36, 46 and 50.
- The sidebar scrolls independently under the white logo/collapse area. Keep the search field, pale icons and section headings, chevrons, child bullets, and green active text on lighter blue. The white topbar has the account arrow, two-line account label and circular avatar on the right. Footer groups copyright at left and Business Setup, Profile, Home and Software Version at right.
- 3rd Party tabs in order: SMS Config, Mail Config, Payment Methods, Recaptcha, Google Map APIs, Push Notification Setup, Social Media Login. System Setup tabs: Environment Setup, Generate Site Map, Analytic Script, Currency Setup, Languages, Clean Database. Pages tabs are the four routes above. Business Setup shows General only. English(EN) appears on Category Setup, Add New Product and Deal Of The Day.
- Roles show Dashboard, Order Management, Product Management, Promotion Management, Help & Support Section, Reports & Analytics, User Management and System Settings. The PDF shows the two reserved modules on the role form only.
- Match white rounded cards, subtle shadows, light gray workspace, pale blue-gray table heads, outlined action buttons, blue/gray switches, filled blue primary controls and blue-underlined tabs. Use the small colored heading illustrations, sidebar glyph silhouettes, image placeholders and outlined folder empty state as individual comparison targets. Rich-text toolbars show undo/redo, style/format, emphasis, lists and indent, quote, links, image/table tools and expand controls. Use a maintained editor and omit the obsolete editor warning.
- Approximate baseline in the 1875×1116 decoded full-page render (p. 1): app area y≈226–1067, sidebar x≈0–354, header height ≈82, main content starts at x≈399 with ≈45 px left inset. In the same render scale, typical field/button height ≈57 px (p. 3), list header height ≈69 px (p. 5), card radius ≈16 px and switches ≈50×25 px (p. 29). Sample fills: sidebar `#063A75` and workspace `#FAF9FB` on p. 1, white topbar/cards `#FFFFFF`, Banner list header `#F7FAFF` on p. 29. Raster samples and scaled geometry are comparison baselines. Font family, underlying CSS values, browser zoom and device pixel ratio cannot be established from the captures alone.
- Compare the admin viewport only. Crop PDF captions, browser controls, host OS taskbar and hover URL overlays. Use synthetic fixtures for rendered comparison and approved business assets for actual content.

## Controls with incomplete visual evidence

- Coupon is visible in navigation (pp. 1–2, 6, 27–29) with no content capture. The six non-SMS integration panels and five non-environment system panels are visible as tab labels only.
- Order detail and downloaded invoice, category/product edit, true bulk-create form, employee/role edit, blog view/edit, account dropdown contents, Login/Forgot/Reset/Profile/Change Password, confirm dialogs, open selectors and export formats lack full captures. Their layouts and behavior remain proposed or require additional evidence. Policy Save controls and some form tails are specified elsewhere but outside the captured area. Mobile/tablet behavior, collapsed sidebar appearance, and interactive loading/error/focus states beyond those shown need verification.
- Product active switches, counts, prices, announcements, branding values, and row contents are point-in-time data. Use API values and authorized fixtures. Pages 2, 28, 34, 36, 52 and 53 visibly mask sensitive fields. Omit screenshot customer/staff details, legacy credentials, and unapproved policy copy from all implementation and fixtures.

## Reconciliation with the earlier spec matrix

IDs refer to the 36 numbered entries in the earlier text-based matrix at `356f998` and its separate 2a and 5a rows. Entry 28 has four captured route addresses. The 23 numbered entries with visible content therefore yield 26 routes. Entries 22–27 and 31–35 contribute labels only. Page numbers below refer to the PDF.

| Earlier ID and entry | PDF evidence |
| --- | --- |
| 1 Dashboard | 1 |
| 2 All Orders | 2 |
| 2a Order detail | No capture. Entry control on 2. Invoice contents also absent. |
| 3 Category Setup | 3–5 |
| 4 In-House Products | 6 |
| 5 Add product | 7–12, 14. Page 14 caption is incorrect. |
| 5a Edit product | No capture. Earlier route and prefill behavior proposed. |
| 6 Bulk Product | 13 list only. Actual add form absent. |
| 7 Product Enquiry | 15–16 |
| 8 Blog Category | 17–18 |
| 9 Blog | 19–20. View/edit states absent. |
| 10 Wishlisted Products | 27 |
| 11 Coupon | Navigation only. Proposed route lacks capture. |
| 12 General Enquiry | 28 |
| 13 Banners | 29–31 |
| 14 Latest Product | 32, heading Deal Of The Day |
| 15 Announcement | 33 |
| 16 Customer List | 34 |
| 17 Employee Role Setup | 35 |
| 18 Employee List | 36 |
| 19 Add Employee | 37–38 |
| 20 Business Setup | 39–42, General only |
| 21 SMS Config | 23–26, 43–45 |
| 22 Mail Config | Tab label only on 23 and 43 |
| 23 Payment Methods | Tab label only on 23 and 43 |
| 24 Recaptcha | Tab label only on 23 and 43 |
| 25 Google Map APIs | Tab label only on 23 and 43 |
| 26 Push Notification Setup | Tab label only on 23 and 43 |
| 27 Social Media Login | Tab label only on 23 and 43 |
| 28 Pages | 46 Terms, 47 Privacy, 48 Shipping and Return, 49 CSR. Four addresses. |
| 29 Social Media Links | 50–51 |
| 30 Environment Setup | 52–53 |
| 31 Generate Site Map | Tab label only on 52 |
| 32 Analytic Script | Tab label only on 52 |
| 33 Currency Setup | Tab label only on 52 |
| 34 Languages | Tab label only on 52 |
| 35 Clean Database | Tab label only on 52 |
| 36 Login, Forgot, Reset, Profile, Change password | No screen capture. Profile link visible in footer. |

The legacy matrix is available via `git show 356f998:docs/ADMIN_SCREENSHOT_MAP.md`. See also the [original requirements](../phase-1.md) and [final acceptance checklist](PHASE_4_ACCEPTANCE_CHECKLIST.md).
