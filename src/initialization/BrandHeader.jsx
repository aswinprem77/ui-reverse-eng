import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, Search, ShoppingBag, X } from 'lucide-react';

export const departments = ['Smartphones', 'Laptops', 'Headphones', 'Smartwatches', 'Tablets', 'Accessories'];

export default function BrandHeader() {
  const [menu, setMenu] = useState(false);
  const [shop, setShop] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => { setMenu(false); setShop(false); setSearch(false); }, [location]);
  useEffect(() => {
    const close = (event) => { if (event.key === 'Escape') { setMenu(false); setShop(false); setSearch(false); } };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  return <header className="site-header"><div className="shell header-inner">
    <Link to="/" className="brand" aria-label="Nexora home"><img src="/nexora-icon.svg" alt="" width="29" height="29" />nexora</Link>
    <nav className={`primary-nav ${menu ? 'is-open' : ''}`} aria-label="Primary navigation" id="primary-nav">
      <div className="shop-navigation"><NavLink to="/shop">Shop</NavLink><button type="button" className="nav-icon" aria-label="Shop departments" aria-expanded={shop} aria-controls="departments-menu" onClick={() => setShop(!shop)}><ChevronDown size={15} /></button>
        {shop && <div className="department-dropdown" id="departments-menu">{departments.map((name) => <Link key={name} to={`/shop?category=${name}`}>{name}</Link>)}</div>}
      </div>
      <NavLink to="/new-in">New In</NavLink><NavLink to="/pc-builder">PC Builder</NavLink><NavLink to="/offers">Offers</NavLink>
    </nav>
    <div className="nav-controls"><button className="nav-icon" aria-label="Search products" aria-expanded={search} onClick={() => setSearch(!search)}><Search size={20} /></button><Link to="/cart" className="nav-icon" aria-label="Shopping bag"><ShoppingBag size={20} /></Link><button className="menu-toggle" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="primary-nav" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button></div>
    {search && <form className="header-search" onSubmit={(event) => { event.preventDefault(); navigate(`/shop?q=${encodeURIComponent(query)}`); }}><label htmlFor="header-query">Search NEXORA</label><input id="header-query" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search devices or brands" /><button className="button primary">Search</button></form>}
  </div></header>;
}
