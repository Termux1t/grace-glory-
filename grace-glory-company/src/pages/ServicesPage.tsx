import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { LoanForm } from '../components/forms/LoanForm';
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

export const ServicesPage: React.FC = () => {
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
            {splitText("Our")}<br />
            <span className="text-brand">{splitText("Services")}</span>
          </h1>
          <p className="text-xl md:text-2xl text-text-primary/60 max-w-2xl font-body" data-animate>
            Comprehensive solutions for every need. Botswana's most reliable partner.
          </p>
        </div>
      </section>

      {/* Full Services Grid */}
      <section className="relative overflow-hidden clear-both z-20 py-[60px] md:py-32 px-6 bg-surface-1">
        <div className="max-w-7xl mx-auto mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {SERVICES.map((service, i) => (
              <div 
                key={service.id} 
                onClick={() => setSelectedService(service)}
                className="card-public group cursor-pointer flex flex-col"
                data-animate
              >
                <div className="flex justify-between items-start mb-8">
                  <div className="p-4 bg-brand/10 rounded-badge text-brand group-hover:bg-brand group-hover:text-white transition-all duration-500">
                    <service.icon size={40} />
                  </div>
                  <span className="text-6xl font-display font-bold text-white/5 group-hover:text-brand/20 transition-colors duration-500">
                    0{service.id}
                  </span>
                </div>
                <img 
                  src={service.image} 
                  alt={service.title} 
                  className="w-full h-[240px] object-cover object-center rounded-[12px] mb-8 opacity-70 group-hover:opacity-100 transition-opacity duration-500"
                  loading="lazy"
                />
                <h3 className="text-4xl font-display font-bold mb-6 group-hover:text-brand transition-colors duration-300">{service.title}</h3>
                <p className="text-text-muted text-lg group-hover:text-text-primary/70 transition-colors duration-300 mb-10 font-body leading-relaxed">
                  {service.description}
                </p>
                <div className="mt-auto flex items-center gap-2 text-brand font-bold text-sm tracking-wider uppercase opacity-0 group-hover:opacity-100 translate-x-[-10px] group-hover:translate-x-0 transition-all duration-500 font-display">
                  Learn more <ArrowRight size={16} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Not Sure Section */}
      <section className="relative overflow-hidden clear-both z-30 py-[60px] md:py-32 px-6 bg-bg text-center">
        <div className="max-w-3xl mx-auto mt-0" data-animate>
          <h2 className="text-[clamp(1.8rem,7vw,4.5rem)] font-display font-bold mb-8">Not sure which service you need?</h2>
          <p className="text-lg text-text-muted mb-12 font-body">
            Our team of experts is ready to help you find the best solution for your specific requirements.
          </p>
          <a 
            href={`${CONTACT_INFO.whatsapp}?text=${encodeURIComponent("Hello Grace Glory Company, I am not sure which service I need. Please help me.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary !px-12 !py-6 !text-xl"
          >
            WhatsApp Us Directly
          </a>
        </div>
      </section>

      {/* Service Modal */}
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
                className="absolute top-8 right-8 text-text-muted hover:text-white transition-colors p-2"
              >
                <X size={32} />
              </button>
              
              <div className="max-w-4xl mx-auto">
                <img 
                  src={selectedService.image} 
                  alt={selectedService.title} 
                  className="w-full h-[240px] object-cover rounded-[12px] mb-10"
                />
                
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-[1px] bg-brand" />
                  <span className="text-brand font-bold uppercase tracking-widest text-xs font-display">
                    {selectedService.title === 'Cash Loans' ? 'Financial Services' : 'Elite Solutions'}
                  </span>
                </div>

                <h2 className="text-5xl md:text-7xl font-display font-bold mb-8">{selectedService.title}</h2>
                <div className="w-full h-[1px] bg-white/5 mb-10" />
                
                <p className="text-xl text-text-primary/70 leading-relaxed mb-12 font-body">
                  {selectedService.body}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                  {selectedService.highlights.map((h, i) => (
                    <div key={i} className="p-8 bg-surface-3 rounded-[12px] border border-white/5">
                      <span className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold block mb-2 font-display">{h.label}</span>
                      <span className="text-xl font-bold text-text-primary font-body">{h.value}</span>
                    </div>
                  ))}
                </div>

                {selectedService.title === 'Cash Loans' && <LoanForm />}

                <div className="flex flex-wrap gap-6 mt-12">
                  <a 
                    href="/contact" 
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
