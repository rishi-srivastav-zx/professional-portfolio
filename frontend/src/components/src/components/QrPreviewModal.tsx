import {useEffect} from 'react';
import {X} from 'lucide-react';

interface QrPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  qrImageUrl: string;
  displayName: string;
  amountLabel: string | null;
}

/**
 * Accessible lightbox modal for viewing a configured real UPI QR image at full size.
 */
export function QrPreviewModal({
  isOpen,
  onClose,
  qrImageUrl,
  displayName,
  amountLabel,
}: QrPreviewModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0F0E]/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl border border-[rgba(15,15,14,0.12)] bg-[#FFFFFF] p-6 shadow-xl animate-soft-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4">
          <div>
            <h3 id="qr-preview-title" className="font-display text-xl font-semibold text-[#0F0F0E]">
              UPI QR for {displayName}
            </h3>
            {amountLabel && (
              <p className="mt-1 text-sm text-[#5F5F5B] tabular-nums">
                Selected amount: {amountLabel}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR preview"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#5F5F5B] transition-colors hover:bg-[#ECECE9] hover:text-[#0F0F0E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-[rgba(15,15,14,0.1)] bg-[#F6F6F4] p-4">
          <img
            src={qrImageUrl}
            alt={`UPI QR code for ${displayName}`}
            referrerPolicy="no-referrer"
            className="mx-auto aspect-square w-full max-w-[280px] object-contain"
          />
        </div>

        <p className="mt-4 text-center text-xs leading-relaxed text-[#5F5F5B]">
          Scan this code with your preferred UPI app. Payment is completed outside this website.
        </p>
      </div>
    </div>
  );
}
