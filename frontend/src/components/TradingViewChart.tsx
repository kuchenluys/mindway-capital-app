import React, { useEffect, useId, useState } from 'react';

interface TradingViewChartProps {
  symbol?: string;
  interval?: string;
  height?: number;
  showToolbar?: boolean;
}

declare global {
  interface Window {
    TradingView?: { widget: new (options: Record<string, unknown>) => unknown };
  }
}

const TV_SCRIPT = 'https://s3.tradingview.com/tv.js';

// Carga tv.js una sola vez para toda la app
const loadTradingView = (): Promise<void> =>
  new Promise((resolve, reject) => {
    if (window.TradingView) return resolve();
    let script = document.querySelector<HTMLScriptElement>(`script[src="${TV_SCRIPT}"]`);
    if (!script) {
      script = document.createElement('script');
      script.src = TV_SCRIPT;
      script.async = true;
      document.body.appendChild(script);
    }
    script.addEventListener('load', () => resolve());
    script.addEventListener('error', () => reject(new Error('No se pudo cargar TradingView')));
  });

// Enlace al gráfico completo en tradingview.com (se abre con la sesión del usuario)
export const tradingViewUrl = (symbol: string, interval: string) =>
  `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(interval)}`;

export const TradingViewChart: React.FC<TradingViewChartProps> = ({
  symbol = 'XAUUSD',
  interval = '15',
  height = 500,
  showToolbar = true,
}) => {
  const containerId = `tv-${useId().replace(/:/g, '')}`;
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadTradingView()
      .then(() => {
        if (cancelled || !window.TradingView || !document.getElementById(containerId)) return;
        new window.TradingView.widget({
          autosize: true,
          hide_top_toolbar: !showToolbar,
          symbol,
          interval,
          timezone: 'Etc/UTC',
          theme: 'dark',
          style: '1',
          locale: 'es',
          toolbar_bg: '#0f172a',
          enable_publishing: false,
          allow_symbol_change: true,
          container_id: containerId,
        });
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      const el = document.getElementById(containerId);
      if (el) el.innerHTML = '';
    };
  }, [symbol, interval, showToolbar, containerId]);

  // Esc cierra la pantalla completa y se bloquea el scroll de fondo
  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setExpanded(false);
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [expanded]);

  const buttonClass =
    'px-3 py-1.5 rounded-lg text-xs font-medium bg-dark-700 hover:bg-dark-600 text-dark-100 border border-dark-600 transition';

  return (
    <div
      className={
        expanded
          ? 'fixed inset-0 z-50 bg-dark-900 p-4 flex flex-col gap-3'
          : 'w-full flex flex-col gap-2'
      }
    >
      <div className="flex items-center justify-end gap-2">
        <button type="button" className={buttonClass} onClick={() => setExpanded(!expanded)}>
          {expanded ? '✕ Cerrar pantalla completa' : '⛶ Pantalla completa'}
        </button>
        <a
          href={tradingViewUrl(symbol, interval)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass}
          title="Abre el gráfico en tradingview.com con tu cuenta, indicadores y plantillas"
        >
          ↗ Abrir en TradingView (mi cuenta)
        </a>
      </div>
      <div
        className="w-full rounded-lg border border-gold-600/30 bg-gray-900/50 overflow-hidden"
        style={expanded ? { flex: 1 } : { height: `${height}px` }}
      >
        {failed ? (
          <div className="h-full flex items-center justify-center text-dark-400 text-sm p-6 text-center">
            No se pudo cargar el gráfico. Revisa tu conexión o ábrelo directamente en TradingView.
          </div>
        ) : (
          <div id={containerId} className="w-full h-full" />
        )}
      </div>
    </div>
  );
};

export default TradingViewChart;
