export function FloatingOrbs({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full bg-primary/30 blur-[120px] animate-float-slow" />
      <div className="absolute top-1/3 -right-32 h-[400px] w-[400px] rounded-full bg-[var(--primary-glow)]/30 blur-[120px] animate-float-slow" style={{ animationDelay: "4s" }} />
      <div className="absolute bottom-0 left-1/3 h-[450px] w-[450px] rounded-full bg-chart-2/20 blur-[120px] animate-float-slow" style={{ animationDelay: "8s" }} />
    </div>
  );
}
