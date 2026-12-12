import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Elara } from "./Elara";
import { ElaraProvider, useElara } from "./elara-context";
import { Footer } from "./Footer";
import { Mark } from "./Mark";
import { pieces, collections } from "../data";
import { useMotion } from "./useMotion";

const drops = [
  { key: "rings" as const, to: "/rings", label: "Rings", line: collections.rings.line, all: "View all rings" },
  { key: "bands" as const, to: "/bands", label: "Bands", line: collections.bands.line, all: "View all bands" },
  { key: "earrings" as const, to: "/earrings", label: "Earrings", line: collections.earrings.line, all: "View all earrings" },
];

function Shell() {
  const [dark, setDark] = useState(false);
  const [shrunk, setShrunk] = useState(false);
  const [menu, setMenu] = useState(false);
  const [drop, setDrop] = useState<(typeof drops)[number]["key"] | null>(null);
  const closeDrop = useRef(0);
  const cancelClose = () => window.clearTimeout(closeDrop.current);
  const location = useLocation();
  const navigate = useNavigate();
  const { setOpen } = useElara();
  useMotion();
  useEffect(() => {
    document.documentElement.classList.add("white");
    return () => cancelClose();
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [menu]);
  useEffect(() => {
    if (!drop) return;
    const overMenu = (x: number, y: number) => {
      const nav = document.querySelector(".hd-l")?.getBoundingClientRect();
      const panel = document.querySelector(".hd-panel")?.getBoundingClientRect();
      if (nav && x >= nav.left - 20 && x <= nav.right + 28 && y >= nav.top - 12 && y <= nav.bottom + 40) return true;
      if (panel && x >= panel.left - 16 && x <= panel.right + 16 && y >= panel.top - 56 && y <= panel.bottom + 20) return true;
      return false;
    };
    const scheduleClose = () => {
      cancelClose();
      closeDrop.current = window.setTimeout(() => setDrop(null), 260);
    };
    const onPoint = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      if (overMenu(event.clientX, event.clientY)) cancelClose();
      else scheduleClose();
    };
    document.addEventListener("pointermove", onPoint);
    document.documentElement.addEventListener("pointerleave", scheduleClose);
    return () => {
      document.removeEventListener("pointermove", onPoint);
      document.documentElement.removeEventListener("pointerleave", scheduleClose);
      cancelClose();
    };
  }, [drop]);
  const creamFooter = location.pathname === "/white" || location.pathname !== "/" && location.pathname !== "/velvet";

  useEffect(() => {
    setMenu(false);
    setDrop(null);
    cancelClose();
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
      <header className={`hd ${dark ? "dark" : ""} ${shrunk ? "shrunk" : ""} ${menu ? "open" : ""}`}>
        <div className="hd-glass" aria-hidden="true" />
        <button className="hd-menu" type="button" aria-expanded={menu} aria-controls="site-menu" onClick={() => setMenu((value) => !value)}>
          <i aria-hidden="true">
            <span />
            <span />
          </i>
          <b>{menu ? "Close" : "Menu"}</b>
        </button>
        <nav className="hd-l" aria-label="Collections">
          {drops.map((item) => {
            const listed = pieces.filter((piece) => piece.type === collections[item.key].type);
            const open = drop === item.key;
            return (
              <div key={item.key} className={`hd-item ${open ? "open" : ""}`}>
                <NavLink
                  className={({ isActive }) => (isActive ? "on" : "")}
                  to={item.to}
                  aria-expanded={open}
                  onMouseEnter={() => setDrop(item.key)}
                  onFocus={() => setDrop(item.key)}
                  onClick={() => setDrop(null)}
                >
                  {item.label}
                </NavLink>
                {open && (
                  <div className="hd-panel" role="region" aria-label={item.label}>
                    <div className="hd-panel-copy">
                      <h2>{item.label}</h2>
                      <p>{item.line}</p>
                      <ul>
                        {listed.map((piece) => (
                          <li key={piece.id}>
                            <NavLink to={`/piece/${piece.id}`} onClick={() => setDrop(null)}>{piece.name}</NavLink>
                          </li>
                        ))}
                      </ul>
                      <NavLink className="hd-panel-all" to={item.to} onClick={() => setDrop(null)}>{item.all}</NavLink>
                    </div>
                    <ul className="hd-panel-pics">
                      {listed.slice(0, 4).map((piece) => (
                        <li key={piece.id}>
                          <NavLink to={`/piece/${piece.id}`} onClick={() => setDrop(null)}>
                            <span><img src={piece.hero} alt="" /></span>
                            {piece.name}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
          <NavLink className={({ isActive }) => (isActive ? "on" : "")} to="/collection" onMouseEnter={() => setDrop(null)}>Collection</NavLink>
        </nav>
        <NavLink
          className="hd-brand"
          to="/"
          aria-label="Lotus, home"
          onClick={(event) => {
            setMenu(false);
            if (location.pathname !== "/") return;
            event.preventDefault();
            if (location.hash) navigate("/", { replace: true });
            const root = document.documentElement;
            const previous = root.style.scrollBehavior;
            root.style.scrollBehavior = "auto";
            window.scrollTo(0, 0);
            root.style.scrollBehavior = previous;
          }}
        >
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
        <div className="menu" id="site-menu">
          <nav aria-label="Menu">
            <NavLink to="/rings" onClick={() => setMenu(false)}>Rings</NavLink>
            <NavLink to="/bands" onClick={() => setMenu(false)}>Bands</NavLink>
            <NavLink to="/earrings" onClick={() => setMenu(false)}>Earrings</NavLink>
            <NavLink to="/collection" onClick={() => setMenu(false)}>Collection</NavLink>
            <NavLink to="/certificates" onClick={() => setMenu(false)}>Certificates</NavLink>
            <NavLink to="/archive" onClick={() => setMenu(false)}>All images</NavLink>
            <NavLink to="/consult" onClick={() => setMenu(false)}>Private consultation</NavLink>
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
