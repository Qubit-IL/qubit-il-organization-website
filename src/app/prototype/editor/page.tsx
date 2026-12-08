/**
 * PROTOTYPE (wayfinder #11) — throwaway route, never shipped: 404s in production builds.
 * /prototype/editor?doc=event|article|windows&variant=A|B|C
 */
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EditorPrototype } from "@/components/prototype/editor/EditorPrototype";
import { VARIANTS } from "@/components/prototype/editor/data";

export const metadata = { title: "Editor prototype", robots: { index: false } };

export default function Page({ searchParams }: PageProps<"/prototype/editor">) {
  if (process.env.NODE_ENV === "production") notFound();
  // searchParams is read inside Suspense, as this Next version requires.
  return (
    <Suspense>
      <Editor searchParams={searchParams} />
    </Suspense>
  );
}

async function Editor({ searchParams }: Pick<PageProps<"/prototype/editor">, "searchParams">) {
  const sp = await searchParams;
  const variant = VARIANTS.some((v) => v.key === sp.variant) ? (sp.variant as string) : "A";
  const doc = sp.doc === "article" || sp.doc === "windows" ? sp.doc : "event";
  return <EditorPrototype variant={variant} doc={doc} />;
}
