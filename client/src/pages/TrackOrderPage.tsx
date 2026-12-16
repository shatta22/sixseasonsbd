import { useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { OrderTrackerCard } from '../components/OrderTrackerCard';

export function TrackOrderPage() {
  const { orderCode = '' } = useParams();
  const [searchParams] = useSearchParams();
  const paymentCallbackStatus = searchParams.get('payment') || '';
  const navigate = useNavigate();
  const [input, setInput] = useState(orderCode);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    navigate(`/track/${encodeURIComponent(input.trim().toUpperCase())}`);
  };

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <p className="text-xs uppercase tracking-[0.25em] text-[#9A6B1F] font-semibold">
          Real-Time Kitchen Sync
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#2B050B]">
          Live Order Tracker
        </h1>
        <p className="text-sm text-[#2B050B]/70">
          Enter your order code (e.g. <code className="text-[#9A6B1F]">SS-XXXXXX</code>) to watch live updates from our kitchen.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 max-w-md mx-auto">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value.toUpperCase())}
          placeholder="Order code (e.g. SS-7KBD32)"
          className="flex-1 px-4 py-3 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-sm text-[#2B050B] focus:outline-none focus:border-[#E6C47B]"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl text-sm font-semibold gold-btn"
        >
          <Search className="w-4 h-4" />
          <span>Track</span>
        </button>
      </form>

      {orderCode && (
        <OrderTrackerCard
          orderCode={orderCode}
          paymentCallbackStatus={paymentCallbackStatus}
        />
      )}
    </div>
  );
}
