import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, CheckCircle2, X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LoanForm } from '../components/forms/LoanForm';
import { ContactForm } from '../components/forms/ContactForm';
import { SERVICES, CONTACT_INFO } from '../constants';
import { Service } from '../types';

gsap.registerPlugin(ScrollTrigger);

const splitText = (text: string) => {
  return text.split(' ').map((word, i) => (
    <span key={i} className="word">
      <span className="word-inner">{word}</span>
      {i !== text.split(' ').length - 1 && '\u00A0'}
    </span>
  ));
};

const splitChars = (text: string) => {
  return text.split('').map((char, i) => (
    <span key={i} className="char inline-block will-change-transform">
      {char === ' ' ? '\u00A0' : char}
    </span>
  ));
};

const StatItem = ({ value, label }: { value: string, label: string }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const target = parseInt(value.replace(/\D/g, ''));
  const suffix = value.replace(/\d/g, '');

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        let startTime: number | null = null;
        const duration = 1800;

        const animate = (timestamp: number) => {
          if (!startTime) startTime = timestamp;
          const progress = Math.min((timestamp - startTime) / duration, 1);
          const ease = 1 - Math.pow(2, -10 * progress); // easeOutExpo
          setCount(Math.floor(ease * target));
          if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
        observer.disconnect();
      }
    }, { threshold: 0.5 });

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div ref={ref} className="flex flex-col gap-1">
      <span className="text-4xl md:text-6xl font-display font-bold text-brand">
        {count}{suffix}
      </span>
      <span className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">
        {label}
      </span>
    </div>
  );
};

export const Home: React.FC = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  useEffect(() => {
    if (selectedService) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    };
  }, [selectedService]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    // Hero Dismantling Effect
    const chars = hero.querySelectorAll('.char');
    chars.forEach((char, i) => {
      gsap.to(char, {
        x: (Math.random() - 0.5) * 400 * (i * 0.1 + 1),
        y: (Math.random() - 0.5) * 400 * (i * 0.1 + 1),
        rotation: (Math.random() - 0.5) * 180,
        opacity: 0,
        scale: 0.5,
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.5,
        },
      });
    });

    // Parallax Blobs
    gsap.to('#blob-1', {
      y: 400,
      scrollTrigger: { trigger: hero, scrub: true }
    });
    gsap.to('#blob-2', {
      y: 250,
      scrollTrigger: { trigger: hero, scrub: true }
    });
    gsap.to('#hero-grid', {
      y: 600,
      scrollTrigger: { trigger: hero, scrub: true }
    });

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

    // Sticky Panel (Desktop only)
    if (window.innerWidth >= 1024) {
      ScrollTrigger.create({
        trigger: '#services-grid',
        start: 'top 120px',
        end: 'bottom bottom',
        pin: '#services-header',
        pinSpacing: false,
      });
    }
  }, []);

  return (
    <div className="relative">
      {/* Hero Section */}
      <section ref={heroRef} id="hero" className="relative min-h-screen flex flex-col justify-center px-6 overflow-hidden bg-bg clear-both z-10">
        <div id="blob-1" className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-brand/30 rounded-full blur-[120px] pointer-events-none opacity-30" />
        <div id="blob-2" className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-brand/20 rounded-full blur-[100px] pointer-events-none opacity-20" />
        <div id="hero-grid" className="grid-texture opacity-[0.05]" />

        <div className="max-w-7xl mx-auto w-full relative z-10 pt-20 mt-0">
          <div className="flex items-center gap-4 mb-8" data-animate>
            <div className="w-12 h-[1px] bg-brand" />
            <span className="text-brand font-bold uppercase tracking-[0.4em] text-[10px] font-display">
              Est. 2024 • Gaborone, Botswana
            </span>
          </div>

          <h1 className="text-[clamp(2.8rem,10vw,11rem)] font-display font-bold leading-[0.82] tracking-[-0.04em] uppercase mb-12">
            <div className="overflow-hidden">
              <span className="inline-block">{splitChars("Grace &")}</span>
            </div>
            <div className="overflow-hidden">
              <span className="text-transparent inline-block" style={{ WebkitTextStroke: '2px var(--color-brand)' }}>
                {splitChars("Glory")}
              </span>
            </div>
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
            <div className="lg:col-span-7" data-animate>
              <p className="text-xl md:text-3xl text-text-primary/80 font-body leading-tight tracking-tight max-w-2xl">
                A multi-disciplinary powerhouse delivering <span className="text-brand italic serif">excellence</span> across eight specialized sectors. Botswana's most reliable partner.
              </p>
              <div className="mt-12 flex flex-wrap gap-6">
                <a href="#services" className="btn-primary !px-12 !py-6">
                  Our Services
                </a>
                <a href="#contact" className="btn-outline !px-12 !py-6">
                  Get a Quote
                </a>
              </div>
            </div>
            
            <div className="lg:col-span-5 lg:pl-12 border-l border-border/50" data-animate>
              <div className="space-y-8">
                <div className="flex justify-between items-end border-b border-border/30 pb-4">
                  <span className="text-[10px] uppercase tracking-widest text-text-muted font-bold font-display">Sector Coverage</span>
                  <span className="text-2xl font-display font-bold">Nationwide</span>
                </div>
                <div className="flex justify-between items-end border-b border-border/30 pb-4">
                  <span className="text-[10px] uppercase tracking-widest text-text-muted font-bold font-display">Service Count</span>
                  <span className="text-2xl font-display font-bold">08 Specialized</span>
                </div>
                <div className="flex justify-between items-end border-b border-border/30 pb-4">
                  <span className="text-[10px] uppercase tracking-widest text-text-muted font-bold font-display">Reliability Rate</span>
                  <span className="text-2xl font-display font-bold">99.9%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-12 border-t border-border pt-12" data-animate>
            <StatItem value="500+" label="Deliveries" />
            <StatItem value="100%" label="Commitment" />
            <StatItem value="24/7" label="Operations" />
            <StatItem value="BWA" label="Local Pride" />
          </div>
        </div>
      </section>

      {/* Marquee Ticker */}
      <div className="py-12 bg-brand overflow-hidden relative z-20 clear-both">
        <div className="marquee-track flex whitespace-nowrap gap-12">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex gap-12 items-center">
              {SERVICES.map((s) => (
                <div key={s.id} className="flex gap-12 items-center">
                  <span className="text-2xl font-display font-bold text-white uppercase tracking-widest">{s.title}</span>
                  <div className="w-2 h-2 bg-white rounded-full" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* CTA Strip Moved Above Services */}
      <section className="relative overflow-hidden clear-both z-30 py-[60px] md:py-24 bg-brand">
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
          style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10 mt-0">
          <h2 className="text-[clamp(2rem,8vw,3.2rem)] font-display font-bold text-white mb-12">
            Ready to Build Something?
          </h2>
          <a href="#contact" className="btn-outline bg-white text-brand border-none hover:bg-white/90 !px-12 !py-6 !text-xl">
            Request a Quote
          </a>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="relative overflow-hidden clear-both z-40 py-[60px] md:py-32 px-6 bg-surface-1">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 mt-0">
          <div id="services-header" className="lg:col-span-4 h-fit">
            <span className="text-brand font-bold tracking-[0.3em] uppercase text-xs mb-4 block font-display">What We Do</span>
            <h2 className="text-[clamp(1.8rem,7vw,4.5rem)] font-display font-bold leading-tight mb-6">
              Our <br /> Services.
            </h2>
            <p className="text-text-muted text-lg max-w-sm font-body">
              We provide a comprehensive suite of services designed to empower individuals and businesses across Botswana.
            </p>
          </div>

          <div id="services-grid" className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {SERVICES.map((service, i) => (
              <div 
                key={service.id} 
                onClick={() => setSelectedService(service)}
                className={`card-public group cursor-pointer ${i === 0 ? 'md:col-span-2' : ''}`}
                data-animate
              >
                <div className="flex justify-between items-start mb-8">
                  <div className="p-4 bg-brand/10 rounded-badge text-brand group-hover:bg-brand group-hover:text-white transition-all duration-500">
                    <service.icon size={32} />
                  </div>
                  <span className="text-5xl font-display font-bold text-text-primary/5 group-hover:text-brand/20 transition-colors duration-500">
                    0{service.id}
                  </span>
                </div>
                <img 
                  src={service.image} 
                  alt={service.title} 
                  className="w-full h-[160px] object-cover object-center rounded-[12px] mb-6 opacity-70 group-hover:opacity-100 transition-opacity duration-500"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
                <h3 className="text-3xl font-display font-bold mb-4 group-hover:text-brand transition-colors duration-300">{service.title}</h3>
                <p className="text-text-muted group-hover:text-text-primary/70 transition-colors duration-300 mb-8 font-body">{service.description}</p>
                <div className="flex items-center gap-2 text-brand font-bold text-sm tracking-wider uppercase opacity-0 group-hover:opacity-100 translate-x-[-10px] group-hover:translate-x-0 transition-all duration-500 font-display">
                  Learn more <ArrowRight size={16} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Us Section */}
      <section id="why-us" className="relative overflow-hidden clear-both z-50 py-[60px] md:py-32 px-6 bg-surface-1">
        <div className="absolute top-0 left-0 w-full h-full grid-texture opacity-[0.03] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-start">
            <div className="sticky top-32">
              <span className="text-brand font-bold tracking-[0.3em] uppercase text-[10px] mb-4 block font-display">The Grace Glory Advantage</span>
              <h2 className="text-[clamp(1.8rem,7vw,4.5rem)] font-display font-bold leading-[0.9] mb-12">
                Why <br /> Choose <br /> <span className="text-brand italic serif lowercase">Us.</span>
              </h2>
              
              <div className="p-10 bg-bg rounded-[24px] border border-border relative group overflow-hidden" data-animate>
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand/5 blur-[40px] rounded-full group-hover:bg-brand/10 transition-colors duration-700" />
                <div className="relative z-10">
                  <StatItem value="500+" label="Successful Projects" />
                  <p className="mt-6 text-text-muted font-body text-lg leading-relaxed">
                    Our track record speaks for itself. From Gaborone to the furthest reaches of Botswana, we deliver on our promises with unwavering commitment.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {[
                { 
                  n: "01", 
                  t: "Local Expertise", 
                  d: "Deeply rooted in Gaborone, we understand the unique needs and regulatory landscape of the Botswana market.",
                  icon: CheckCircle2
                },
                { 
                  n: "02", 
                  t: "Quality Assurance", 
                  d: "Every project, from plumbing to construction, is executed with certified precision and high-grade materials.",
                  icon: CheckCircle2
                },
                { 
                  n: "03", 
                  t: "Fast Turnaround", 
                  d: "Our cash loans and supply chains are optimized for speed, ensuring you get what you need when you need it.",
                  icon: CheckCircle2
                },
                { 
                  n: "04", 
                  t: "Multi-Service Synergy", 
                  d: "A single partner for all your residential, commercial, and financial needs, simplifying your operations.",
                  icon: CheckCircle2
                }
              ].map((item, i) => (
                <div 
                  key={i} 
                  className="group p-10 bg-bg rounded-[24px] border border-border hover:border-brand/30 transition-all duration-500" 
                  data-animate
                >
                  <div className="flex justify-between items-start mb-6">
                    <span className="text-4xl font-display font-bold text-brand/20 group-hover:text-brand transition-colors duration-500">{item.n}</span>
                    <item.icon className="text-brand/10 group-hover:text-brand transition-colors duration-500" size={32} />
                  </div>
                  <h4 className="text-2xl font-display font-bold mb-4">{item.t}</h4>
                  <p className="text-text-muted text-lg font-body leading-relaxed group-hover:text-text-primary/70 transition-colors duration-500">{item.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="relative overflow-hidden clear-both z-[60] py-[60px] md:py-32 px-6 bg-surface-1">
        <div className="max-w-7xl mx-auto flex flex-col md:grid md:grid-cols-2 gap-10 md:gap-24 mt-0">
          <div>
            <span className="text-brand font-bold tracking-[0.3em] uppercase text-xs mb-4 block font-display">Connect With Us</span>
            <h2 className="text-[clamp(1.8rem,7vw,4.5rem)] font-display font-bold mb-12">Let's Talk Business.</h2>
            
            <div className="space-y-10">
              {[
                { label: "Call / WhatsApp", value: CONTACT_INFO.primaryPhone },
                { label: "Secondary Line", value: CONTACT_INFO.secondaryPhone },
                { label: "Email Us", value: CONTACT_INFO.email },
                { label: "Visit Office", value: CONTACT_INFO.location }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-8" data-animate>
                  <div className="w-16 h-16 bg-surface-2 rounded-badge flex items-center justify-center text-brand border border-border">
                    <CheckCircle2 size={28} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold block mb-1 font-display">{item.label}</span>
                    <span className="text-xl font-medium font-body">{item.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div data-animate>
            <ContactForm />
          </div>
        </div>
      </section>

      {/* WhatsApp Float */}
      <a 
        href={`${CONTACT_INFO.whatsapp}?text=${encodeURIComponent("Hello Grace Glory Company, I would like to enquire about your services. Please get back to me.")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-10 right-10 z-[500] w-20 h-20 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-[0_20px_60px_rgba(37,211,102,0.4)] hover:scale-110 transition-transform duration-300 animate-bounce"
        style={{ animationDuration: '3s' }}
      >
        <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>
      </a>

      <AnimatePresence>
        {selectedService && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/85 backdrop-blur-md overflow-hidden"
            onClick={() => setSelectedService(null)}
          >
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-3xl max-h-[88vh] overflow-y-auto overflow-x-hidden rounded-t-2xl bg-surface-2 p-12 md:p-16 scrollbar-hide"
              style={{ WebkitOverflowScrolling: 'touch' }}
              onClick={e => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedService(null)}
                className="absolute top-8 right-8 text-text-muted hover:text-text-primary transition-colors p-2"
              >
                <X size={32} />
              </button>
              
              <div className="max-w-4xl mx-auto">
                <img 
                  src={selectedService.image} 
                  alt={selectedService.title} 
                  className="w-full h-[240px] object-cover rounded-[12px] mb-10"
                  referrerPolicy="no-referrer"
                />
                
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-[1px] bg-brand" />
                  <span className="text-brand font-bold uppercase tracking-widest text-xs font-display">
                    {selectedService.tag}
                  </span>
                </div>

                <h2 className="text-5xl md:text-7xl font-display font-bold mb-8">{selectedService.title}</h2>
                <div className="w-full h-[1px] bg-border mb-10" />
                
                <p className="text-xl text-text-primary/70 leading-relaxed mb-12 font-body">
                  {selectedService.body}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                  {selectedService.highlights.map((h, i) => (
                    <div key={i} className="p-8 bg-surface-3 rounded-[12px] border border-border">
                      <span className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold block mb-2 font-display">{h.label}</span>
                      <span className="text-xl font-bold text-text-primary font-body">{h.value}</span>
                    </div>
                  ))}
                </div>

                {selectedService.title === 'Cash Loans' && <LoanForm />}

                <div className="flex flex-wrap gap-6 mt-12">
                  <a 
                    href="#contact" 
                    onClick={() => setSelectedService(null)} 
                    className="btn-primary !px-10 !py-5"
                  >
                    Get a Quote
                  </a>
                  <a 
                    href={`${CONTACT_INFO.whatsapp}?text=${encodeURIComponent(`Hello Grace Glory Company, I am interested in your ${selectedService.title} service and would like to request a quote. Please get back to me at your earliest convenience.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline !px-10 !py-5"
                  >
                    WhatsApp Us
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
