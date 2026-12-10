import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Icon } from './Icon';
import { SearchDialog } from './SearchDialog';
import { Onboarding } from './Onboarding';
import { useSettings, isDark, prefersReducedMotion } from '../store/settings';

export const NAV = [
  { to: '/', label: 'Inicio', icon: 'home', end: true },
  { to: '/atlas', label: 'Atlas 3D', icon: 'cube' },
  { to: '/odontograma', label: 'Odontograma', icon: 'grid' },
  { to: '/academia', label: 'Academia', icon: 'book' },
  { to: '/laboratorio/histologia', label: 'Laboratorio', icon: 'flask' },
  { to: '/casos', label: 'Clínica virtual', icon: 'stethoscope' },
  { to: '/biblioteca', label: 'Biblioteca', icon: 'library' },
  { to: '/modulos', label: 'Especialidades', icon: 'map' },
  { to: '/perfil', label: 'Perfil', icon: 'user' },
];

const MOBILE_NAV = ['/', '/atlas', '/odontograma', '/academia', '/casos'];

export function Layout({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const { theme, setTheme, motion } = useSettings();
  const location = useLocation();

  useEffect(() => {
    const apply = () => {
      document.documentElement.classList.toggle('dark', isDark(theme));
      document.documentElement.classList.toggle('reduce-motion', prefersReducedMotion(motion));
    };
    apply();
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [theme, motion]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => { window.scrollTo({ top: 0 }); }, [location.pathname]);

  const dark = isDark(theme);

  return (
    <div className="min-h-dvh lg:pl-64">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] btn-primary">Saltar al contenido</a>
      {/* Barra lateral (escritorio) */}
      <aside className="glass no-print fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r px-4 py-6 lg:flex" aria-label="Navegación principal">
        <NavLink to="/" className="mb-8 flex items-center gap-3 px-2">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-9 w-9" />
          <div>
            <p className="text-base font-bold leading-tight">DentalVerse 3D</p>
            <p className="text-[11px] text-slate-500">Laboratorio odontológico virtual</p>
          </div>
        </NavLink>
        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-accent text-white shadow-sm shadow-accent/30' : 'text-slate-700 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/5'}`}>
              <Icon name={n.icon} size={18} /> {n.label}
            </NavLink>
          ))}
        </nav>
        <p className="px-2 text-[11px] leading-snug text-slate-500">Recurso educativo gratuito. No es una acreditación universitaria oficial.</p>
      </aside>

      {/* Barra superior */}
      <header className="glass no-print safe-top sticky top-0 z-30 border-b">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
          <NavLink to="/" className="flex items-center gap-2 lg:hidden">
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-7 w-7" />
            <span className="font-bold">DentalVerse</span>
          </NavLink>
          <button onClick={() => setSearchOpen(true)} className="ml-auto flex items-center gap-2 rounded-full bg-black/[0.05] px-3 py-1.5 text-sm text-slate-500 hover:bg-black/[0.08] dark:bg-white/10 lg:ml-0 lg:w-80" aria-label="Abrir buscador global">
            <Icon name="search" size={16} />
            <span className="hidden sm:inline">Buscar en DentalVerse…</span>
            <kbd className="ml-auto hidden text-xs lg:inline">⌘K</kbd>
          </button>
          <button onClick={() => setTheme(dark ? 'light' : 'dark')} className="btn-secondary !p-2 lg:ml-auto" aria-label={dark ? 'Activar modo claro' : 'Activar modo oscuro'} title="Cambiar tema">
            <Icon name={dark ? 'sun' : 'moon'} size={18} />
          </button>
          <NavLink to="/perfil" className="btn-secondary !p-2 lg:hidden" aria-label="Perfil"><Icon name="user" size={18} /></NavLink>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 pb-28 pt-6 lg:pb-12">{children}</main>

      {/* Barra inferior (móvil) */}
      <nav className="glass no-print safe-bottom fixed inset-x-0 bottom-0 z-40 border-t lg:hidden" aria-label="Navegación inferior">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {NAV.filter((n) => MOBILE_NAV.includes(n.to)).map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${isActive ? 'text-accent' : 'text-slate-500'}`}>
              <Icon name={n.icon} size={22} />
              {n.label.split(' ')[0]}
            </NavLink>
          ))}
        </div>
      </nav>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      <Onboarding />
    </div>
  );
}
