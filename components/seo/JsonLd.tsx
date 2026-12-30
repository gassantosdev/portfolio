import { serializeData } from "@/lib/seo/structured-data";

/** Dados estruturados da página, para buscadores e IAs. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeData(data) }} />;
}
