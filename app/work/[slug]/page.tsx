import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BackToTop from "@/components/BackToTop";
import CaseStudy from "@/components/CaseStudy";
import { ContactProvider } from "@/components/ContactContext";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import IconSprite from "@/components/IconSprite";
import Motion from "@/components/Motion";
import Nav from "@/components/Nav";
import { CASE_STUDIES, caseBySlug } from "@/data/work";
import { SITE, SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return CASE_STUDIES.map((project) => ({ slug: project.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const project = caseBySlug(params.slug);
  if (!project) return { title: "Case study" };
  const title = `${project.name} case study`;
  const description = `${project.headline} ${project.does[0]}`;
  const url = `${SITE_URL}/work/${project.slug}`;
  return {
    title,
    description,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      type: "article",
      title: `${title} | ${SITE.name}`,
      description,
      url,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE.name}`,
      description,
    },
  };
}

export default function WorkCasePage({ params }: { params: { slug: string } }) {
  const project = caseBySlug(params.slug);
  if (!project) notFound();

  return (
    <ContactProvider>
      <IconSprite />
      <Nav />
      <main id="main" className="container case-page-wrap">
        <CaseStudy project={project} />
      </main>
      <Contact />
      <Footer />
      <BackToTop />
      <Motion />
    </ContactProvider>
  );
}
