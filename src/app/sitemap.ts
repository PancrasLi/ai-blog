import type { MetadataRoute } from 'next';
import { getAllTags, getPosts, getTotalPages } from '@/lib/posts';

export const dynamic = 'force-static';

const BASE_URL = 'https://blog.inig.ai';

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const totalPages = getTotalPages();
  const latestDate = posts[0]?.metadata.date;

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${BASE_URL}/posts/${post.slug}`,
    lastModified: new Date(post.metadata.date),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const paginationEntries: MetadataRoute.Sitemap = Array.from(
    { length: Math.max(0, totalPages - 1) },
    (_, i) => ({
      url: `${BASE_URL}/page/${i + 2}`,
      ...(latestDate ? { lastModified: new Date(latestDate) } : {}),
      changeFrequency: 'daily' as const,
      priority: 0.6,
    })
  );

  const tagEntries: MetadataRoute.Sitemap = getAllTags().map(({ tag }) => ({
    url: `${BASE_URL}/tags/${encodeURIComponent(tag)}`,
    ...(latestDate ? { lastModified: new Date(latestDate) } : {}),
    changeFrequency: 'weekly',
    priority: 0.5,
  }));

  return [
    {
      url: BASE_URL,
      ...(latestDate ? { lastModified: new Date(latestDate) } : {}),
      changeFrequency: 'daily',
      priority: 1,
    },
    ...paginationEntries,
    ...postEntries,
    {
      url: `${BASE_URL}/tags`,
      ...(latestDate ? { lastModified: new Date(latestDate) } : {}),
      changeFrequency: 'weekly',
      priority: 0.5,
    },
    ...tagEntries,
    {
      url: `${BASE_URL}/about`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/education`,
      changeFrequency: 'weekly',
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/entertainment`,
      changeFrequency: 'weekly',
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/skills`,
      changeFrequency: 'weekly',
      priority: 0.5,
    },
  ];
}
