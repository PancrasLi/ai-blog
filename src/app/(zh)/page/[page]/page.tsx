import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { BlogIndex } from '@/components/blog-index';
import { getTotalPages } from '@/lib/posts';

interface Props {
  params: Promise<{ page: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  const totalPages = getTotalPages();
  return Array.from({ length: totalPages }, (_, i) => ({ page: String(i + 1) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  const pageNum = Number(page);
  return {
    title: pageNum > 1 ? `第 ${pageNum} 页 - inig.ai` : 'inig.ai - AI 智能体学习平台',
    alternates: {
      canonical: pageNum <= 1 ? '/' : `/page/${pageNum}`,
    },
  };
}

export default async function PageN({ params }: Props) {
  const { page } = await params;
  const pageNum = Number(page);
  if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > getTotalPages()) {
    notFound();
  }

  return (
    <div className="space-y-0">
      <section className="pt-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          返回首页
        </Link>
      </section>
      <BlogIndex currentPage={pageNum} />
    </div>
  );
}
