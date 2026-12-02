import {
  ArrowUpRight,
  Binary,
  Braces,
  Code2,
  Hash,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { ToolId } from '../types/devtools';

interface NavItem {
  id: ToolId;
  label: string;
  description: string;
  icon: ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'json',
    label: 'JSON Formatter',
    description: 'Validar, formatear y minificar',
    icon: <Braces className="h-4 w-4" />,
  },
  {
    id: 'jwt',
    label: 'JWT Inspector',
    description: 'Header, Payload y claims temporales',
    icon: <KeyRound className="h-4 w-4" />,
  },
  {
    id: 'base64',
    label: 'Base64 & URL',
    description: 'Codificación UTF-8 bidireccional',
    icon: <Binary className="h-4 w-4" />,
  },
  {
    id: 'hash',
    label: 'Crypto Hasher',
    description: 'SHA-256 / SHA-512 · Web Crypto API',
    icon: <Hash className="h-4 w-4" />,
  },
];

interface SidebarProps {
  activeTool: ToolId;
  onSelectTool: (tool: ToolId) => void;
}

export function Sidebar({ activeTool, onSelectTool }: SidebarProps) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-border bg-surface md:w-72 md:border-r md:border-b-0">
      {/* Branding */}
      <div className="flex items-center justify-between border-b border-border px-5 py-4 md:block">
        <a href="/" className="flex items-center gap-3" aria-label="DSB inicio">
          <span className="flex h-11 w-14 items-center justify-center">
            <img
              src="/pc-monogram-white.svg"
              alt=""
              className="h-full w-full object-contain"
            />
          </span>
          <div>
            <h1
              className="text-base font-black tracking-[0.1em] text-white"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              DSB
            </h1>
            <p className="text-xs text-muted">DevSec Sandbox</p>
            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.16em] text-brand/70">
              Pedro Carranza · The Lab
            </p>
          </div>
        </a>
        <span className="inline-flex items-center gap-1.5 rounded-sm border border-status-ok/30 bg-status-ok/10 px-2.5 py-1 text-[11px] font-medium text-status-ok md:mt-3">
          <ShieldCheck className="h-3 w-3" />
          100% Client-Side
        </span>
      </div>

      {/* Navegación */}
      <nav className="flex gap-1.5 overflow-x-auto p-3 md:flex-1 md:flex-col md:overflow-visible">
        {NAV_ITEMS.map((item) => {
          const isActive = item.id === activeTool;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTool(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-w-max items-center gap-3 rounded px-3.5 py-2.5 text-left transition-colors duration-150 md:min-w-0 ${
                isActive
                  ? 'bg-brand/10 text-brand ring-1 ring-brand/40'
                  : 'text-slate-300 hover:bg-panel hover:text-white'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-sm ${
                  isActive ? 'bg-brand/20 text-brand' : 'bg-border/40 text-muted'
                }`}
              >
                {item.icon}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold leading-tight">{item.label}</span>
                <span className="hidden text-xs text-muted md:block">{item.description}</span>
              </span>
            </button>
          );
        })}
      </nav>

      <div className="mx-3 mb-3 flex flex-col gap-2 md:hidden">
        <a
          href="https://pedrocarranza.com"
          className="inline-flex min-h-10 items-center justify-center rounded-sm border border-brand/30 px-3 text-xs font-medium text-brand transition hover:bg-brand/10"
        >
          Volver a pedrocarranza.com
        </a>
        <a
          href="https://github.com/draexx/dev-sandbox"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 text-[11px] text-muted transition hover:text-brand"
        >
          <Code2 className="h-3.5 w-3.5" />
          Código abierto
          <ArrowUpRight className="h-3 w-3" />
        </a>
      </div>

      {/* Footer de atribución */}
      <div className="hidden border-t border-border px-5 py-3.5 md:block">
        <p className="text-xs text-muted leading-relaxed">
          Sin backend · sin telemetría · sin transmisión de datos.
        </p>
        <p className="mt-1.5 text-[11px] font-medium text-white/55">
          Pedro Carranza · The Lab
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <a
            href="https://pedrocarranza.com"
            className="text-[11px] text-brand/60 transition hover:text-brand"
          >
            pedrocarranza.com
          </a>
          <a
            href="https://github.com/draexx/dev-sandbox"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] text-muted transition hover:text-brand"
          >
            <Code2 className="h-3 w-3" />
            Código abierto
            <ArrowUpRight className="h-2.5 w-2.5" />
          </a>
        </div>
      </div>
    </aside>
  );
}
