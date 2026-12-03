/**
 * Renders a JSON-LD <script> block. `<` is escaped so content can never break
 * out of the script tag (per the Next.js JSON-LD guide).
 */
export default function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
