export function AmbientBackdrop() {
  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Rich, luminous royal maroon canvas (vibrant & warm, never dull black) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 60% at 50% 0%, #6d1629 0%, #3d0914 55%, #24040b 100%)',
        }}
      />

      {/* Soft static golden & crimson aurora — zero animation loop, zero SVG filter lag */}
      <div
        className="absolute -top-36 right-[-6%] h-[34rem] w-[34rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(230,196,123,0.24) 0%, rgba(201,154,73,0.10) 45%, transparent 70%)',
        }}
      />
      <div
        className="absolute top-[36%] left-[-10%] h-[30rem] w-[30rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(168,44,68,0.34) 0%, rgba(105,20,38,0.14) 48%, transparent 72%)',
        }}
      />
      <div
        className="absolute bottom-[-14%] right-[16%] h-[28rem] w-[28rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(230,196,123,0.18) 0%, transparent 68%)',
        }}
      />
    </div>
  );
}
