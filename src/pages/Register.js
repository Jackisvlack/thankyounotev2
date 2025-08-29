import { useEffect, useMemo, useState } from 'react';
import { useLocation, useHistory } from 'react-router-dom';
import { useAuth } from '../slices/authSlice.js';
import { spripeAuth } from '../slices/stripeSlice.js';
import { api } from '../api/axios.js';

function normalizePlan(q) {
    if (!q) return '';
    const s = String(q).toLowerCase();
    if (s.startsWith('starter')) return 'Starter';
    if (s.startsWith('growth')) return 'Growth';
    if (s.startsWith('business')) return 'Business';
    return '';
}

export default function Register(){
    const loc = useLocation();
    const navigate = useHistory();
    const { register } = useAuth();
    const { stripeCheckout } = spripeAuth();
    
    const planFromQuery = useMemo(() => {
        const params = new URLSearchParams(loc.search);
        return normalizePlan(params.get('plan'));
    }, [loc.search]);
    
    const [plan, setPlan] = useState(planFromQuery) || 'Starter'; // '', 'Starter', 'Growth', 'Business'
    const [form, setForm] = useState({ name:'', email:'', password:'' });
    const [err, setErr] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    useEffect(() => { setPlan(planFromQuery); }, [planFromQuery]);
    
    const plans = [
        { key: 'Starter',  badge: 'Free',   blurb: '5 emails/day • 1 template' },
        { key: 'Growth',   badge: '$19/mo', blurb: '100 emails/day • 20 templates' },
        { key: 'Business', badge: '$49/mo', blurb: 'Unlimited emails • 100 templates' }
    ];
    
    const submit = async (e) => {
        e.preventDefault();
        setErr('');
        setIsSubmitting(true);
        
        try {
            const chosen = plan || 'Starter';
            
            if (chosen === 'Starter') {
                // Free plan: create user now
                await register({ ...form, plan: 'Starter' });
                navigate('/thankyounote');
                return;
            }
            
            // Paid plan: DO NOT create the user yet
            // Ask the server to create a checkout tied to a PendingSignup
            const { data } = await api.post('/register/checkout', {
                name: form.name,
                email: form.email,
                password: form.password, // sent to our own backend only
                plan: chosen,            // 'Growth' or 'Business'
            });
            
            // Redirect to Stripe
            window.location = data.url;
        } catch (e) {
            const msg = e?.response?.data?.error || 'Registration failed';
            setErr(msg);
        } finally {
            setIsSubmitting(false);
        }
    };
    
    
    return (
        <section className="max-w-xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-extrabold mb-2">Create your account</h2>
        <p className="text-slate mb-6">Start free, upgrade anytime.</p>
        
        <form onSubmit={submit} className="bg-white rounded-2xl border p-6 space-y-5">
        {err && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{err}</div>}
        
        <input
        className="w-full border rounded-xl p-3"
        placeholder="Name"
        value={form.name}
        onChange={e=>setForm({...form, name:e.target.value})}
        />
        <input
        className="w-full border rounded-xl p-3"
        placeholder="Email"
        value={form.email}
        onChange={e=>setForm({...form, email:e.target.value})}
        />
        <input
        type="password"
        className="w-full border rounded-xl p-3"
        placeholder="Password"
        value={form.password}
        onChange={e=>setForm({...form, password:e.target.value})}
        />
        
        {/* Plan chooser (no dot; card highlight indicates selection) */}
        <fieldset className="rounded-2xl border bg-cloud p-4">
        <div className="flex items-center justify-between mb-3">
        <legend className="font-semibold">Choose a plan</legend>
        <div className="text-xs text-slate">You can change this later</div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {plans.map(p => {
            const selected = plan === p.key;
            return (
                <label
                key={p.key}
                className={[
                    "cursor-pointer rounded-xl border p-4 bg-white transition",
                    "flex flex-col h-36 justify-between",
                    selected ? "ring-2 ring-mint border-mint bg-mint/10" : "hover:border-ink/20"
                ].join(' ')}
                >
                {/* keep real radios for a11y; visuals come from state */}
                <input
                type="radio"
                name="plan"
                value={p.key}
                checked={selected}
                onChange={()=> setPlan(p.key)}
                className="sr-only"
                />
                
                <div className="flex items-start justify-between gap-2">
                <div>
                <div className="font-semibold">{p.key}</div>
                <div className="text-xs text-slate">{p.blurb}</div>
                </div>
                <span className={[
                    "text-xs px-2 py-1 rounded-full",
                    selected ? "bg-mint text-ink" : "bg-cloud text-slate"
                ].join(' ')}>
                {p.badge}
                </span>
                </div>
                </label>
            );
        })}
        </div>
        
        <div className="mt-3 text-sm text-slate">
        Selected: <span className="font-medium">{plan || 'Starter (default)'}</span>
        </div>
        </fieldset>
        
        <button
        className="w-full px-4 py-3 rounded-xl bg-peach font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
        disabled={isSubmitting}
        >
        {isSubmitting && (
            <span className="inline-block w-4 h-4 rounded-full border-2 border-ink/40 border-t-ink animate-spin" />
        )}
        {isSubmitting ? 'Creating account…' : 'Register'}
        </button>
        </form>
        </section>
    );
}
