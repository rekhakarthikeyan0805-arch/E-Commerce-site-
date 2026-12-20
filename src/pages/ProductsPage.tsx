import { ProductList } from '../components/ProductList';

export function ProductsPage() {
  return (
    <div className="pt-4">
      <ProductList
        heading="All Products"
        subtitle="Filter by category, search by keyword, or add a new item directly to the catalog."
      />
    </div>
  );
}
