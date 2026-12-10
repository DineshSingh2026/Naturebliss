import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { POLICIES } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: POLICIES[slug]?.title, alternates: { canonical: `/policies/${slug}` } };
}

export default async function Policy({ params }: Props) {
  const policy = POLICIES[(await params).slug];
  if (!policy) notFound();
  return (
    <article className="wrap max-w-3xl py-12">
      <h1 className="mb-6 text-4xl">{policy.title}</h1>
      {policy.body.map((t) => <p key={t} className="mb-4 leading-relaxed text-ink/80">{t}</p>)}
    </article>
  );
}
