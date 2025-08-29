export default function Footer() {
  return (
    <footer className="border-t border-slate/20 bg-cloud">
      <div className="max-w-6xl mx-auto px-4 py-6 text-sm text-slate">
        © {new Date().getFullYear()} ThankYouNote. Built for makers.
      </div>
    </footer>
  );
}
