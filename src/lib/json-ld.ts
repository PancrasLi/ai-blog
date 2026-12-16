/** 将 JSON-LD 对象序列化为可安全嵌入 <script> 的字符串（转义 `<` 防 XSS） */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
