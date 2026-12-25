import Link from "next/link";

export default function CaseNotFound() {
  return (
    <main id="main" className="container case-page-wrap">
      <h1>Case study not found</h1>
      <p>
        <Link href="/#work">Back to the work</Link>
      </p>
    </main>
  );
}
