import { Link } from 'react-router-dom';
export default function NotFound(){
  return (
    <div className="max-w-3xl mx-auto px-4 py-24 text-center">
      <h1 className="text-5xl font-extrabold mb-4">404</h1>
      <p className="text-slate mb-6">That page wandered off.</p>
      <Link className="px-4 py-2 rounded-xl bg-peach" to="/">Go home</Link>
    </div>
  );
}
