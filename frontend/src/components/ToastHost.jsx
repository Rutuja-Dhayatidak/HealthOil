import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { toast } from '../utils/toast';

export default function ToastHost() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    return toast.subscribe((newToast) => {
      setItems((prev) => [...prev.slice(-3), newToast]);
      setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== newToast.id));
      }, newToast.duration || 3500);
    });
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
      {items.map((item) => {
        const isError = item.type === 'error';
        const isSuccess = item.type === 'success';
        return (
          <div
            key={item.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3.5 rounded-2xl shadow-xl border backdrop-blur-md text-left transition-all ${
              isError
                ? 'bg-rose-50/95 border-rose-200 text-rose-900'
                : isSuccess
                  ? 'bg-[#002F24]/95 border-[#E3AE3D]/40 text-white'
                  : 'bg-white/95 border-[#143320]/15 text-[#143320]'
            }`}
          >
            {isError ? (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            ) : isSuccess ? (
              <CheckCircle2 className="w-4 h-4 text-[#E3AE3D] shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-[#C88D28] shrink-0 mt-0.5" />
            )}
            <p className="text-xs font-bold leading-relaxed flex-1">{item.message}</p>
            <button
              type="button"
              onClick={() => setItems((prev) => prev.filter((t) => t.id !== item.id))}
              className={`p-0.5 rounded-md cursor-pointer bg-transparent border-none shrink-0 ${
                isSuccess ? 'text-white/70 hover:text-white' : 'text-gray-400 hover:text-gray-700'
              }`}
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
