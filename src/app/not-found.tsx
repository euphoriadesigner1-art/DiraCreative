import Header from "@/components/Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="hero">
        <div className="container">
          <span className="eyebrow">404</span>
          <h1 className="display hero__title">
            This page has <em>moved on</em>.
          </h1>
          <a href="/" className="btn">Back to DIRA Creative</a>
        </div>
      </main>
    </>
  );
}
