import React from 'react';
import { Link } from 'react-router-dom';
import { CONTACT_INFO, SERVICES } from '../../constants';

export const Footer: React.FC = () => {
  return (
    <footer className="py-24 px-6 bg-surface-1 border-t border-white/5">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-16">
        <div className="md:col-span-4">
          <Link to="/" className="flex items-center gap-1 mb-6">
            <span className="text-3xl font-display font-bold text-brand">Grace</span>
            <span className="text-3xl font-display font-bold text-text-primary">Glory</span>
          </Link>
          <p className="text-text-muted text-lg max-w-sm font-body">
            Botswana's premier multi-service partner. Strength in Every Service.
          </p>
        </div>

        <div className="md:col-span-8 grid grid-cols-2 md:grid-cols-3 gap-12">
          <div className="space-y-6">
            <h4 className="text-xs uppercase tracking-widest text-brand font-bold font-display">Services</h4>
            <ul className="space-y-4">
              {SERVICES.slice(0, 4).map((s) => (
                <li key={s.id}>
                  <a href="#services" className="text-text-muted hover:text-brand transition-colors font-body">{s.title}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6">
            <h4 className="text-xs uppercase tracking-widest text-brand font-bold font-display">More</h4>
            <ul className="space-y-4">
              {SERVICES.slice(4).map((s) => (
                <li key={s.id}>
                  <a href="#services" className="text-text-muted hover:text-brand transition-colors font-body">{s.title}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6 col-span-2 md:col-span-1">
            <h4 className="text-xs uppercase tracking-widest text-brand font-bold font-display">Company</h4>
            <ul className="space-y-4">
              <li><Link to="/about" className="text-text-muted hover:text-brand transition-colors font-body">About Us</Link></li>
              <li><a href="#contact" className="text-text-muted hover:text-brand transition-colors font-body">Contact</a></li>
              <li><a href="#why-us" className="text-text-muted hover:text-brand transition-colors font-body">Why Us</a></li>
              <li><Link to="/login" className="text-text-muted hover:text-brand transition-colors font-body">Sign In</Link></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-24 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
        <p className="text-text-subtle text-sm font-body">
          &copy; {new Date().getFullYear()} Grace Glory Company. All rights reserved.
        </p>
        <p className="text-text-subtle text-sm font-body">
          Built by <span className="text-brand font-bold">MCKBW</span> — Excellency is the Standard.
        </p>
      </div>
    </footer>
  );
};
