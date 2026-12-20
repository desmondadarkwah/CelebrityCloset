import { getProducts } from '@/lib/products';
import { ProductCard } from './ProductCard';
import { SortSelect } from './SortSelect';

type Props = {
  query: Record<string, string | number | undefined>;
  sort: string;
};

export async function ProductListing({ query, sort }: Props) {
  const { data: products, pagination } = await getProducts({ limit: 24, ...query, sort });
  const total = pagination?.total ?? products.length;

  return (
    <>
      <div className="mt-8 flex items-center justify-between border-b border-line pb-4">
        <p className="text-sm text-muted">
          {total} {total === 1 ? 'item' : 'items'}
        </p>
        <SortSelect current={sort} />
      </div>

      {products.length === 0 ? (
        <p className="py-20 text-center text-muted">No products here yet. Check back soon.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </>
  );
}