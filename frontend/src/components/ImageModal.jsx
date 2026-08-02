import React from 'react';
import { X } from 'lucide-react';

export default function ImageModal({ imageUrl, title, onClose }) {
  if (!imageUrl) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 p-2 text-white/80 hover:text-white bg-slate-800/80 rounded-full transition-all hover:scale-110"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Image Display */}
        <div className="rounded-2xl overflow-hidden border border-borderMain shadow-2xl bg-bgCardSolid max-h-[80vh] flex items-center justify-center">
          <img
            src={imageUrl}
            alt={title || 'Item Image'}
            className="max-w-full max-h-[80vh] object-contain"
          />
        </div>

        {title && (
          <div className="mt-3 text-center text-sm font-semibold text-textMain bg-bgCardSolid px-4 py-1.5 rounded-full border border-borderMain">
            {title}
          </div>
        )}

      </div>
    </div>
  );
}
