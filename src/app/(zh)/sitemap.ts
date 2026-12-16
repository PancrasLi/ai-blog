import type { MetadataRoute } from 'next';
import { getAllTags, getPosts, getTotalPages } from '@/lib/posts';
import { getPostsByTopic, getTopics } from '@/lib/topics';
import { getGames } from '@/lib/games';
import {
  getEnPosts,
  getEnPostsByTopic,
  getEnTopics,
  hasEnTranslation,
} from '@/lib/en-posts';

export const dynamic = 'force-static';

const BASE_URL = 'https://blog.inig.ai';

function enTopicLatestDate(topicSlug: string): string | undefined {
  return getEnPostsByTopic(topicSlug)
    .map((post) => post.metadata.updated || post.metadata.date)
    .sort()
    .pop();
}

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const totalPages = getTotalPages();
  const latestDate = posts[0]?.metadata.date;

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => {
    const zhUrl = `${BASE_URL}/posts/${post.slug}`;
    const translated = hasEnTranslation(post.slug);
    return {
      url: zhUrl,
      lastModified: new Date(post.metadata.updated || post.metadata.date),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
      ...(translated
        ? {
            alternates: {
              languages: {
                'zh-CN': zhUrl,
                en: `${BASE_URL}/en/posts/${post.slug}`,
              },
            },
          }
        : {}),
    };
  });

  const enPosts = getEnPosts();
  const enPostEntries: MetadataRoute.Sitemap = enPosts.map((post) => {
    const enUrl = `${BASE_URL}/en/posts/${post.slug}`;
    const zhUrl = `${BASE_URL}/posts/${post.slug}`;
    return {
      url: enUrl,
      lastModified: new Date(post.metadata.updated || post.metadata.date),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
      alternates: {
        languages: {
          'zh-CN': zhUrl,
          en: enUrl,
        },
      },
    };
  });

  const enTopicEntries: MetadataRoute.Sitemap = getEnTopics().map((topic) => {
    const latest = enTopicLatestDate(topic.slug);
    return {
      url: `${BASE_URL}/en/topics/${topic.slug}`,
      ...(latest ? { lastModified: new Date(latest) } : {}),
      changeFrequency: 'weekly' as const,
      priority: 0.5,
      alternates: {
        languages: {
          'zh-CN': `${BASE_URL}/topics/${topic.slug}`,
          en: `${BASE_URL}/en/topics/${topic.slug}`,
        },
      },
    };
  });

  const paginationEntries: MetadataRoute.Sitemap = Array.from(
    { length: Math.max(0, totalPages - 1) },
    (_, i) => ({
      url: `${BASE_URL}/page/${i + 2}`,
      ...(latestDate ? { lastModified: new Date(latestDate) } : {}),
      changeFrequency: 'daily' as const,
      priority: 0.6,
    })
  );

  const topicEntries: MetadataRoute.Sitemap = getTopics().map((topic) => {
    const topicPosts = getPostsByTopic(topic.slug);
    const latest = topicPosts
      .map((post) => post.metadata.updated || post.metadata.date)
      .sort()
      .pop();
    return {
      url: `${BASE_URL}/topics/${topic.slug}`,
      ...(latest ? { lastModified: new Date(latest) } : {}),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    };
  });

  const gameEntries: MetadataRoute.Sitemap = getGames().map((game) => ({
    url: `${BASE_URL}/entertainment/${game.id}`,
    ...(game.date ? { lastModified: new Date(game.date) } : {}),
    changeFrequency: 'monthly' as const,
    priority: 0.4,
  }));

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
      url: `${BASE_URL}/topics`,
      ...(latestDate ? { lastModified: new Date(latestDate) } : {}),
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    ...topicEntries,
    ...enPostEntries,
    {
      url: `${BASE_URL}/en`,
      ...(enPosts[0]
        ? { lastModified: new Date(enPosts[0].metadata.updated || enPosts[0].metadata.date) }
        : {}),
      changeFrequency: 'weekly',
      priority: 0.8,
      alternates: {
        languages: {
          en: `${BASE_URL}/en`,
          'zh-CN': BASE_URL,
        },
      },
    },
    {
      url: `${BASE_URL}/en/topics`,
      ...(enPosts[0]
        ? { lastModified: new Date(enPosts[0].metadata.updated || enPosts[0].metadata.date) }
        : {}),
      changeFrequency: 'weekly',
      priority: 0.5,
      alternates: {
        languages: {
          en: `${BASE_URL}/en/topics`,
          'zh-CN': `${BASE_URL}/topics`,
        },
      },
    },
    ...enTopicEntries,
    ...gameEntries,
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
