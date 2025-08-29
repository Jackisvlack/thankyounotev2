export default function TemplateCard({ t, onSelect, onEdit, onDelete, selected }) {
  return (
    <div className={`rounded-xl border p-4 bg-white ${selected ? 'ring-2 ring-mint' : ''}`}>
      <div className="flex items-center justify-between">
        <h4 className="font-semibold">{t.name}</h4>
        {selected && <span className="text-xs px-2 py-1 rounded bg-mint/20">Selected</span>}
      </div>
      <p className="text-sm text-slate mt-1 line-clamp-2">{t.subject}</p>
      <div className="mt-3 flex gap-2">
        <button className="px-3 py-1 rounded border" onClick={()=>onEdit(t)}>Edit</button>
        <button className="px-3 py-1 rounded border" onClick={()=>onDelete(t)}>Delete</button>
        <button className="px-3 py-1 rounded bg-mint" onClick={()=>onSelect(t)}>Use</button>
      </div>
    </div>
  );
}
