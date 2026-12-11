export default function AxorSpecifications({ product }) {
  const fields = [
    ["Brand", product.brand], ["Model family", product.model], ["Variant / graphic", product.series_or_variant],
    ["Helmet type", product.helmet_type], ["Shell material", product.shell_material], ["Weight stated by Axor", product.weight],
    ["Certification stated by Axor", product.safety_certification], ["Axor-listed sizes", product.available_sizes.join(", ")],
  ];
  return (
    <div className="mt-8 border-t border-throttle-line pt-8 font-body text-sm">
      <h2 className="font-display text-3xl">Specifications</h2>
      <dl className="mt-4 space-y-4">
        {fields.map(([label, value]) => <div key={label}><dt className="font-semibold">{label}</dt><dd className="mt-1 text-throttle-grey">{value}</dd></div>)}
      </dl>
      <h2 className="mt-8 font-display text-3xl">Features</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-throttle-grey">{product.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
      {product.notes.length > 0 && <details className="mt-6"><summary className="cursor-pointer font-semibold">Specification and image notes</summary><ul className="mt-3 list-disc space-y-2 pl-5 text-throttle-grey">{product.notes.map((note) => <li key={note}>{note}</li>)}</ul></details>}
      {product.shared_images.length > 0 && <details className="mt-6"><summary className="cursor-pointer font-semibold">Official size charts and technical images</summary><ul className="mt-3 space-y-2">{product.shared_images.map((image, index) => <li key={image.url}><a href={image.url} target="_blank" rel="noreferrer" className="underline underline-offset-4">{image.official_alt || image.view} {index + 1}</a></li>)}</ul></details>}
      <p className="mt-6 text-throttle-grey">Checked against <a href={product.official_product_url} target="_blank" rel="noreferrer" className="text-throttle-ink underline underline-offset-4">Axor’s official product page</a> on {product.verified_at}. UNVERIFIED means Axor’s product-specific information is missing or conflicting.</p>
    </div>
  );
}
