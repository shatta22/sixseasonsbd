export function AmbientBackdrop() {
  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Crisp architectural deep-maroon canvas */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 55% at 50% 0%, var(--ss-bg-primary) 0%, var(--ss-bg-deep) 78%)',
        }}
      />

      {/* Soft static aurora — gives the glass blur something to refract.
          Pure radial gradients: no canvas, no animation loop, no jank. */}
      <div
        className="absolute -top-40 right-[-8%] h-[34rem] w-[34rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(230,196,123,0.20) 0%, rgba(201,154,73,0.08) 45%, transparent 70%)',
        }}
      />
      <div
        className="absolute top-[38%] left-[-12%] h-[30rem] w-[30rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(150,44,62,0.26) 0%, rgba(90,18,32,0.10) 48%, transparent 72%)',
        }}
      />
      <div
        className="absolute bottom-[-18%] right-[16%] h-[26rem] w-[26rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(201,154,73,0.13) 0%, transparent 68%)',
        }}
      />

      {/* Film grain texture (static tile) */}
      <div className="film-grain" aria-hidden="true" />

      {/* Subtle hairline architectural grid */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--ss-gold-primary) 1px, transparent 1px), linear-gradient(to bottom, var(--ss-gold-primary) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />
    </div>
  );
}
