import { Link } from 'react-router-dom';

export default function Landing(){
  return (
    <section className="bg-gradient-to-b from-cloud to-sand">
      <div className="max-w-6xl mx-auto px-4 py-20 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h1 className="text-5xl font-extrabold leading-tight">Auto thank‑you emails for your <span className="text-peach">Etsy</span> shop</h1>
          <p className="mt-4 text-lg text-slate">Delight customers the moment an order is paid. Create gorgeous templates, set it once, and we’ll do the rest.</p>
          <div className="mt-8 flex gap-4">
            <Link to="/register" className="px-6 py-3 rounded-2xl bg-peach font-bold">Get Started</Link>
            <Link to="/features" className="px-6 py-3 rounded-2xl border">See Features</Link>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-6 text-center">
            <div className="p-4 rounded-xl bg-white shadow">5/day free</div>
            <div className="p-4 rounded-xl bg-white shadow">Templates with tokens</div>
            <div className="p-4 rounded-xl bg-white shadow">Stripe billing</div>
          </div>
        </div>
        <div className="bg-white rounded-3xl p-6 shadow-lg border rotate-1">
          <div className="h-64 bg-cloud rounded-2xl flex items-center justify-center text-slate">Illustration / preview</div>
        </div>
      </div>
    </section>
  );
}
