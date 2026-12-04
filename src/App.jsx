import React, { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './Store';
import { Header } from './components';
import Catalogue from './Catalogue';
import Ring from './Ring';
import Spotlight from './Spotlight';

function Placeholder({ title }) { return <section className="page-shell stage-placeholder"><span className="eyebrow">NEXORA</span><h1>{title}</h1><p>A considered selection of technology. More coming soon.</p><Link className="button primary" to="/shop">Explore the catalogue</Link></section>; }
function Layout() {
  const location = useLocation();
  useEffect(() => { window.scrollTo(0, 0); document.title = 'NEXORA | Technology, considered.'; }, [location.pathname]);
  return <><a className="skip-link" href="#content">Skip to content</a><Header /><main id="content"><Routes>
    <Route path="/" element={<><Ring /><Spotlight /><section id="departments" className="page-shell stage-placeholder"><h2>Six departments. One considered collection.</h2><Link to="/shop">Explore the catalogue</Link></section></>} />
    <Route path="/shop" element={<Catalogue />} />
    <Route path="/search" element={<Catalogue />} />
    <Route path="/new" element={<Placeholder title="New In" />} />
    <Route path="/new-in" element={<Placeholder title="New In" />} />
    <Route path="/builder" element={<Placeholder title="PC Builder" />} />
    <Route path="/pc-builder" element={<Placeholder title="PC Builder" />} />
    <Route path="/offers" element={<Placeholder title="Offers" />} />
    <Route path="*" element={<Placeholder title="More to discover" />} />
  </Routes></main><footer className="footer"><p>nexora. Technology for what's next.</p><Link to="/shop">Shop all departments</Link></footer></>;
}
export default function App() { return <BrowserRouter><StoreProvider><div className="reference-ui"><Layout /></div></StoreProvider></BrowserRouter>; }
