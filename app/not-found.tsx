import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="missing">
      <h1>This page doesn&apos;t exist</h1>
      <p>The page may have moved, or the address has a typo.</p>
      <Link className="button" href="/">Go to the home page</Link>
    </main>
  );
}
