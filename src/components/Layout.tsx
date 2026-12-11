import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Elara } from "./Elara";
import { ElaraProvider, useElara } from "./elara-context";
import { Footer } from "./Footer";
import { Mark } from "./Mark";
import { useMotion } from "./useMotion";

function Shell() {
  const [dark, setDark] = useState(false);
  const [shrunk, setShrunk] = useState(false);
  const [menu, setMenu] = useState(false);
  const location = useLocation();
  const { setOpen } = useElara();
  useMotion();
  useEffect(() => {
    document.documentElement.classList.add("white");
  }, []);
  const creamFooter = location.pathname === "/white" || location.pathname !== "/" && location.pathname !== "/velvet";

  useEffect(() => {
    setMenu(false);
    if (location.hash) {
      const node = document.querySelector(location.hash);
      if (node) {
        node.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bar = document.querySelector(".hd")?.getBoundingClientRect().bottom ?? 80;
        const y = bar + 24;
        let next = false;
        document.querySelectorAll<HTMLElement>("[data-theme='dark']").forEach((node) => {
          const rect = node.getBoundingClientRect();
          if (rect.top <= y && rect.bottom >= y) next = true;
        });
        setDark(next);
        setShrunk(window.scrollY > 28);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [location.pathname]);

  return (
    <>
      <a className="skip" href="#content">
        Skip to the content
      </a>
      <header className={`hd ${dark ? "dark" : ""} ${shrunk ? "shrunk" : ""}`}>
        <div className="hd-glass" aria-hidden="true" />
        <button className="hd-menu" type="button" aria-expanded={menu} onClick={() => setMenu((value) => !value)}>
          <span />
          <span />
          <b>{menu ? "Close" : "Menu"}</b>
        </button>
        <nav className="hd-l" aria-label="Collections">
          <NavLink className={({ isActive }) => (isActive ? "on" : "")} to="/rings">Rings</NavLink>
          <NavLink className={({ isActive }) => (isActive ? "on" : "")} to="/bands">Bands</NavLink>
          <NavLink className={({ isActive }) => (isActive ? "on" : "")} to="/earrings">Earrings</NavLink>
          <NavLink className={({ isActive }) => (isActive ? "on" : "")} to="/collection">Collection</NavLink>
        </nav>
        <NavLink className="hd-brand" to="/" aria-label="Lotus, home">
          <Mark />
          <span>LOTUS</span>
        </NavLink>
        <div className="hd-r">
          <NavLink className={({ isActive }) => (isActive ? "on" : "")} to="/certificates">Certificates</NavLink>
          <NavLink className={({ isActive }) => (isActive ? "hd-cta on" : "hd-cta")} to="/consult">
            Private consultation
          </NavLink>
        </div>
      </header>
      {menu && (
        <div className="menu">
          <nav aria-label="Menu">
            <NavLink to="/rings">Rings</NavLink>
            <NavLink to="/bands">Bands</NavLink>
            <NavLink to="/earrings">Earrings</NavLink>
            <NavLink to="/collection">Collection</NavLink>
            <NavLink to="/certificates">Certificates</NavLink>
            <NavLink to="/archive">All images</NavLink>
            <NavLink to="/consult">Private consultation</NavLink>
          </nav>
        </div>
      )}
      <main id="content" key={location.pathname} className="page-enter">
        <Outlet />
      </main>
      <Footer tone={creamFooter ? "ivory" : "ink"} onAsk={() => setOpen(true)} />
      <Elara />
    </>
  );
}

export function Layout() {
  return (
    <ElaraProvider>
      <Shell />
    </ElaraProvider>
  );
}
