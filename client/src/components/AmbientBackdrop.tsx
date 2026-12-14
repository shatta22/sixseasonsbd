export function AmbientBackdrop() {
  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Crisp Architectural Deep Maroon Canvas */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 55% at 50% 0%, var(--ss-bg-primary) 0%, var(--ss-bg-deep) 78%)',
        }}
      />

      {/* Subtle Hairline Architectural Grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--ss-gold-primary) 1px, transparent 1px), linear-gradient(to bottom, var(--ss-gold-primary) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />
    </div>
  );
}
