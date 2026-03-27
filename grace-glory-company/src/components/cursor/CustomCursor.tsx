import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouch) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const mouse = { x: 0, y: 0 };
    const dotPos = { x: 0, y: 0 };
    const ringPos = { x: 0, y: 0 };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      // Dot snaps instantly
      dotPos.x = mouse.x;
      dotPos.y = mouse.y;
      gsap.set(dot, { x: dotPos.x, y: dotPos.y });

      // Ring lerps
      ringPos.x += (mouse.x - ringPos.x) * 0.12;
      ringPos.y += (mouse.y - ringPos.y) * 0.12;
      gsap.set(ring, { x: ringPos.x, y: ringPos.y });

      requestAnimationFrame(animate);
    };

    const rafId = requestAnimationFrame(animate);

    // Hover effects
    const handleHover = () => {
      gsap.to(dot, { scale: 1.6, duration: 0.3 });
      gsap.to(ring, { scale: 1.5, duration: 0.3 });
    };

    const handleUnhover = () => {
      gsap.to(dot, { scale: 1, duration: 0.3 });
      gsap.to(ring, { scale: 1, duration: 0.3 });
    };

    const interactiveElements = document.querySelectorAll('a, button, .cursor-pointer');
    interactiveElements.forEach((el) => {
      el.addEventListener('mouseenter', handleHover);
      el.addEventListener('mouseleave', handleUnhover);
    });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafId);
      interactiveElements.forEach((el) => {
        el.removeEventListener('mouseenter', handleHover);
        el.removeEventListener('mouseleave', handleUnhover);
      });
    };
  }, []);

  return (
    <div className="hidden md:block pointer-events-none fixed inset-0 z-[9999]">
      <div 
        ref={dotRef} 
        className="fixed top-0 left-0 w-[10px] h-[10px] bg-brand rounded-full -translate-x-1/2 -translate-y-1/2" 
      />
      <div 
        ref={ringRef} 
        className="fixed top-0 left-0 w-[36px] h-[36px] border border-brand/50 rounded-full -translate-x-1/2 -translate-y-1/2" 
      />
    </div>
  );
};
