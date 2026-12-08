
import {
  House,
  ShoppingCart,
  Image,
  Scan,
  UsersRound,
  Mic,
  Wallet,
  UserRound,
  Globe,
  KeyRound,
  PanelsTopLeft,
  Tags
} from 'lucide-react';
import {
  BarChartIcon,
  FilterLinesIcon,
  StorefrontIcon,
} from '../components/AdminSidebarIcons.jsx';

// Page and menu helpers
const page = (label, path, title = label) => ({
  label,
  path: '/admin' + path,
  title
});

const link = (icon, ...args) => ({
  icon,
  ...page(...args)
});

const group = (label, icon, children) => ({
  label,
  icon,
  children
});

// Main sidebar navigation
export const menu = [
  [
    '',
    [
      link(House, 'Dashboard', '')
    ]
  ],

  [
    'Order Management',
    [
      group('Orders', ShoppingCart, [
        page('All', '/orders/list/all', 'All Orders')
      ])
    ]
  ],

  [
    'Product Management',
    [
      group('Category Setup', FilterLinesIcon, [
        page(
          'Categories',
          '/category/view',
          'Category Setup'
        )
      ]),

      group('InHouse Products', StorefrontIcon, [
        page(
          'Products',
          '/product/list/in_house',
          'In-House Product List'
        ),
        page('Bulk Product', '/bulk/list'),
        page(
          'Product Enquiry',
          '/product/product-enquiry',
          'Enquiry'
        )
      ]),

      link(Image, 'Blog Category', '/blog_category/list'),

      link(Image, 'Blog', '/blog/list'),

      link(
        BarChartIcon,
        'Wishlisted Products',
        '/stock/product-in-wishlist',
        'Product In Wishlist'
      ),

      link(
        BarChartIcon,
        'Coupon',
        '/coupon/add-new'
      ),

      link(Scan, 'Enquiry', '/enquiry')
    ]
  ],

  [
    'Promotion Management',
    [
      link(
        Image,
        'Banners',
        '/banner/list',
        'Banner'
      ),

      link(
        UsersRound,
        'Latest Product',
        '/deal/day',
        'Deal Of The Day'
      ),

      link(
        Mic,
        'Announcement',
        '/business-settings/announcement',
        'Announcement Setup'
      )
    ]
  ],

  [
    'User Management',
    [
      group('Customers', Wallet, [
        page('Customer List', '/customer/list')
      ]),

      group('Employees', UserRound, [
        page(
          'Employee Role Setup',
          '/custom-role/create'
        ),

        page(
          'Employees',
          '/employee/list',
          'Employee List'
        )
      ])
    ]
  ],

  [
    'System Settings',
    [
      link(
        Globe,
        'Business Setup',
        '/business-settings/web-config'
      ),

      link(
        KeyRound,
        '3rd party',
        '/business-settings/sms-module',
        '3rd Party'
      ),

      group('Pages & Media', PanelsTopLeft, [
        page(
          'Pages',
          '/business-settings/terms-condition'
        ),

        page(
          'Social Media Links',
          '/business-settings/social-media',
          'Social Media'
        )
      ]),

      link(
        Tags,
        'System Setup',
        '/business-settings/web-config/environment-setup'
      )
    ]
  ]
];

// Horizontal tab helper
const tabs = (title, entries) =>
  entries.map(([label, suffix]) =>
    suffix
      ? page(
          label,
          '/business-settings/' + suffix,
          title
        )
      : { label }
  );

// Pages and Media policy tabs
const policies = tabs('Pages', [
  ['Terms & Conditions', 'terms-condition'],
  ['Privacy Policy', 'privacy-policy'],
  ['Shipping and Return', 'shipping-and-return'],
  ['CSR Policy', 'csr-policy']
]);

// Third Party tabs
const thirdPartyTabs = tabs('3rd Party', [
  ['SMS Config', 'sms-module'],
  ['Mail Config', 'mail-config'],
  ['Payment Methods', 'payment-methods'],
  ['Recaptcha', 'recaptcha'],
  ['Google Map APIs', 'google-map-apis'],
  ['Push Notification Setup', 'push-notification-setup'],
  ['Social Media Login', 'social-media-login']
]);

// System Setup tabs
const systemSetupTabs = tabs('System Setup', [
  [
    'Environment Setup',
    'web-config/environment-setup'
  ],
  [
    'Generate Site Map',
    'web-config/generate-site-map'
  ],
  [
    'Analytic Script',
    'web-config/analytic-script'
  ],
  [
    'Currency Setup',
    'web-config/currency-setup'
  ],
  [
    'Languages',
    'web-config/languages'
  ],
  [
    'Clean Database',
    'web-config/clean-database'
  ]
]);

// Business Setup tabs
const businessSetupTabs = tabs('Business Setup', [
  ['General', 'web-config']
]);

// All horizontal tab groups
const tabGroups = [
  policies,
  thirdPartyTabs,
  systemSetupTabs,
  businessSetupTabs
];

// Register all Admin routes
export const routes = [
  ...menu.flatMap(([, entries]) =>
    entries.flatMap((entry) =>
      entry.children ?? [entry]
    )
  ),

  // Additional policy routes
  ...policies.slice(1),

  // Additional Third Party routes
  ...thirdPartyTabs.slice(1),

  // Additional System Setup routes
  ...systemSetupTabs.slice(1),

  // Additional Admin pages
  page('Add New Product', '/product/add-new'),
  page('Add New Employee', '/employee/add-new'),
  page('Profile', '/profile'),
  page('Staff Login', '/auth/login')
];

// Map related routes to their parent sidebar menu
const related = {
  '/admin/product/add-new':
    '/admin/product/list/in_house',

  '/admin/employee/add-new':
    '/admin/employee/list',

  ...Object.fromEntries(
    policies.map(({ path }) => [
      path,
      policies[0].path
    ])
  ),

  ...Object.fromEntries(
    thirdPartyTabs.map(({ path }) => [
      path,
      thirdPartyTabs[0].path
    ])
  ),

  ...Object.fromEntries(
    systemSetupTabs.map(({ path }) => [
      path,
      systemSetupTabs[0].path
    ])
  )
};

// Identify the active sidebar menu
export function menuPath(path) {
  const normalized = path.replace(/\/+$/, '');

  return related[normalized] ?? normalized;
}

// Identify horizontal tabs for the current page
export function pageTabs(path) {
  const normalized = path.replace(/\/+$/, '');

  return tabGroups.find((group) =>
    group.some((tab) => tab.path === normalized)
  );
}
