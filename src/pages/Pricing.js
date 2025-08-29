import PlanCard from '../components/PlanCard';

export default function Pricing(){
  return (
    <section className="max-w-6xl mx-auto px-4 py-16">
      <h2 className="text-3xl font-extrabold mb-8">Pricing</h2>
      <div className="grid md:grid-cols-3 gap-6">
        <PlanCard name="Starter"  price="$0"     features={["5 emails/day","1 template","Community support"]} to="/register?plan=Starter" />
        <PlanCard name="Growth"   price="$19/mo" features={["100 emails/day","20 templates","Email support"]}   to="/register?plan=Growth" />
        <PlanCard name="Business" price="$49/mo" features={["Unlimited emails","100 templates","Priority support"]} to="/register?plan=Business" />
      </div>

      <div className="mt-12 bg-white rounded-2xl border p-6">
        <h3 className="text-xl font-bold mb-4">Compare plans</h3>
        <div className="grid grid-cols-4 gap-4 text-sm">
          <div></div><div>Starter</div><div>Growth</div><div>Business</div>
          <div>Daily emails</div><div>5</div><div>100</div><div>Unlimited</div>
          <div>Templates</div><div>1</div><div>20</div><div>100</div>
          <div>Support</div><div>Community</div><div>Email</div><div>Priority</div>
        </div>
      </div>
    </section>
  );
}
