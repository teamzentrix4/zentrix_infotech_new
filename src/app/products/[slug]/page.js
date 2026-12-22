import Link from 'next/link';
import { notFound } from 'next/navigation';
import { managedCollection, metadataFromRecord } from '@/lib/managedContent';

async function productBySlug(slug) {
  const products = await managedCollection('app/products/page', 'productsList');
  return products.find(product => product.id === slug);
}

export async function generateMetadata({ params }) {
  const product = await productBySlug(params?.slug);
  return product ? metadataFromRecord(product, 'Zentrix Infotech Products') : {};
}

export default async function ProductDetailPage({ params }) {
  const product = await productBySlug(params?.slug);
  if (!product) notFound();

  return <main className="relative z-10 mx-auto flex w-11/12 max-w-6xl flex-col gap-8 py-12 text-textHeading sm:py-20">
    <Link href="/products" className="font-semibold text-navTextHover">← All products</Link>
    <div className="grid gap-8 rounded-3xl border border-border bg-cardBg p-5 shadow-xl sm:p-10 lg:grid-cols-2 lg:items-center">
      <img src={product.image} alt={product.title} className="w-full rounded-2xl border border-border object-cover" />
      <section>
        <p className="mb-3 inline-flex rounded-full border border-border px-3 py-1 text-sm text-navTextHover">{product.badge}</p>
        <h1 className="text-3xl font-bold sm:text-5xl">{product.title}</h1>
        <p className="mt-5 leading-relaxed text-textDescription">{product.description}</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">{(product.features || []).map(feature => <li key={feature} className="rounded-xl border border-border px-4 py-3">✓ {feature}</li>)}</ul>
        {product.liveUrl && <a href={product.liveUrl} target={product.isExternal ? '_blank' : undefined} rel={product.isExternal ? 'noopener noreferrer' : undefined} className="mt-8 inline-flex rounded-xl bg-navTextHover px-6 py-3 font-semibold text-white">{product.buttonText || `Explore ${product.title}`}</a>}
      </section>
    </div>
  </main>;
}
