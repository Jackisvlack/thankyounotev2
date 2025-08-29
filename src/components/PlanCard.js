import { Link } from 'react-router-dom';

export default function PlanCard({ name, price, features, to }) {
  return (
    <div className="rounded-2xl p-6 bg-white shadow-sm border hover:shadow-md transition">
      <h3 className="text-xl font-bold mb-1">{name}</h3>
      <p className="text-3xl font-extrabold mb-4">{price}</p>
      <ul className="space-y-2 mb-6 text-slate">
        {features.map((f,i)=>(<li key={i}>• {f}</li>))}
      </ul>
      <Link to={to} className="block text-center px-4 py-2 rounded-xl bg-peach font-semibold">
        Choose {name}
      </Link>
    </div>
  );
}
