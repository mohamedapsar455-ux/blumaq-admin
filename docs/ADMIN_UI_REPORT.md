# Admin UI verification | 13 December 2026

Tested the Admin-panel main working tree through ba2bf1c in Playwright with Chrome at /admin/product/list/in_house. The local server was already running on port 5174. The configured API returned "Unable to reach the server". Browser-only fixtures provided ten product rows, a local product image, category options and editor values. Other list pages used empty results. No API calls in the application, routes, auth settings or business rules were changed. No writes to customer data were tested.

The [before comparison](../screenshots/admin-ui/before.png) records the starting checkout, which already had pending CSS, profile and product changes. It differs from the supplied deployment screenshot. For comparison I also substituted the earlier eab19df stylesheet in Chrome and inspected computed styles. The [after comparison](../screenshots/admin-ui/after.png) shows the final local UI.

## Findings

All CSS selectors below are in Admin-panel/src/styles/index.css. Component paths are relative to Admin-panel/src.

| Defect | Browser evidence and cause | Change and verification |
| --- | --- | --- |
| Sidebar and workspace | The sidebar and workspace boundaries already met in the starting grid. The implicit auto track of .product-management inherited the table minimum width. The auto-scrolling .workspace could scroll the title and filters out of view. | Verified fixed. The workspace occupies the final grid track. Product and editor grids use minmax(0,1fr) and cards shrink. Collapse moved the workspace to x=100. At 991px the drawer replaces the rail. At 992px the workspace starts at x=220. |
| Buttons | The earlier .button link computed as a 57px block with normal alignment. The starting checkout had partly corrected this. PageHeader still distributed every action separately with space-between. | Verified fixed. components/AdminComponents.jsx groups header actions. Shared centered flex buttons use primary, secondary and danger styling. Visible product controls measured 38px, with 36px mobile row actions. No button text overflow. |
| Filters | .search-bar inherited flex-wrap and the input kept its intrinsic width. The bordered label and controls sized independently. Bulk Product used an unstyled 27px input. | Verified fixed. The outer filters wrap while the search pair stays together. Search, Reset and selects align at 38px. Export labels and editor fields resize within their cards. |
| Product table | The last cell was static, product names collapsed to individual words and the starting badges stacked to 67.5px at 1366. | Verified fixed. components/AdminComponents.jsx exposes column keys. pages/ProductManagementPage.jsx renders Published, Verified and Price verified badges plus a danger Archive button. Name cells reserve space, thumbnails stay 36px square and numeric cells stay on one line. The Action edge stayed at x=969 and x=360 through horizontal scrolling at 1024 and 390. |
| Header | The earlier summary was already flex centered but its 56px box, large text and leading chevron differed from the current layout. The starting logo rendered at 36px. | Verified visually. components/AdminChrome.jsx groups account text before the chevron and avatar. The header occupies its own grid row above the scrolling content. The logo uses a 56 by 54px desktop box with contain sizing and hides in compact mode to leave room for the expand control. |
| Sidebar menu | Compact navigation styles were also applied to the mobile drawer, requiring conflicting overrides. Child indentation and active contrast differed between states. | Verified visually. Compact rules are desktop-only. Consistent row heights, fixed bullet sizing, a light selected child and aligned icons distinguish the active branch. |
| Type and horizontal overflow | The earlier stylesheet computed to a 16px body and 18px child navigation. The pending checkout had already reduced the base to 14px. | Verified. Retained the 14px base, normalized control and menu sizes and checked document and workspace widths separately. |

## Measurements in CSS pixels

| Viewport | Workspace overflow before | Workspace overflow after | Table scroll range after | Screens |
| --- | ---: | ---: | ---: | --- |
| 1920x1080 | 0 | 0 | 0 | [Before](../screenshots/admin-ui/before/1920x1080.png) / [After](../screenshots/admin-ui/after/1920x1080.png) |
| 1366x768 | 24 | 0 | 0 | [Before](../screenshots/admin-ui/before/1366x768.png) / [After](../screenshots/admin-ui/after/1366x768.png) |
| 1024x768 | 318 | 0 | 186 | [Before](../screenshots/admin-ui/before/1024x768.png) / [After](../screenshots/admin-ui/after/1024x768.png) |
| 390x844 | 701 | 0 | 498 | [Before](../screenshots/admin-ui/before/390x844.png) / [After](../screenshots/admin-ui/after/390x844.png) |

I checked Dashboard, Category Setup, Bulk Product, Gold & Diamond Rates, Product Enquiry, Blog Category, Blog, Wishlisted Products, Add Product and Edit Product at all four sizes. No workspace overflow was detected. See the [mobile review](../screenshots/admin-ui/pages.png). The final width adjustments were specific to product name cells. The production build passed. Live populated secondary tables, real API availability and the Vercel deployment remain unverified.

## Run locally

~~~powershell
Set-Location D:\Project\blumaq-diamonds\Admin-panel
npm.cmd install --no-audit --no-fund
npm.cmd run build
npm.cmd run dev
~~~

If port 5174 is already serving this checkout, use the existing server. Open http://localhost:5174/admin/product/list/in_house and check both sidebar states, the mobile drawer and horizontal table scrolling. A reachable configured backend is required for real rows. The screenshots used Playwright interception only.

## Deploy

The nested Admin-panel repository has origin mohamedapsar455-ux/blumaq-admin. Push its main branch for the connected Vercel project. Check the new deployment commit before comparing the production URL. The parent branch is separate and holds this report and screenshots.

~~~powershell
Set-Location D:\Project\blumaq-diamonds\Admin-panel
git status -sb
git push origin main
~~~
