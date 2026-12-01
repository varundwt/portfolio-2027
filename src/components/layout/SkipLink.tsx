/** First focusable element on the page. */
export function SkipLink() {
  return (
    <a
      href="#main"
      onClick={(e) => {
        e.preventDefault();
        const main = document.getElementById("main");
        main?.focus({ preventScroll: true });
        main?.scrollIntoView();
      }}
      className="fixed left-4 top-4 z-[300] -translate-y-24 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-transform focus:translate-y-0"
    >
      Skip to content
    </a>
  );
}
