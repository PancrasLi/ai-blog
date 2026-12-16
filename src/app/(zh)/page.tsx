import type { Metadata } from 'next';
import { BlogIndex } from '@/components/blog-index';
import { Hero } from '@/components/hero';
import { getAllTags, getPosts } from '@/lib/posts';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
    languages: {
      'zh-CN': '/',
      en: '/en',
      'x-default': '/',
    },
  },
};

export default function Home() {
  const posts = getPosts();
  const tags = getAllTags();
  const learningDays = new Set(posts.map((p) => p.metadata.date)).size;

  return (
    <div className="space-y-0">
      <Hero
        postCount={posts.length}
        tagCount={tags.length}
        dayCount={learningDays}
        tags={tags.slice(0, 8)}
      />

      <BlogIndex currentPage={1} />
    </div>
  );
}
