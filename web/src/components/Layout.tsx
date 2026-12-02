import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeftRight,
  CalendarClock,
  ChartColumn,
  ChartLine,
  CreditCard,
  FileUp,
  Home,
  Landmark,
  LogOut,
  Menu,
  Moon,
  PiggyBank,
  Plus,
  Repeat,
  Settings,
  Sparkles,
  Sun,
  Tags,
  Target,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { post } from '../api/client';
import { useAuth } from '../lib/auth';
import { cx } from './ui';

type Item = { to: string; label: string; icon: LucideIcon };

const NAV: { group: string; items: Item[] }[] = [
  {
    group: 'Visão geral',
    items: [
      { to: '/', label: 'Início', icon: Home },
      { to: '/previsao', label: 'Previsão do saldo', icon: ChartLine },
      { to: '/relatorios', label: 'Relatórios', icon: ChartColumn },
    ],
  },
  {
    group: 'Dia a dia',
    items: [
      { to: '/lancamentos', label: 'Gastos e ganhos', icon: ArrowLeftRight },
      { to: '/contas', label: 'Contas bancárias', icon: Landmark },
      { to: '/cartoes', label: 'Cartões de crédito', icon: CreditCard },
      { to: '/recorrentes', label: 'Contas fixas', icon: Repeat },
      { to: '/parcelamentos', label: 'Compras parceladas', icon: CalendarClock },
    ],
  },
  {
    group: 'Planejar',
    items: [
      { to: '/metas', label: 'Metas', icon: Target },
      { to: '/simulador', label: 'Simulador: e se…?', icon: Sparkles },
      { to: '/investimentos', label: 'Investimentos', icon: PiggyBank },
    ],
  },
  {
    group: 'Ferramentas',
    items: [
      { to: '/importar', label: 'Importar extrato', icon: FileUp },
      { to: '/regras', label: 'Categorias automáticas', icon: Tags },
      { to: '/configuracoes', label: 'Configurações', icon: Settings },
    ],
  },
];

/** Atalhos da barra de baixo no celular (o "+" fica no meio). */
const DOCK: Item[] = [
  { to: '/', label: 'Início', icon: Home },
  { to: '/lancamentos', label: 'Gastos', icon: ArrowLeftRight },
  { to: '/cartoes', label: 'Cartões', icon: CreditCard },
];

function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'light');
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
    setTheme(next);
  };
  return { theme, toggle };
}

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="space-y-5">
      {NAV.map((g) => (
        <div key={g.group}>
          <div className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">{g.group}</div>
          <ul className="space-y-0.5">
            {g.items.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cx(
                      'flex items-center gap-2.5 rounded-full px-3 py-2 text-sm transition-colors',
                      isActive ? 'bg-surface-solid font-semibold text-ink shadow-[0_2px_10px_-4px_rgb(var(--shadow)/0.35)]' : 'text-ink-2 hover:bg-sunken hover:text-ink',
                    )
                  }
                >
                  <Icon className="size-[18px] shrink-0" strokeWidth={1.9} aria-hidden />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="9" fill="var(--accent)" />
        <path d="M8 22h16M8 16h11M8 10h16" stroke="var(--accent-ink)" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span className="text-[18px] font-bold tracking-[-0.02em]">Financeiro</span>
    </div>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="grid size-10 place-items-center rounded-full border border-rim bg-surface-solid/70 text-ink-2 hover:bg-surface-solid hover:text-ink">
      {children}
    </button>
  );
}

export function Layout() {
  const { user, logout } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const newEntry = () => navigate('/lancamentos?novo=1');
  const ThemeIcon = theme === 'dark' ? Sun : Moon;
  const themeLabel = theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro';

  // Ao abrir o app: materializa parcelas e contas fixas que venceram (idempotente).
  useEffect(() => {
    post<{ installmentsPosted: number; recurringGenerated: number }>('/processing/run')
      .then((r) => (r.installmentsPosted || r.recurringGenerated ? qc.invalidateQueries() : undefined))
      .catch(() => undefined);
  }, [qc]);

  useEffect(() => setMenuOpen(false), [location.pathname]);

  return (
    <div className="mx-auto min-h-screen max-w-[1440px] gap-4 p-3 sm:p-4 lg:grid lg:grid-cols-[260px_1fr] lg:p-5">
      {/* Computador: menu lateral de vidro */}
      <aside className="glass sticky top-5 hidden h-[calc(100vh-40px)] flex-col gap-5 overflow-y-auto rounded-[28px] p-4 lg:flex">
        <div className="px-1">
          <Brand />
        </div>
        <button type="button" onClick={newEntry} className="flex h-11 items-center justify-center gap-2 rounded-full bg-accent font-semibold text-accent-ink shadow-[0_6px_18px_-8px_var(--accent)] hover:bg-accent-hover">
          <Plus className="size-5" aria-hidden /> Novo gasto ou ganho
        </button>
        <div className="flex-1">
          <Nav />
        </div>
        <div className="flex items-center gap-2 border-t border-rule pt-4">
          <div className="min-w-0 flex-1 truncate px-1 text-sm font-medium text-ink-2">{user?.name}</div>
          <IconButton label={themeLabel} onClick={toggle}>
            <ThemeIcon className="size-[18px]" aria-hidden />
          </IconButton>
          <IconButton label="Sair" onClick={logout}>
            <LogOut className="size-[18px]" aria-hidden />
          </IconButton>
        </div>
      </aside>

      {/* Celular: barra de topo */}
      <header className="glass mb-3 flex items-center justify-between rounded-full py-2 pl-4 pr-2 lg:hidden">
        <Brand />
        <div className="flex gap-1.5">
          <IconButton label={themeLabel} onClick={toggle}>
            <ThemeIcon className="size-[18px]" aria-hidden />
          </IconButton>
          <IconButton label="Sair" onClick={logout}>
            <LogOut className="size-[18px]" aria-hidden />
          </IconButton>
        </div>
      </header>

      {/* Palco de vidro onde cada página aparece */}
      <main className="glass min-w-0 rounded-[28px] px-4 pb-28 pt-6 sm:px-8 sm:pt-8 lg:min-h-[calc(100vh-40px)] lg:px-10 lg:pb-10 lg:pt-9">
        <Outlet />
      </main>

      {/* Celular: barra de baixo */}
      <nav aria-label="Atalhos" className="glass fixed inset-x-3 bottom-[calc(10px+env(safe-area-inset-bottom))] z-40 flex items-center justify-between rounded-full p-1.5 lg:hidden">
        {DOCK.slice(0, 2).map((item) => (
          <DockLink key={item.to} {...item} />
        ))}
        <button type="button" onClick={newEntry} aria-label="Novo gasto ou ganho" className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-accent-ink shadow-[0_6px_18px_-6px_var(--accent)]">
          <Plus className="size-6" aria-hidden />
        </button>
        {DOCK.slice(2).map((item) => (
          <DockLink key={item.to} {...item} />
        ))}
        <button type="button" onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} className="flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] font-semibold text-ink-2">
          <Menu className="size-5" aria-hidden />
          Mais
        </button>
      </nav>

      {/* Celular: menu completo */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-[rgb(30_21_17/0.42)] backdrop-blur-[3px] lg:hidden" onMouseDown={(e) => e.target === e.currentTarget && setMenuOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Menu" className="max-h-[85vh] w-full overflow-y-auto rounded-t-[28px] border border-rim bg-surface-solid p-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
            <div className="mb-3 flex items-center justify-between">
              <span className="px-1 text-sm font-medium text-ink-2">{user?.name}</span>
              <IconButton label="Fechar menu" onClick={() => setMenuOpen(false)}>
                <X className="size-[18px]" aria-hidden />
              </IconButton>
            </div>
            <Nav onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}

function DockLink({ to, label, icon: Icon }: Item) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) => cx('flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] font-semibold', isActive ? 'bg-surface-solid text-ink' : 'text-ink-2')}
    >
      <Icon className="size-5" aria-hidden />
      {label}
    </NavLink>
  );
}
