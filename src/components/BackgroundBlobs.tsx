const BackgroundBlobs = () => {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
      {/* Primary purple blob - top left */}
      <div 
        className="absolute -top-[20%] -left-[15%] h-[70vh] w-[70vh] rounded-full bg-primary/15 blur-3xl animate-clay-float"
      />
      
      {/* Secondary blue blob - top right */}
      <div 
        className="absolute -top-[10%] -right-[20%] h-[60vh] w-[60vh] rounded-full bg-secondary/12 blur-3xl animate-clay-float-alt animation-delay-2000"
      />
      
      {/* Pink accent blob - bottom left */}
      <div 
        className="absolute bottom-[10%] -left-[10%] h-[50vh] w-[50vh] rounded-full bg-accent/10 blur-3xl animate-clay-breathe animation-delay-4000"
      />
      
      {/* Small purple blob - center right */}
      <div 
        className="absolute top-[40%] -right-[5%] h-[40vh] w-[40vh] rounded-full bg-primary/8 blur-3xl animate-clay-float animation-delay-6000"
      />
      
      {/* Subtle grid overlay */}
      <div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--foreground)) 1px, transparent 0)`,
          backgroundSize: '40px 40px',
        }}
      />
    </div>
  );
};

export default BackgroundBlobs;
