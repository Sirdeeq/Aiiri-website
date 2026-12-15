import { useEffect, useId, useState } from 'react';
import { X } from 'lucide-react';
import { AVC_WHATSAPP, OPEN_WHATSAPP_JOIN_EVENT } from '@/config/community';

function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.15 6.43 2.15 11.89c0 1.77.46 3.45 1.28 4.9L2 22l5.35-1.4a9.86 9.86 0 0 0 4.69 1.2h.01c5.46 0 9.89-4.43 9.89-9.89C21.94 6.43 17.5 2 12.04 2Zm5.76 14.16c-.24.68-1.4 1.25-1.94 1.33-.5.07-1.13.1-1.83-.11-.42-.13-.97-.32-1.67-.62-2.94-1.27-4.86-4.23-5.01-4.43-.15-.2-1.22-1.62-1.22-3.09 0-1.47.77-2.19 1.04-2.49.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.24.6.82 2.07.89 2.22.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.6.17.3.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.45.3.15.46.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.34.08.13.08.74-.16 1.42Z" />
    </svg>
  );
}

export function WhatsAppJoinWidget() {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_WHATSAPP_JOIN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_WHATSAPP_JOIN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_rgba(37,211,102,0.45)] transition hover:scale-105 hover:bg-[#1ebe5d] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 sm:bottom-6 sm:right-6 sm:h-16 sm:w-16"
        aria-label="Join the AVC Community WhatsApp group"
      >
        <WhatsAppGlyph className="h-8 w-8 sm:h-9 sm:w-9" />
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
          <button
            type="button"
            className="absolute inset-0 bg-[#0f1c16]/70"
            aria-label="Close WhatsApp join panel"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#dce3df] px-5 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#245240]">AVC Community</p>
                <h2 id={titleId} className="mt-1 font-display text-lg font-bold text-[#17251d] sm:text-xl">
                  {AVC_WHATSAPP.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-2 text-[#4a5751] hover:bg-[#f0f3f1]"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto px-5 py-4">
              <p className="text-sm leading-relaxed text-[#4a5751]">{AVC_WHATSAPP.body}</p>
              <img
                src={AVC_WHATSAPP.flyerSrc}
                alt={AVC_WHATSAPP.flyerAlt}
                className="mt-4 w-full rounded-2xl border border-[#dce3df] object-contain"
              />
            </div>

            <div className="border-t border-[#dce3df] bg-[#f7f9f7] px-5 py-4">
              <a
                href={AVC_WHATSAPP.groupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1ebe5d]"
              >
                <WhatsAppGlyph className="h-5 w-5" />
                Join group
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
