import ProductCard from './ProductCard';

export default function ProductGrid({ products = [], className = '' }) {
  if (products.length === 0) return null;
  return (
    <div className={`grid ${className}`}>
      {products.map((p, i) => (
        <ProductCard key={p._id || p.sku || p.code || i} product={p} index={i} />
      ))}
    </div>
  );
}
