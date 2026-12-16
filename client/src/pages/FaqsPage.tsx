import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const FAQS = [
  {
    q: 'What are Six Seasons Restaurant’s opening hours?',
    a: 'We are open every single day of the week from 11:00 AM to 11:00 PM — serving lunch, afternoon coffee & snacks, dinner, and family gatherings.',
  },
  {
    q: 'Where exactly is Six Seasons located in Dhanmondi?',
    a: 'You can find us at Level-5, Concord Lily Heights, Plot-8, Road-16 (Old-27), Dhanmondi, Dhaka-1209 — easily accessible from Dhanmondi Old-27 with lift access to Level-5.',
  },
  {
    q: 'Do you add any service charge on dine-in bills?',
    a: 'No! Six Seasons charges ZERO Service Charge. Only the standard 5% VAT is applicable on menu prices.',
  },
  {
    q: 'What cuisines do you serve besides Chinese?',
    a: 'Alongside our signature Chinese sizzlers, fried rice, chop suey, and chow mein, our Executive Chef curates authentic Thai, Korean & Japanese (Ramen, Gochujang, Teriyaki), Continental steaks & pastas, Charcoal Kababs, and a full Fresh Juice, Ice Cream Parlor, Dessert & Coffee Corner.',
  },
  {
    q: 'How does online ordering with Foodpanda and Pathao Food work on this website?',
    a: 'You can add dishes directly to your basket on our site and check out using Direct Six Seasons Delivery/Pickup right away. We also built ready-to-connect Foodpanda and Pathao Food API dispatch adapters — once partner API keys are added in settings, orders can dispatch straight to those channels too.',
  },
  {
    q: 'Is Six Seasons suitable for families with children and corporate events?',
    a: 'Yes! The entire venue is 100% non-smoking with a cheerful Kids Play Corner next to our coffee lounge. We also host private family parties, buffet events, and full outside corporate catering.',
  },
  {
    q: 'Can I book a table or customize a group platter ahead of time?',
    a: 'Absolutely. Use our online Table Reservations page for parties of 1 to 120 guests (including our Six Seasons Special Platter for 8 Persons), or call our hotlines at +88 01348 285961 / +88 01348 293512.',
  },
];

export function FaqsPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 max-w-4xl mx-auto space-y-10">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
          <HelpCircle className="w-4 h-4" />
          <span>Guest Guide</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#2B050B]">
          Frequently Asked Questions
        </h1>
        <p className="text-sm sm:text-base text-[#2B050B]/70 max-w-2xl mx-auto">
          Everything you need to know about dining, VAT &amp; zero service charge, kids play zone, catering, and online ordering at Six Seasons Dhanmondi.
        </p>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className="glass-panel rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full px-6 py-5 text-left flex items-center justify-between gap-4"
              >
                <span className="font-serif text-xl sm:text-2xl font-semibold text-[#2B050B]">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-[#9A6B1F] shrink-0 transition-transform duration-300 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <p className="px-6 pb-5 text-sm sm:text-base text-[#2B050B]/75 leading-relaxed border-t border-[#E6C47B]/15 pt-4">
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8 text-center space-y-3">
        <h2 className="font-serif text-2xl font-bold text-[#9A6B1F]">
          Still have a question or catering request?
        </h2>
        <p className="text-sm text-[#2B050B]/75">
          Send us a message or leave your dining feedback directly on our Contact &amp; Reviews page.
        </p>
        <Link
          to="/contact"
          className="inline-block px-6 py-3 rounded-xl text-sm font-semibold gold-btn mt-1"
        >
          Contact &amp; Leave Review
        </Link>
      </div>
    </div>
  );
}
