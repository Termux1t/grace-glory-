import { 
  Banknote, 
  Truck, 
  Construction, 
  Trees, 
  Zap, 
  Hammer, 
  Droplets, 
  UtensilsCrossed 
} from 'lucide-react';
import { Service } from './types';

export const CONTACT_INFO = {
  primaryPhone: "+267 76 625 790",
  secondaryPhone: "+267 76 347 740",
  email: "jarabaniditiro@gmail.com",
  whatsapp: "https://wa.me/26776625790",
  location: "Gaborone, Botswana — Nationwide",
  hours: "Mon-Sat 07:00-18:00, Emergency 24/7 WhatsApp"
};

export const SERVICES: Service[] = [
  {
    id: 1,
    key: 'loans',
    title: "Cash Loans",
    icon: Banknote,
    tag: "Financial",
    description: "Fast personal and business financing solutions tailored to your needs.",
    image: "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=800&q=80",
    body: "Grace Glory Company provides rapid, reliable financial support for individuals and SMEs across Botswana. Our loan processes are transparent, with competitive rates and flexible repayment terms designed to help you move forward without the stress of traditional banking delays.",
    highlights: [
      { label: "Approval Time", value: "Within 24 Hours" },
      { label: "Loan Range", value: "P500 - P50,000" },
      { label: "Repayment", value: "1 - 12 Months" },
      { label: "Requirements", value: "ID & Proof of Income" }
    ]
  },
  {
    id: 2,
    key: 'supplies',
    title: "Supplies",
    icon: Truck,
    tag: "Logistics",
    description: "Material and goods sourcing and delivery for any scale of operation.",
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80",
    body: "We are your trusted procurement partner. From office stationery to industrial materials, we source high-quality goods and deliver them nationwide. Our supply chain expertise ensures you get what you need, when you need it, at the best possible price.",
    highlights: [
      { label: "Delivery", value: "Nationwide" },
      { label: "Sourcing", value: "Global & Local" },
      { label: "Turnaround", value: "Express Available" },
      { label: "Capacity", value: "Bulk Orders" }
    ]
  },
  {
    id: 3,
    key: 'construction',
    title: "Construction",
    icon: Construction,
    tag: "Infrastructure",
    description: "Residential and commercial builds executed with certified precision.",
    image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80",
    body: "Building the future of Botswana. Our construction team handles everything from new residential homes to large-scale commercial developments. We prioritize structural integrity, modern design, and strict adherence to safety standards.",
    highlights: [
      { label: "Projects", value: "Residential & Commercial" },
      { label: "Quality", value: "Certified Materials" },
      { label: "Management", value: "Full Project Oversight" },
      { label: "Safety", value: "Zero Incident Policy" }
    ]
  },
  {
    id: 4,
    key: 'clearing',
    title: "Bush Clearing",
    icon: Trees,
    tag: "Land Prep",
    description: "Professional land clearing for development, farming, and safety.",
    image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&q=80",
    body: "Prepare your land for its next purpose. We offer professional bush clearing services for residential plots, commercial sites, and agricultural land. Our team uses specialized equipment to clear vegetation efficiently while respecting environmental guidelines.",
    highlights: [
      { label: "Efficiency", value: "Heavy Machinery" },
      { label: "Scale", value: "Small Plots to Hectares" },
      { label: "Disposal", value: "Eco-friendly Mulching" },
      { label: "Purpose", value: "Farming & Development" }
    ]
  },
  {
    id: 5,
    key: 'electrical',
    title: "Electrical Engineering",
    icon: Zap,
    tag: "Engineering",
    description: "Certified installations, maintenance, and energy solutions.",
    image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&q=80",
    body: "Powering your spaces safely. Our certified electrical engineers provide comprehensive services including wiring, solar installations, backup power systems, and routine maintenance for both homes and businesses.",
    highlights: [
      { label: "Certification", value: "Fully Licensed" },
      { label: "Services", value: "Install & Repair" },
      { label: "Specialty", value: "Solar & Backup" },
      { label: "Emergency", value: "24/7 Support" }
    ]
  },
  {
    id: 6,
    key: 'carpentry',
    title: "Carpentry",
    icon: Hammer,
    tag: "Craftsmanship",
    description: "Custom woodwork, structural carpentry, and interior finishes.",
    image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&q=80",
    body: "Craftsmanship that lasts. From custom furniture and kitchen fittings to structural roofing and flooring, our carpentry team delivers high-quality woodwork that combines functionality with aesthetic appeal.",
    highlights: [
      { label: "Customization", value: "Bespoke Designs" },
      { label: "Materials", value: "Premium Hardwoods" },
      { label: "Finish", value: "High-End Polishing" },
      { label: "Scope", value: "Structural & Interior" }
    ]
  },
  {
    id: 7,
    key: 'plumbing',
    title: "Plumbing",
    icon: Droplets,
    tag: "Maintenance",
    description: "Full pipe system installation, repair, and water management.",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
    body: "Reliable water solutions. We handle all aspects of plumbing, from initial pipe layout in new builds to repairing leaks and installing advanced water filtration systems. We ensure your water systems are efficient and leak-free.",
    highlights: [
      { label: "Installation", value: "Full System Setup" },
      { label: "Repair", value: "Leak Detection" },
      { label: "Water", value: "Filtration & Pumps" },
      { label: "Response", value: "Rapid Intervention" }
    ]
  },
  {
    id: 8,
    key: 'catering',
    title: "Catering",
    icon: UtensilsCrossed,
    tag: "Events",
    description: "Corporate events and large-scale functions with gourmet flair.",
    image: "https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80",
    body: "Excellence on every plate. Our catering service provides gourmet meals for corporate events, weddings, and large-scale functions. We focus on fresh ingredients, diverse menus, and impeccable service to make your event memorable.",
    highlights: [
      { label: "Events", value: "Corporate & Private" },
      { label: "Menu", value: "Customizable" },
      { label: "Service", value: "Full Waitstaff" },
      { label: "Capacity", value: "Up to 500 Guests" }
    ]
  }
];
