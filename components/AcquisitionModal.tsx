'use client';

import React, { useState } from 'react';
import { X, Check, Mail, ArrowRight } from 'lucide-react';
import { Artwork } from '@/types';
import { useDialogFocus } from '@/lib/use-dialog-focus';

interface AcquisitionModalProps {
  artwork: Artwork | null;
  initialType?: 'purchase' | 'visit';
  onClose: () => void;
}

export const AcquisitionModal: React.FC<AcquisitionModalProps> = ({
  artwork,
  initialType = 'purchase',
  onClose,
}) => {
  const [inquiryType, setInquiryType] = useState<'purchase' | 'visit'>(initialType);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedMailto, setGeneratedMailto] = useState<string>('');

  // Dialog semantics: initial focus, Escape close, Tab focus trap & restoration
  const dialogRef = useDialogFocus(artwork !== null, onClose);

  if (!artwork) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const subject = `Poptávka: [${artwork.code}] ${artwork.title} – ${formData.name}`;
    const body = `Dobrý den,\n\nzasílám poptávku k dílu:\n• Název díla: ${artwork.title} (${artwork.code})\n• Materiál: ${artwork.material}\n• Rozměry: ${artwork.dimensions.height} × ${artwork.dimensions.width} × ${artwork.dimensions.depth} cm (${artwork.dimensions.weight} kg)\n• Typ poptávky: ${inquiryType === 'purchase' ? 'Zájem o koupi díla' : 'Žádost o osobní návštěvu ateliéru'}\n\nKontaktní údaje zájemce:\n• Jméno: ${formData.name}\n• E-mail: ${formData.email}\n• Telefon: ${formData.phone}\n\nDoplňující zpráva:\n${formData.message || 'Bez doplňující zprávy.'}\n\nS pozdravem,\n${formData.name}`;

    const mailto = `mailto:atelier@viktormarek.cz?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setGeneratedMailto(mailto);

    // Attempt to open native email client; confirmation UI exposes a manual mailto fallback link.
    try {
      window.location.href = mailto;
    } catch (error: unknown) {
      const reason =
        error instanceof Error
          ? `${error.name}: ${error.message.replace(/mailto:[^\s'"]+/gi, 'mailto:[redacted]')}`
          : 'Unknown navigation error';
      console.warn('Automatic mailto navigation blocked; manual fallback link remains available.', {
        artworkCode: artwork.code,
        inquiryType,
        reason,
      });
    }

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop (mouse affordance; keyboard users close via Esc / close button) */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      {/* Modal Surface (Zero-Smog: 1 outer border, hairlines only, my-auto scroll-safe) */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="acquisition-modal-title"
        tabIndex={-1}
        className="relative my-auto bg-[#FAF9F6] border border-[#E5E2DA] max-w-lg w-full p-6 sm:p-8 z-10 focus:outline-none"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-[#666560] hover:text-[#121214] hover:bg-[#F4F2EE] transition-colors"
          title="Zavřít formulář"
          aria-label="Zavřít formulář"
        >
          <X className="w-5 h-5" />
        </button>

        {isSubmitted ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#EBF2EF] text-[#2D4F44] mx-auto flex items-center justify-center border border-[#2D4F44]/20">
              <Check className="w-6 h-6" />
            </div>
            <h3
              id="acquisition-modal-title"
              className="font-serif-sculpture text-2xl text-[#121214]"
            >
              Poptávka byla připravena k odeslání
            </h3>
            <p className="text-sm text-[#666560] leading-relaxed max-w-sm mx-auto">
              Děkujeme za Váš zájem o plastiku <strong className="text-[#121214]">{artwork.title}</strong> ({artwork.code}).
              Váš e-mailový klient by se měl automaticky otevřít s předvyplněnými údaji pro ateliér.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              {generatedMailto && (
                <a
                  href={generatedMailto}
                  className="w-full sm:w-auto px-5 py-2.5 bg-[#121214] text-white text-xs uppercase tracking-wider font-medium hover:bg-black transition-colors flex items-center justify-center gap-2"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Otevřít v e-mailu</span>
                </a>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-2.5 border border-[#D4D0C5] text-[#121214] text-xs uppercase tracking-wider font-medium hover:border-[#121214] transition-colors"
              >
                Zavřít
              </button>
            </div>
            <p className="text-[11px] text-[#63615B] pt-2">
              Případně pište přímo na <a href="mailto:atelier@viktormarek.cz" className="underline hover:text-[#121214]">atelier@viktormarek.cz</a> nebo volejte <a href="tel:+420777890123" className="underline hover:text-[#121214]">+420 777 890 123</a>.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <span className="text-[11px] uppercase tracking-widest text-[#63615B] font-mono">
                {artwork.code} · Akviziční formulář
              </span>
              <h3
                id="acquisition-modal-title"
                className="font-serif-sculpture text-2xl text-[#121214] mt-1"
              >
                {artwork.title}
              </h3>
              <p className="text-xs text-[#666560] mt-0.5">
                {artwork.material} · {artwork.dimensions.height} × {artwork.dimensions.width} cm
                {artwork.price ? ` · ${artwork.price}` : ''}
              </p>
            </div>

            {/* Inquiry Track Selector (Dual-Track) */}
            <div className="grid grid-cols-2 gap-2 border-b border-[#E5E2DA] pb-4">
              <button
                type="button"
                onClick={() => setInquiryType('purchase')}
                className={`py-2 px-3 text-xs uppercase tracking-wider text-center border transition-all ${
                  inquiryType === 'purchase'
                    ? 'bg-[#121214] text-white border-[#121214] font-medium'
                    : 'bg-white text-[#666560] border-[#E5E2DA] hover:border-[#121214]'
                }`}
              >
                Poptávka koupě
              </button>
              <button
                type="button"
                onClick={() => setInquiryType('visit')}
                className={`py-2 px-3 text-xs uppercase tracking-wider text-center border transition-all ${
                  inquiryType === 'visit'
                    ? 'bg-[#121214] text-white border-[#121214] font-medium'
                    : 'bg-white text-[#666560] border-[#E5E2DA] hover:border-[#121214]'
                }`}
              >
                Návštěva v ateliéru
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="acquisition-name"
                  className="block text-[11px] uppercase tracking-wider text-[#666560] mb-1"
                >
                  Jméno a příjmení *
                </label>
                <input
                  id="acquisition-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="např. Ing. Petr Novák"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D4D0C5] text-sm text-[#121214] placeholder:text-[#8A8880] transition-colors focus:outline-none focus:border-[#121214]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="acquisition-email"
                    className="block text-[11px] uppercase tracking-wider text-[#666560] mb-1"
                  >
                    E-mailová adresa *
                  </label>
                  <input
                    id="acquisition-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="vas@email.cz"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D4D0C5] text-sm text-[#121214] placeholder:text-[#8A8880] transition-colors focus:outline-none focus:border-[#121214]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="acquisition-phone"
                    className="block text-[11px] uppercase tracking-wider text-[#666560] mb-1"
                  >
                    Telefonní číslo *
                  </label>
                  <input
                    id="acquisition-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+420 777 000 000"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D4D0C5] text-sm text-[#121214] placeholder:text-[#8A8880] transition-colors focus:outline-none focus:border-[#121214]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="acquisition-message"
                  className="block text-[11px] uppercase tracking-wider text-[#666560] mb-1"
                >
                  {inquiryType === 'purchase'
                    ? 'Doplňující dotaz (např. doprava, umístění, fakturace)'
                    : 'Preferovaný termín návštěvy ateliéru'}
                </label>
                <textarea
                  id="acquisition-message"
                  name="message"
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder={
                    inquiryType === 'purchase'
                      ? 'Rád bych se informoval o možnostech instalace v interiéru rodinného domu...'
                      : 'Mám zájem o prohlídku díla v ateliéru v Holešovicích příští týden...'
                  }
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D4D0C5] text-sm text-[#121214] placeholder:text-[#8A8880] transition-colors focus:outline-none focus:border-[#121214] resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 bg-[#121214] text-white text-xs uppercase tracking-wider font-medium hover:bg-black transition-colors flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <span>Odesílám poptávku...</span>
                  ) : (
                    <>
                      <span>
                        {inquiryType === 'purchase'
                          ? 'Odeslat nezávaznou poptávku'
                          : 'Požádat o termín v ateliéru'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>

              <p className="text-[11px] text-[#63615B] text-center">
                Odeslání je nezávazné. Vaše kontaktní údaje slouží výhradně pro komunikaci s autorem.
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
