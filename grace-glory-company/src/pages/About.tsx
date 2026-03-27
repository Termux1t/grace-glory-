import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2, Quote } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const splitText = (text: string) => {
  return text.split(' ').map((word, i) => (
    <span key={i} className="word">
      <span className="word-inner">{word}</span>
      {i !== text.split(' ').length - 1 && '\u00A0'}
    </span>
  ));
};

export const About: React.FC = () => {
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
      <section ref={heroRef} className="relative min-h-[70vh] flex flex-col justify-center px-6 overflow-hidden clear-both z-10">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-brand/30 rounded-full blur-[120px] pointer-events-none opacity-30" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-brand/20 rounded-full blur-[100px] pointer-events-none opacity-20" />
        
        <div className="max-w-7xl mx-auto w-full relative z-10 mt-0">
          <h1 className="text-[clamp(2.8rem,10vw,11rem)] font-display font-bold leading-[0.9] tracking-tight mb-8">
            {splitText("About Grace")}<br />
            <span className="text-brand">{splitText("Glory Company")}</span>
          </h1>
          <p className="text-xl md:text-2xl text-text-primary/60 max-w-2xl font-body" data-animate>
            Built on a foundation of integrity and excellence, we are Botswana's premier partner for multi-sector solutions.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="relative overflow-hidden clear-both z-20 py-[60px] md:py-32 px-6 bg-surface-1">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24 items-center mt-0">
          <div data-animate className="relative">
            <Quote className="text-brand/20 absolute -top-12 -left-12" size={120} />
            <h2 className="text-[clamp(1.8rem,7vw,4.5rem)] font-display font-bold leading-tight relative z-10">
              "Excellency is not just a goal; it is the standard by which we measure every service we provide."
            </h2>
          </div>
          <div data-animate className="space-y-6">
            <h3 className="text-2xl font-display font-bold text-brand uppercase tracking-widest">Our Mission</h3>
            <p className="text-lg text-text-muted leading-relaxed font-body">
              At Grace Glory Company, our mission is to empower the people and businesses of Botswana by providing high-quality, reliable, and accessible services across multiple sectors. From financial support to large-scale construction, we aim to be the catalyst for growth and development in our nation.
            </p>
            <p className="text-lg text-text-muted leading-relaxed font-body">
              We believe in building long-term relationships with our clients based on trust, transparency, and the consistent delivery of superior results.
            </p>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="relative overflow-hidden clear-both z-30 py-[60px] md:py-32 px-6 bg-bg">
        <div className="max-w-7xl mx-auto mt-0">
          <div className="text-center mb-24" data-animate>
            <span className="text-brand font-bold tracking-[0.3em] uppercase text-xs mb-4 block font-display">Our Core Values</span>
            <h2 className="text-[clamp(1.8rem,7vw,4.5rem)] font-display font-bold">What Drives Us</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "Integrity", desc: "We operate with unwavering honesty and transparency in every transaction and project." },
              { title: "Excellence", desc: "We set the bar high and consistently deliver results that exceed expectations." },
              { title: "Reliability", desc: "Our clients know they can count on us to deliver on our promises, every single time." }
            ].map((value, i) => (
              <div key={i} className="card-public p-12 text-center group" data-animate>
                <div className="w-16 h-16 bg-brand/10 rounded-badge flex items-center justify-center text-brand mx-auto mb-8 group-hover:bg-brand group-hover:text-white transition-all duration-500">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-2xl font-display font-bold mb-4">{value.title}</h3>
                <p className="text-text-muted font-body">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="relative overflow-hidden clear-both z-40 py-[60px] md:py-32 px-6 bg-surface-1">
        <div className="max-w-7xl mx-auto mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center mb-32">
            <div data-animate>
              <h3 className="text-brand font-bold tracking-[0.3em] uppercase text-xs mb-4 block font-display">Our Story</h3>
              <h2 className="text-[clamp(1.8rem,7vw,4.5rem)] font-display font-bold mb-8">Rooted in Botswana, Growing for the Future.</h2>
              <p className="text-lg text-text-muted leading-relaxed font-body mb-6">
                Grace Glory Company started with a simple vision: to create a single point of contact for the most essential services needed in Botswana. We recognized that individuals and businesses were often struggling to find reliable partners for construction, financing, and maintenance.
              </p>
              <p className="text-lg text-text-muted leading-relaxed font-body">
                Today, we have grown into a multi-sector powerhouse, serving clients nationwide from our base in Gaborone.
              </p>
            </div>
            <div className="relative" data-animate>
              <img 
                src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80" 
                alt="Construction Site" 
                className="rounded-[20px] shadow-2xl relative z-10"
              />
              <div className="absolute -bottom-8 -right-8 w-64 h-64 bg-brand/20 blur-[60px] rounded-full" />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Strip */}
      <section className="relative overflow-hidden clear-both z-50 py-[60px] md:py-24 bg-brand">
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
          style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10 mt-0">
          <h2 className="text-[clamp(2rem,8vw,3.2rem)] font-display font-bold text-white mb-12">
            Let's Build the Future Together.
          </h2>
          <a href="/contact" className="btn-outline bg-white text-brand border-none hover:bg-white/90 !px-12 !py-6 !text-xl">
            Contact Us Today
          </a>
        </div>
      </section>
    </div>
  );
};
