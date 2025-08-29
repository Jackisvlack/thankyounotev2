import { useState } from 'react';
import { useLocation, useHistory } from 'react-router-dom';
import { useAuth } from '../slices/authSlice.js';

export default function Login(){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const { login } = useAuth();
  const loc = useLocation();
  const nav = useHistory();
  const submit = async (e)=>{ e.preventDefault(); await login(email,password); nav.push(loc.state?.from?.pathname || '/thankyounote'); };
  return (
    <section className="max-w-md mx-auto px-4 py-16">
      <h2 className="text-3xl font-extrabold mb-6">Log in</h2>
      <form onSubmit={submit} className="bg-white rounded-2xl border p-6 space-y-4">
        <input className="w-full border rounded-xl p-3" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input type="password" className="w-full border rounded-xl p-3" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="px-4 py-2 rounded-xl bg-peach font-semibold">Login</button>
      </form>
    </section>
  );
}
