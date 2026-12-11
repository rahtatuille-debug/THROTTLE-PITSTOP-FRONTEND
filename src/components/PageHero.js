export default function PageHero({ eyebrow, title, children }) {
  return (
    <header className="border-b border-throttle-line bg-throttle-cream">
      <div className="site-container py-10 sm:py-16">
        {eyebrow && <p className="eyebrow mb-3 text-throttle-grey">{eyebrow}</p>}
        <h1 className="text-h1">{title}</h1>
        {children && <div className="mt-4 max-w-prose text-throttle-grey">{children}</div>}
      </div>
    </header>
  );
}
