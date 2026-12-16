import { serializeJsonLd } from '@/lib/json-ld';

/** 渲染 JSON-LD 结构化数据（支持单个对象或对象数组，数组渲染为 @graph） */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const payload = Array.isArray(data)
    ? { '@context': 'https://schema.org', '@graph': data.map(stripContext) }
    : data;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(payload) }}
    />
  );
}

function stripContext(item: Record<string, unknown>): Record<string, unknown> {
  const { '@context': _omit, ...rest } = item;
  return rest;
}
