import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/axios';
import TemplateCard from '../components/TemplateCard';

export default function Dashboard(){
  const [list, setList] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [stats, setStats] = useState({ sentToday: 0, dailyLimit: 0 });

  const load = async () => {
    const t = await api.get('/api/templates');
    setList(t.data.list);
    const s = await api.get('/api/stats/daily');
    setStats(s.data);
    const sel = await api.get('/api/templates/selected');
    setSelectedId(sel.data.selectedTemplateId);
  };

  useEffect(()=>{ load(); },[]);

  const onSelect = async (t) => { await api.post('/api/templates/select/'+t._id); setSelectedId(t._id); };
  const onEdit = (t) => { window.location = `/thankyounote/create?id=${t._id}`; };
  const onDelete = async (t) => { await api.delete('/api/templates/'+t._id); load(); };

  const limitLabel = stats.dailyLimit === -1 ? 'Unlimited' : stats.dailyLimit;

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-extrabold">Your Thank‑You Notes</h2>
        <Link to="/thankyounote/create" className="px-4 py-2 rounded-xl bg-mint font-semibold">New template</Link>
      </div>

      <div className="mb-6 p-4 bg-white rounded-2xl border flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>Today: <strong>{stats.sentToday}</strong> / <strong>{limitLabel}</strong> emails</div>
        <div>Selected template: {selectedId ? <span className="font-mono text-sm">{selectedId}</span> : 'None'}</div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {list.map(t => (
          <TemplateCard
            key={t._id}
            t={t}
            onSelect={onSelect}
            onEdit={onEdit}
            onDelete={onDelete}
            selected={selectedId===t._id}
          />
        ))}
        {list.length===0 && (
          <div className="p-6 bg-cloud rounded-2xl border text-slate">No templates yet. Create your first!</div>
        )}
      </div>

      <div className="mt-12 p-6 bg-white rounded-2xl border">
        <h3 className="text-xl font-bold mb-2">Connect your Etsy shop</h3>
        <p className="text-slate mb-4">Connect so we can send your thank‑you emails automatically when orders are paid.</p>
        <button
          onClick={async()=>{
            const {data}=await api.get('/etsy/connect');
            window.location = data.url;
          }}
          className="px-4 py-2 rounded-xl bg-peach font-semibold"
        >
          Connect Etsy
        </button>
      </div>
    </section>
  );
}
