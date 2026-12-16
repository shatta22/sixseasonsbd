import { useMemo, useState } from 'react';
import { Check, ChefHat, Plus, Sparkles, UtensilsCrossed } from 'lucide-react';
import type { MenuItem } from '../types';
import { useCart } from '../context/CartContext';

interface ComboPlatterBuilderProps {
  items: MenuItem[];
}

export function ComboPlatterBuilder({ items }: ComboPlatterBuilderProps) {
  const { addItem, setDrawerOpen } = useCart();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [baseId, setBaseId] = useState<number | null>(null);
  const [main1Id, setMain1Id] = useState<number | null>(null);
  const [main2Id, setMain2Id] = useState<number | null>(null);
  const [drinkId, setDrinkId] = useState<number | null>(null);
  const [addedMsg, setAddedMsg] = useState('');

  const { bases, mains, drinks } = useMemo(() => {
    const avail = items.filter((i) => i.is_available !== 0);
    const basesList = avail.filter((i) =>
      /rice|fried rice|chowmein|noodle|ramen|pasta|biryani|naan/i.test(
        `${i.category} ${i.name}`
      )
    );
    const drinksList = avail.filter((i) =>
      /juice|coffee|mocktail|shake|tea|dessert|cake|ice cream|beverage/i.test(
        `${i.category} ${i.name}`
      )
    );
    const mainsList = avail.filter(
      (i) =>
        !basesList.some((b) => b.id === i.id) &&
        !drinksList.some((d) => d.id === i.id)
    );
    return {
      bases: basesList.slice(0, 12),
      mains: mainsList.slice(0, 16),
      drinks: drinksList.slice(0, 12),
    };
  }, [items]);

  const selectedBase = bases.find((b) => b.id === baseId) || bases[0];
  const selectedMain1 = mains.find((m) => m.id === main1Id) || mains[0];
  const selectedMain2 =
    mains.find((m) => m.id === main2Id) || mains[1] || mains[0];
  const selectedDrink = drinks.find((d) => d.id === drinkId) || drinks[0];

  const platterTotal =
    (selectedBase ? Number(selectedBase.price_primary) : 0) +
    (selectedMain1 ? Number(selectedMain1.price_primary) : 0) +
    (selectedMain2 ? Number(selectedMain2.price_primary) : 0) +
    (selectedDrink ? Number(selectedDrink.price_primary) : 0);

  if (bases.length === 0 || mains.length === 0 || drinks.length === 0) {
    return null;
  }

  const handleAddPlatter = () => {
    const chosen = [selectedBase, selectedMain1, selectedMain2, selectedDrink].filter(
      Boolean
    ) as MenuItem[];
    chosen.forEach((dish) => {
      addItem(dish, 'primary', 1, false);
    });
    setAddedMsg('Custom 4-dish platter added to your order!');
    setDrawerOpen(true);
    window.setTimeout(() => setAddedMsg(''), 3500);
  };

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A6B1F] font-semibold inline-flex items-center gap-1.5">
            <ChefHat className="w-3.5 h-3.5" />
            Interactive Group Dining
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B050B]">
            Build Your Own Six Seasons Platter
          </h2>
          <p className="text-xs sm:text-sm text-[#2B050B]/70">
            3-step combo builder: pick 1 Rice/Noodle Base, 2 Signature Mains, and 1 Drink or Dessert.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-5 min-h-11 rounded-2xl text-xs sm:text-sm font-semibold gold-btn shrink-0"
        >
          <UtensilsCrossed className="w-4 h-4" />
          <span>{open ? 'Hide Platter Builder' : 'Customize Platter'}</span>
        </button>
      </div>

      {open && (
        <div className="pt-3 border-t border-[#9A6B1F]/20 space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 1 as const, label: '1. Choose Base' },
              { id: 2 as const, label: '2. Choose 2 Mains' },
              { id: 3 as const, label: '3. Drink / Dessert' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  step === s.id
                    ? 'gold-btn'
                    : 'liquid-glass-btn text-[#2B050B]/80'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {bases.map((dish) => {
                const active = selectedBase?.id === dish.id;
                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => {
                      setBaseId(dish.id);
                      setStep(2);
                    }}
                    className={`text-left rounded-2xl p-3.5 border transition flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#E6C47B]/25 border-[#9A6B1F]'
                        : 'glass-panel-light border-[#9A6B1F]/20'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#2B050B] truncate">{dish.name}</p>
                      <p className="text-xs text-[#9A6B1F] font-semibold">
                        Tk. {Number(dish.price_primary).toLocaleString()}
                      </p>
                    </div>
                    {active && <Check className="w-4 h-4 text-[#9A6B1F] shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#9A6B1F] mb-2">Main Dish #1</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {mains.map((dish) => {
                    const active = selectedMain1?.id === dish.id;
                    return (
                      <button
                        key={dish.id}
                        type="button"
                        onClick={() => setMain1Id(dish.id)}
                        className={`text-left rounded-xl p-3 border text-xs transition ${
                          active
                            ? 'bg-[#E6C47B]/25 border-[#9A6B1F]'
                            : 'glass-panel-light border-[#9A6B1F]/20'
                        }`}
                      >
                        <p className="font-semibold text-[#2B050B] truncate">{dish.name}</p>
                        <p className="text-[#9A6B1F] font-semibold mt-0.5">
                          Tk. {Number(dish.price_primary).toLocaleString()}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#9A6B1F] mb-2">Main Dish #2</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {mains.map((dish) => {
                    const active = selectedMain2?.id === dish.id;
                    return (
                      <button
                        key={dish.id}
                        type="button"
                        onClick={() => {
                          setMain2Id(dish.id);
                          setStep(3);
                        }}
                        className={`text-left rounded-xl p-3 border text-xs transition ${
                          active
                            ? 'bg-[#E6C47B]/25 border-[#9A6B1F]'
                            : 'glass-panel-light border-[#9A6B1F]/20'
                        }`}
                      >
                        <p className="font-semibold text-[#2B050B] truncate">{dish.name}</p>
                        <p className="text-[#9A6B1F] font-semibold mt-0.5">
                          Tk. {Number(dish.price_primary).toLocaleString()}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {drinks.map((dish) => {
                const active = selectedDrink?.id === dish.id;
                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => setDrinkId(dish.id)}
                    className={`text-left rounded-2xl p-3.5 border transition flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#E6C47B]/25 border-[#9A6B1F]'
                        : 'glass-panel-light border-[#9A6B1F]/20'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#2B050B] truncate">{dish.name}</p>
                      <p className="text-xs text-[#9A6B1F] font-semibold">
                        Tk. {Number(dish.price_primary).toLocaleString()}
                      </p>
                    </div>
                    {active && <Check className="w-4 h-4 text-[#9A6B1F] shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          <div className="rounded-2xl p-4 bg-[#EFE4D0]/70 border border-[#9A6B1F]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 text-xs text-[#2B050B]/80">
              <p className="font-semibold text-[#2B050B]">
                Your Platter: {selectedBase?.name} + {selectedMain1?.name} + {selectedMain2?.name} +{' '}
                {selectedDrink?.name}
              </p>
              <p className="text-sm font-bold text-[#9A6B1F]">
                Combined Total: Tk. {platterTotal.toLocaleString()}
              </p>
              {addedMsg && (
                <p className="text-emerald-700 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  {addedMsg}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleAddPlatter}
              className="inline-flex items-center justify-center gap-2 px-5 min-h-11 rounded-xl text-xs sm:text-sm font-semibold gold-btn shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Platter to Order</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
