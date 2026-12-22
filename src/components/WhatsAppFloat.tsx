import { MessageCircle } from 'lucide-react';
import { WHATSAPP_NUMBER } from '../data/catalog';

const DEFAULT_WHATSAPP_MESSAGE = encodeURIComponent(
  'Assalam-o-Alaikum, I have a question about Anshaal Naturals spices and Himalayan pink salt.'
);

export function WhatsAppFloat() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${DEFAULT_WHATSAPP_MESSAGE}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Anshaal Naturals on WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#2F5330] px-4 py-3 text-[13.5px] font-semibold text-white shadow-[0_12px_28px_-6px_rgba(24,42,24,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#254226] focus:outline-none focus:ring-2 focus:ring-[#2F5330] focus:ring-offset-2"
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline">Chat on WhatsApp</span>
    </a>
  );
}
