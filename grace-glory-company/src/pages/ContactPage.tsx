import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2, Send, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { ContactForm } from '../components/forms/ContactForm';
import { CONTACT_INFO, SERVICES } from '../constants';

gsap.registerPlugin(ScrollTrigger);

const splitText = (text: string) => {
  return text.split(' ').map((word, i) => (
    <span key={i} className="word">
      <span className="word-inner">{word}</span>
      {i !== text.split(' ').length - 1 && '\u00A0'}
    </span>
  ));
};

export const ContactPage: React.FC = () => {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    // Section Reveals
    const reveals = document.querySelectorAll('[data-animate]');
    reveals.forEach((el) => {
      gsap.fromTo(el, 
        { opacity: 0, y: 60 },
        { 
          opacity: 1, 
          y: 0, 
          duration: 0.9,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          }
        }
      );
    });
  }, []);

  return (
    <div className="relative pt-20">
      <div className="noise-overlay" />

      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-[60vh] flex flex-col justify-center px-6 overflow-hidden clear-both z-10">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-brand/30 rounded-full blur-[120px] pointer-events-none opacity-30" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-brand/20 rounded-full blur-[100px] pointer-events-none opacity-20" />
        
        <div className="max-w-7xl mx-auto w-full relative z-10 mt-0">
          <h1 className="text-[clamp(2.8rem,10vw,11rem)] font-display font-bold leading-[0.9] tracking-tight mb-8">
            {splitText("Get In")}<br />
            <span className="text-brand">{splitText("Touch")}</span>
          </h1>
          <p className="text-xl md:text-2xl text-text-primary/60 max-w-2xl font-body" data-animate>
            Let's talk business. We respond within 2 hours during business hours.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="relative overflow-hidden clear-both z-20 py-[60px] md:py-32 px-6 bg-surface-1">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24 mt-0">
          <div data-animate>
            <h2 className="text-[clamp(1.8rem,7vw,4.5rem)] font-display font-bold mb-12">Connect With Us.</h2>
            
            <div className="space-y-12">
              {[
                { icon: Phone, label: "Call / WhatsApp", value: CONTACT_INFO.primaryPhone },
                { icon: Phone, label: "Secondary Line", value: CONTACT_INFO.secondaryPhone },
                { icon: Mail, label: "Email Us", value: CONTACT_INFO.email },
                { icon: MapPin, label: "Visit Office", value: CONTACT_INFO.location },
                { icon: Clock, label: "Business Hours", value: CONTACT_INFO.hours }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-8 group">
                  <div className="w-16 h-16 bg-surface-2 rounded-badge flex items-center justify-center text-brand border border-white/5 group-hover:bg-brand group-hover:text-white transition-all duration-500">
                    <item.icon size={28} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold block mb-1 font-display">{item.label}</span>
                    <span className="text-xl font-medium font-body">{item.value}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-24 p-12 bg-surface-2 rounded-[20px] border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand/10 blur-[40px] rounded-full" />
              <h3 className="text-2xl font-display font-bold mb-6 relative z-10">Nationwide Service</h3>
              <p className="text-text-muted font-body relative z-10">
                While our main office is in Gaborone, we provide our full range of services to clients across all districts of Botswana.
              </p>
            </div>
          </div>

          <div data-animate>
            <ContactForm />
          </div>
        </div>
      </section>

      {/* Map Placeholder */}
      <section className="relative overflow-hidden clear-both z-30 py-[60px] md:py-32 px-6 bg-bg">
        <div className="max-w-7xl mx-auto mt-0">
          <div className="h-[500px] bg-surface-1 rounded-[20px] border border-white/5 flex items-center justify-center relative overflow-hidden group" data-animate>
            <div className="absolute inset-0 opacity-20 grayscale group-hover:grayscale-0 transition-all duration-1000" 
              style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=1200&q=80)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
            <div className="relative z-10 text-center p-12 bg-bg/80 backdrop-blur-md rounded-[20px] border border-white/10 max-w-md">
              <MapPin className="mx-auto text-brand mb-4" size={48} />
              <h3 className="text-2xl font-display font-bold mb-2">Gaborone, Botswana</h3>
              <p className="text-text-muted font-body">Serving clients nationwide across all districts.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
