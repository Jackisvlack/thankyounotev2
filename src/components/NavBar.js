import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../slices/authSlice.js';

export default function NavBar() {
    const { user, logout } = useAuth();
    return (
    <header className="sticky top-0 z-40 bg-cloud/80 backdrop-blur border-b border-slate/20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            {(!user) ? (
                <Link to="/" className="font-extrabold text-xl tracking-tight">Thank<span className="text-peach">You</span>Note</Link>
            ) : null}
            {(!user) ? (
                <nav className="hidden md:flex gap-6 text-slate">
                    <NavLink to="/features">Features</NavLink>
                    <NavLink to="/pricing">Pricing</NavLink>
                    <NavLink to="/contact">Contact</NavLink>
                </nav>
            ) : (<Link to="/" className="font-extrabold text-xl tracking-tight"><span className="text-peach"></span></Link>) }
            <div className="flex gap-3 content-end">
                {!user ? (
                <>
                    <Link to="/login" className="px-4 py-2 rounded-xl border">Log in</Link>
                    <Link to="/register" className="px-4 py-2 rounded-xl bg-peach text-ink font-semibold">Get Started</Link>
                </>
                ) : (
                <>
                    <Link to="/thankyounote" className="px-4 py-2 rounded-xl bg-mint text-ink font-semibold">App</Link>
                    <button onClick={logout} className="px-4 py-2 rounded-xl border">Logout</button>
                </>
                )}
            </div>
        </div>
    </header>
    );
}