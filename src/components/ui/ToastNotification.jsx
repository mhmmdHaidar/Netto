import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

/**
 * Notifikasi status ringkas datar yang mendukung penutupan via tombol maupun Escape.
 */
export default function ToastNotification({ toast, onClose }) {
  useEffect(() => {
    if (!toast) {
      return undefined;
    }
    const timer = setTimeout(() => {
      onClose();
    }, 3600);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [toast, onClose]);

  if (!toast) {
    return null;
  }

  const toneStyles = {
    success: {
      border: 'border-[#0F7B4E]',
      iconColor: 'text-[#0F7B4E]',
      Icon: CheckCircle2,
    },
    error: {
      border: 'border-[#D73A31]',
      iconColor: 'text-[#D73A31]',
      Icon: AlertCircle,
    },
    info: {
      border: 'border-[#533AFD]',
      iconColor: 'text-[#533AFD]',
      Icon: Info,
    },
  };

  const current = toneStyles[toast.tone] || toneStyles.info;
  const StatusIcon = current.Icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed right-4 bottom-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-[6px] border bg-white py-2 pr-2 pl-3.5 text-[#061B31] sm:right-6 sm:bottom-6 sm:max-w-md ${current.border}`}
    >
      <StatusIcon className={`h-4 w-4 shrink-0 ${current.iconColor}`} aria-hidden="true" />
      <p className="text-[14px] leading-[20px] text-[#061B31]">{toast.message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[4px] text-[#556375] transition-colors hover:bg-[#F6F9FC] hover:text-[#061B31]"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
