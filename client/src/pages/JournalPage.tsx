import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, ChefHat, Clock, MapPin } from 'lucide-react';
import { useConfig } from '../context/ConfigContext';

const ARTICLES = [
  {
    slug: 'concord-lily-heights-story',
    category: 'Founder’s Note · Hospitality',
    readTime: '4 min read',
    date: 'December 2026',
    title: 'Building a 100% Non-Smoking Family Sanctuary on Dhanmondi Road-16 (Old-27)',
    excerpt:
      'Why Managing Director PM Selim Ahmed and the Restaurant & Hospitality Management team designed Level-5 at Concord Lily Heights around unhurried family tables, zero service charge, and a dedicated Kids Play Zone.',
    body: [
      'When we opened Six Seasons Restaurant (সিক্স সিজনস) at Concord Lily Heights, Plot-8, Road-16 (Old-27) in Dhanmondi, we noticed a gap in Dhaka dining: families wanted authentic multi-cuisine dishes—piping-hot Chinese sizzlers, fragrant Thai curries, Korean ramen, and charcoal kababs—without loud club lighting, smoking lounges, or hidden service charges.',
      'Our guiding rule became simple: Fresh Food & Quality Service, 100% Halal ingredients, and transparent pricing (0% service charge, 5% VAT). Parents can dine comfortably while children enjoy our safe Kids Play Zone, and guests can finish their meal at our Fresh Juice, Ice Cream Parlor, Dessert & Coffee Corner.',
    ],
  },
  {
    slug: 'cast-iron-sizzlers-craft',
    category: 'Kitchen Craft · Sizzlers & Wok',
    readTime: '3 min read',
    date: 'December 2026',
    title: 'The Craft Behind Our Cast-Iron Imperial Beef Sizzler & Wok-Fired Noodles',
    excerpt:
      'How our chefs time cast-iron sear temperatures, house-made garlic-pepper glazes, and wok hei aromatics so every platter reaches your table still sizzling.',
    body: [
      'A true cast-iron sizzler is won in the final 45 seconds. Our kitchen pre-heats heavy cast-iron skillets until they lightly smoke before resting char-seared beef or chicken strips over blistered bell peppers, caramelized onions, and house-reduced black pepper or smoky garlic sauce.',
      'Whether you dine at Level-5 or order online across Dhanmondi, Lalmatia, Mohammadpur, or Banani, each dish is cooked to order—and you can customize spice levels (No Spice, Mild, Medium, Spicy, or Extra Spicy) right on every menu card.',
    ],
  },
  {
    slug: 'corporate-catering-iftar-dhaka',
    category: 'Events & Catering · Dhaka',
    readTime: '3 min read',
    date: 'December 2026',
    title: 'Planning Corporate Lunches, Family Iftar & Group Platters in Dhanmondi',
    excerpt:
      'From 1:3 family sharing bowls to 3-step custom platters and scheduled pre-orders, here is how Six Seasons handles group dining and office catering across Dhaka.',
    body: [
      'Dhaka traffic makes timing everything for office lunches and family Iftar gatherings. Using our Scheduled Pre-Order checkout on the Order Online page, guests can lock in their meal for 1:30 PM Lunch, 6:00 PM Iftar, 7:30 PM Dinner, or any custom time.',
      'For teams and families who want variety at a clear price, our 3-Step Combo & Platter Builder lets you pair a rice or noodle base with two signature mains and a beverage or dessert in seconds, or contact our management desk directly for full outside catering.',
    ],
  },
  {
    slug: 'halal-multi-cuisine-guide',
    category: 'Dining Guide · Menu',
    readTime: '3 min read',
    date: 'December 2026',
    title: 'Navigating 190+ Halal Dishes: From Thai Tom Yum to Korean Fried Chicken & Velvet Cheesecake',
    excerpt:
      'A first-timer’s guide to ordering across our six culinary pillars—Chinese, Thai, Korean, Continental, Charcoal Kabab, and Artisanal Coffee & Desserts.',
    body: [
      'Every dish in our 190+ item catalog carries clear Halal, Spice Level, and Serving Size (1:1, 1:2, or 1:3) tags so groups can mix and match effortlessly. Start with Hot & Sour or Tom Yum soup, share a Crispy Wonthon or Korean Fried Chicken starter, anchor the table with Imperial Beef Sizzler or Thai Basil Chicken, and finish with NY Velvet Cheesecake or Dirty Matcha.',
    ],
  },
];

export function JournalPage() {
  const { config } = useConfig();

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 max-w-5xl mx-auto space-y-10">
      <header className="space-y-3 text-center max-w-3xl mx-auto">
        <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold inline-flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          Culinary Journal &amp; Dining Guides
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#2B050B]">
          Stories from Our Dhanmondi Kitchen
        </h1>
        <p className="text-sm sm:text-base text-[#2B050B]/75 leading-relaxed">
          Notes on hospitality, 100% Halal multi-cuisine craft, and family dining at{' '}
          {config.restaurant.name} ({config.restaurant.bengaliName}) — {config.restaurant.address}.
        </p>
      </header>

      <div className="space-y-6">
        {ARTICLES.map((art) => (
          <article
            key={art.slug}
            id={art.slug}
            className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4"
          >
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#9A6B1F] font-semibold">
              <span className="px-3 py-1 rounded-full bg-[#E6C47B]/15 border border-[#9A6B1F]/25">
                {art.category}
              </span>
              <span className="inline-flex items-center gap-1 text-[#2B050B]/65 font-normal">
                <Calendar className="w-3.5 h-3.5" />
                {art.date}
              </span>
              <span className="inline-flex items-center gap-1 text-[#2B050B]/65 font-normal">
                <Clock className="w-3.5 h-3.5" />
                {art.readTime}
              </span>
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B050B] leading-snug">
              {art.title}
            </h2>
            <p className="text-sm sm:text-base font-medium text-[#9A6B1F]">{art.excerpt}</p>
            <div className="space-y-3 text-sm sm:text-base text-[#2B050B]/80 leading-relaxed">
              {art.body.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </article>
        ))}
      </div>

      <section className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.2em] text-[#9A6B1F] font-semibold flex items-center gap-1.5">
            <ChefHat className="w-4 h-4" />
            Visit Us Today · {config.restaurant.hours}
          </p>
          <p className="text-sm text-[#2B050B]/80 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#9A6B1F] shrink-0" />
            {config.restaurant.address}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold gold-btn"
          >
            <span>Explore Menu</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/reservations"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold liquid-glass-btn text-[#2B050B]"
          >
            <span>Book a Table</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
