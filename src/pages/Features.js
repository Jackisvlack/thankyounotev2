export default function Features(){
  const feats = [
    { t: 'Automatic sending', d: 'Emails go out as soon as orders are paid via Etsy webhooks.' },
    { t: 'Beautiful templates', d: 'Use our editor and dynamic tokens to personalize every message.' },
    { t: 'Plan limits', d: 'Starter (5/day), Growth (100/day), Business (unlimited).' },
    { t: 'Secure by default', d: 'Hashed passwords, HttpOnly cookies, rate limiting, and more.' },
    { t: 'Stripe billing', d: 'Upgrade or downgrade anytime.' }
  ];
  return (
    <section className="max-w-6xl mx-auto px-4 py-16">
      <h2 className="text-3xl font-extrabold mb-8">Features</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {feats.map((f,i)=> (
          <div key={i} className="p-6 bg-white rounded-2xl border shadow-sm">
            <div className="text-2xl font-bold mb-2">{f.t}</div>
            <p className="text-slate">{f.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
