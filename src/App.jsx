import React, { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './Store';
import { Header } from './components';
import Catalogue from './Catalogue';
import Ring from './Ring';
import Spotlight from './Spotlight';
import Home from './Home';
import Builder from './Builder';
import ComponentDetail from './ComponentDetail';
import { NewFooter, CartDrawer, Recent, Information } from './Extras';
import { ProductDetail, Comparison, Cart, Checkout, Offers } from './Shopping';

function Placeholder({ title }) { return <section className="page-shell stage-placeholder"><span className="eyebrow">NEXORA</span><h1>{title}</h1><p>A considered selection of technology. More coming soon.</p><Link className="button primary" to="/shop">Explore the catalogue</Link></section>; }
function Layout() {
  const location = useLocation();
  useEffect(() => { window.scrollTo(0, 0); document.title = 'NEXORA | Technology, considered.'; }, [location.pathname]);
  return <><a className="skip-link" href="#content">Skip to content</a><Header /><main id="content" data-screen={location.pathname === "/" ? "home" : ["/shop","/search","/new","/new-in","/wishlist"].includes(location.pathname) ? "catalogue" : location.pathname.startsWith("/product/") ? "product" : "internal"}><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/shop" element={<Catalogue />} />
    <Route path="/search" element={<Catalogue />} />
    <Route path="/new" element={<Catalogue mode="new" />} />
    <Route path="/new-in" element={<Catalogue mode="new" />} />
    <Route path="/builder" element={<Builder />} />
    <Route path="/pc-builder" element={<Builder />} />
    <Route path="/offers" element={<Offers />} />
    <Route path="/component/:id" element={<ComponentDetail />} />
    <Route path="/product/:id" element={<ProductDetail />} />
    <Route path="/cart" element={<Cart />} />
    <Route path="/checkout" element={<Checkout />} />
    <Route path="/wishlist" element={<Catalogue mode="wishlist" />} />
    <Route path="/recent" element={<Recent />} />
    <Route path="/compare" element={<Comparison />} />
    {['about','contact','faq','shipping','privacy','terms'].map(page => <Route key={page} path={'/'+page} element={<Information page={page} />} />)}
    <Route path="*" element={<Placeholder title="More to discover" />} />
  </Routes></main><NewFooter /><CartDrawer /></>;
}
export default function App() { return <BrowserRouter><StoreProvider><div className="reference-ui"><Layout /></div></StoreProvider></BrowserRouter>; }
