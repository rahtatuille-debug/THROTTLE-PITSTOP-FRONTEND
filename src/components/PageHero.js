export default function PageHero({ eyebrow, title, children }) {
  return (
    <header className="border-b border-grey-700 bg-brand-black">
      <div className="site-container py-10 sm:py-16">
        {eyebrow && <p className="eyebrow mb-3 text-brand-orange">{eyebrow}</p>}
        <h1 className="text-h1 text-brand-orange">{title}</h1>
        {children && <div className="mt-4 max-w-prose text-grey-secondary">{children}</div>}
      </div>
    </header>
  );
}
