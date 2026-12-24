import PreviewClient from './PreviewClient';

export const dynamic = 'force-dynamic';

export default function CityHubPreview({ params }) {
  return <PreviewClient slug={params.slug} />;
}
