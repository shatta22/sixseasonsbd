const PAGE_TITLES: Record<string, string> = {
  '/menu': 'Full Menu & Prices — Six Seasons Restaurant, Dhanmondi',
  '/order': 'Order Online & Delivery — Six Seasons Restaurant, Dhanmondi',
  '/track': 'Track Your Order — Six Seasons Restaurant',
  '/reservations': 'Reserve a Table — Six Seasons Restaurant, Dhanmondi',
  '/catering': 'Catering & Private Events — Six Seasons Restaurant, Dhanmondi',
  '/membership': 'VIP Membership & Rewards — Six Seasons Restaurant, Dhanmondi',
  '/journal': 'Culinary Journal & Guides — Six Seasons Restaurant, Dhanmondi',
  '/gallery': 'Photo Gallery — Six Seasons Restaurant, Dhanmondi',
  '/about': 'About Us — Six Seasons Restaurant, Dhanmondi',
  '/faqs': 'FAQs — Six Seasons Restaurant, Dhanmondi',
  '/contact': 'Contact & Location — Six Seasons Restaurant, Dhanmondi',
};

export function pageTitleFor(pathname: string, fallback: string): string {
  if (pathname === '/') return fallback;
  return PAGE_TITLES[pathname] || fallback;
}
