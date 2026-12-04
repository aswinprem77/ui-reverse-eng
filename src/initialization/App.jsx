import React, { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { AudioLines, CircuitBoard, Cpu, Headphones, Laptop, Menu, Monitor, Smartphone, Sparkles, Tag, X } from 'lucide-react';

import BrandHeader from './BrandHeader.jsx';

const navigation = [
  { name: 'Home', path: '/' },
  { name: 'Shop', path: '/shop' },
  { name: 'New In', path: '/new-in' },
  { name: 'PC Builder', path: '/pc-builder' },
  { name: 'Offers', path: '/offers' },
];

function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    const close = (event) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  return (
    <header className="site-header">
      <div className="header-inner shell">
        <Link className="brand" to="/" aria-label="NEXORA home"><CircuitBoard aria-hidden="true" />NEXORA<span className="brand-dot">.</span></Link>
        <button className="menu-toggle" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="primary-nav" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        <nav id="primary-nav" className={open ? 'primary-nav is-open' : 'primary-nav'} aria-label="Primary navigation">
          {navigation.map(({ name, path }) => <NavLink key={path} to={path} end={path === '/'}>{name}</NavLink>)}
        </nav>
        <span className="header-caption">A better kind of upgrade.</span>
      </div>
    </header>
  );
}

const categories = [
  { title: 'Computing', description: 'Your next workspace starts here.', Icon: Laptop },
  { title: 'Mobile', description: 'Stay connected. Go further.', Icon: Smartphone },
  { title: 'Audio', description: 'Make room for better sound.', Icon: Headphones },
  { title: 'Components', description: 'Bring your next build to life.', Icon: Cpu },
];

function Home() {
  return <>
    <section className="hero shell">
      <div className="hero-copy">
        <p className="eyebrow">WELCOME TO NEXORA</p>
        <h1>Good tech.<br /><span>Great possibilities.</span></h1>
        <p className="lead">A new destination for everyday essentials, next-level setups, and everything in between.</p>
        <div className="actions"><Link className="button primary" to="/shop">Explore the shop</Link><Link className="button secondary" to="/pc-builder">Build your PC</Link></div>
        <p className="stage-note">The next chapter in electronics. Coming together.</p>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="orbit orbit-one" /><div className="orbit orbit-two" />
        <div className="device"><Monitor strokeWidth={1} /><span>YOUR NEXT UPGRADE</span><strong>NEXORA</strong></div>
        <div className="floating-chip"><Cpu /><span>Built around you</span></div>
        <div className="sound-chip"><AudioLines /></div>
      </div>
    </section>
    <section className="categories shell" aria-labelledby="category-heading">
      <div className="section-heading"><div><p className="eyebrow">FIND YOUR NEXT</p><h2 id="category-heading">A little more possibility.</h2></div><span className="muted">A preview of what's ahead</span></div>
      <div className="category-grid">{categories.map(({ title, description, Icon }) => <Link to="/shop" className="category-card" key={title}><Icon aria-hidden="true" strokeWidth={1.5} /><h3>{title}</h3><p>{description}</p></Link>)}</div>
    </section>
  </>;
}

const screens = {
  shop: { eyebrow: 'THE COLLECTION', title: 'Find your next upgrade.', description: 'Explore computing, mobile, audio, and the components that bring it all together.', Icon: Laptop, placeholder: 'Our shelves are taking shape.', detail: 'Product listings, categories, and filters will live here.' },
  newIn: { eyebrow: 'JUST AHEAD', title: 'Fresh tech. New possibilities.', description: 'A space for the latest arrivals and the next things worth discovering.', Icon: Sparkles, placeholder: 'Something new is on the way.', detail: 'The newest additions to NEXORA will appear here.' },
  builder: { eyebrow: 'MAKE IT YOURS', title: 'Your setup. Your rules.', description: 'From your first build to your next powerhouse, start with the parts that matter to you.', Icon: Cpu, placeholder: 'Your next build starts here.', detail: 'Component selection and PC configuration are coming in a future stage.' },
  offers: { eyebrow: 'MORE FOR YOUR SETUP', title: 'Great tech. Better value.', description: 'A home for special offers and considered upgrades at a little less.', Icon: Tag, placeholder: 'Good things are coming.', detail: 'Upcoming promotions and electronics offers will appear here.' },
};

function PlaceholderPage({ screen }) {
  const { eyebrow, title, description, Icon, placeholder, detail } = screens[screen];
  return <section className="page shell"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="lead">{description}</p><div className="placeholder"><span className="icon-tile"><Icon aria-hidden="true" strokeWidth={1.5} /></span><span className="badge">COMING SOON</span><h2>{placeholder}</h2><p>{detail}</p><Link className="text-link" to="/">Back to home</Link></div></section>;
}

function Footer() {
  return <footer className="site-footer"><div className="shell footer-inner"><div><Link to="/" className="brand">NEXORA<span className="brand-dot">.</span></Link><p>Technology for what's next.</p></div><nav aria-label="Footer navigation">{navigation.map(({ name, path }) => <Link key={path} to={path}>{name}</Link>)}</nav><small>© {new Date().getFullYear()} NEXORA</small></div></footer>;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = `${navigation.find((item) => item.path === pathname)?.name || 'Page not found'} | NEXORA`;
    window.scrollTo(0, 0);
  }, [pathname]);
  return <><a className="skip-link" href="#main-content">Skip to content</a><BrandHeader /><main id="main-content"><Routes><Route path="/" element={<Home />} /><Route path="/shop" element={<PlaceholderPage screen="shop" />} /><Route path="/new-in" element={<PlaceholderPage screen="newIn" />} /><Route path="/pc-builder" element={<PlaceholderPage screen="builder" />} /><Route path="/cart" element={<section className="page shell"><h1>Your shopping bag</h1><p>Shopping interactions are coming in a later stage.</p></section>} /><Route path="/offers" element={<PlaceholderPage screen="offers" />} /><Route path="*" element={<section className="page shell"><p className="eyebrow">404</p><h1>Let's get you back on track.</h1><Link className="button primary" to="/">Back to home</Link></section>} /></Routes></main><Footer /></>;
}
