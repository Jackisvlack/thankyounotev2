import { useState } from 'react';
// import { api } from '../api/axios';

export default function Contact(){
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [ok,setOk]=useState(false);
//   const submit = async (e)=>{ e.preventDefault(); const {data}=await api.post('/contact', form); if(data.ok) setOk(true); };
  return (
    <section className="max-w-3xl mx-auto px-4 py-16">
      <h2 className="text-3xl font-extrabold mb-6">Contact</h2>
      {!ok ? (
        <form /*onSubmit={submit}*/ className="bg-white rounded-2xl border p-6 space-y-4">
          <input className="w-full border rounded-xl p-3" placeholder="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} />
          <input className="w-full border rounded-xl p-3" placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} />
          <textarea className="w-full border rounded-xl p-3" rows="6" placeholder="Message" value={form.message} onChange={e=>setForm({...form, message:e.target.value})} />
          <button className="px-4 py-2 rounded-xl bg-peach font-semibold">Send</button>
        </form>
      ) : (
        <div className="p-6 bg-mint/20 rounded-2xl">Thanks! We'll get back to you shortly.</div>
      )}
    </section>
  );
}
