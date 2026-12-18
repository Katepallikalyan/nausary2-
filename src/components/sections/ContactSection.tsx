import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { BUSINESS_CONFIG, buildWhatsAppLink } from '../../config/businessConfig';

interface ContactSectionProps {
  preselectedService?: string;
}

interface QuoteFormState {
  name: string;
  phone: string;
  email: string;
  serviceType: string;
  spaceScale: string;
  cityArea: string;
  notes: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ preselectedService }) => {
  const [form, setForm] = useState<QuoteFormState>({
    name: '',
    phone: '',
    email: '',
    serviceType: preselectedService || 'Terrace Garden Development',
    spaceScale: '400 – 1,200 sq.ft',
    cityArea: '',
    notes: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof QuoteFormState, string>>>({});
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setForm((prev) => ({ ...prev, serviceType: preselectedService }));
    }
  }, [preselectedService]);

  const validate = (): boolean => {
    const next: Partial<Record<keyof QuoteFormState, string>> = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 8) {
      next.phone = 'Enter a valid phone or WhatsApp number.';
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = 'Enter a valid email address or leave blank.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const summaryText = `Hello ${BUSINESS_CONFIG.brandName}, Landscaping Quotation Request:\n• Client: ${form.name}\n• Phone: ${form.phone}\n• Service: ${form.serviceType}\n• Area: ${form.spaceScale}\n• Location: ${form.cityArea || 'Not specified'}\n• Notes: ${form.notes || 'None'}`;
    setSubmittedSummary(summaryText);
  };

  const whatsappPrefillUrl = buildWhatsAppLink(
    submittedSummary ||
      `Hello ${BUSINESS_CONFIG.brandName}, I would like to schedule a site consultation for ${form.serviceType} (${form.spaceScale}).`
  );

  return (
    <section id="contact" className="bg-beige-warm py-20 text-ink-dark sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left Column: Configurable Nursery Address, Hours & Interactive Google Map */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
                Visit &amp; Direct Desk
              </p>
              <h2 className="font-display mt-3 text-4xl font-medium leading-[1.08] sm:text-5xl">
                Walk our botanical estate or request a site visit.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                All contact info, WhatsApp numbers, hours, and Google Maps coordinates below are
                centrally driven from <code className="rounded bg-ivory px-1.5 py-0.5 text-xs">businessConfig.ts</code>.
              </p>

              <div className="mt-7 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink-dark">Conservatory Address</p>
                    <p className="text-ink-muted">{BUSINESS_CONFIG.address.fullLine}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink-dark">Telephone &amp; Click-to-Call</p>
                    <a
                      href={BUSINESS_CONFIG.phoneHref}
                      className="inline-block font-medium text-forest-deep underline decoration-gold-champagne/60 underline-offset-4 hover:text-gold-deep tabular-nums"
                    >
                      {BUSINESS_CONFIG.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink-dark">Concierge Desk</p>
                    <a
                      href={`mailto:${BUSINESS_CONFIG.email}`}
                      className="text-ink-muted hover:text-forest-deep underline decoration-ink-dark/25 underline-offset-4"
                    >
                      {BUSINESS_CONFIG.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink-dark">Nursery Hours</p>
                    <p className="text-ink-muted">{BUSINESS_CONFIG.hours.weekdays}</p>
                    <p className="text-ink-muted">{BUSINESS_CONFIG.hours.weekends}</p>
                    <p className="text-xs italic text-ink-muted mt-0.5">
                      {BUSINESS_CONFIG.hours.notes}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Google Maps Integration */}
            <div className="overflow-hidden rounded-2xl border border-ink-dark/15 bg-ivory shadow-md">
              <div className="relative h-64 w-full bg-beige-stone">
                <iframe
                  title={`Google Map location for ${BUSINESS_CONFIG.brandName}`}
                  src={BUSINESS_CONFIG.coordinates.googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                  allowFullScreen
                />
              </div>
              <div className="flex items-center justify-between gap-3 bg-ivory px-4 py-3 text-xs">
                <span className="font-medium text-ink-dark">
                  {BUSINESS_CONFIG.address.locality}, {BUSINESS_CONFIG.address.city}
                </span>
                <a
                  href={BUSINESS_CONFIG.coordinates.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-forest-deep hover:text-gold-deep"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Landscaping Quotation Request Form */}
          <div
            id="quote-request"
            className="rounded-2xl border border-ink-dark/15 bg-ivory p-6 shadow-xl sm:p-10 lg:col-span-7"
          >
            <p className="text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase">
              Landscaping &amp; Nursery Quotation
            </p>
            <h3 className="font-display mt-2 text-3xl font-medium text-ink-dark sm:text-4xl">
              Request a tailored garden or terrace proposal
            </h3>
            <p className="mt-2 text-sm text-ink-muted">
              Share your approximate dimensions and project type. Receive an initial architectural
              scope briefing or dispatch directly to our WhatsApp desk.
            </p>

            {submittedSummary ? (
              <div
                className="mt-8 rounded-2xl border border-forest-sage/35 bg-forest-deep p-6 text-ivory"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-6 w-6 text-gold-champagne" aria-hidden="true" />
                  <h4 className="font-display text-2xl font-medium">
                    Consultation Dossier Prepared
                  </h4>
                </div>
                <p className="mt-2 text-sm text-ink-mist">
                  Your quotation brief has been formatted below (demo showcase mode — no external
                  database charge required). Send directly to WhatsApp for immediate scheduling or
                  edit your brief.
                </p>

                <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-gold-champagne/25 bg-forest-rich p-4 font-sans text-xs leading-relaxed text-ivory">
                  {submittedSummary}
                </pre>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={whatsappPrefillUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gold-champagne px-6 text-sm font-semibold text-forest-deep transition hover:bg-gold-bright"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Send Brief via WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedSummary(null)}
                    className="inline-flex min-h-[46px] items-center rounded-full border border-gold-champagne/35 px-5 text-sm font-medium text-ivory hover:border-gold-bright"
                  >
                    Edit Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="quote-name"
                      className="block text-xs font-semibold text-ink-dark"
                    >
                      Full Name <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g., Aarav Deshmukh"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-ink-dark/20 bg-white px-4 text-sm text-ink-dark focus:border-forest-deep focus:outline-none"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-700" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-phone"
                      className="block text-xs font-semibold text-ink-dark"
                    >
                      Phone / WhatsApp <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98XXX XXXXX"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-ink-dark/20 bg-white px-4 text-sm text-ink-dark focus:border-forest-deep focus:outline-none"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-700" role="alert">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="quote-service"
                      className="block text-xs font-semibold text-ink-dark"
                    >
                      Project Discipline
                    </label>
                    <select
                      id="quote-service"
                      value={form.serviceType}
                      onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-ink-dark/20 bg-white px-4 text-sm text-ink-dark focus:border-forest-deep focus:outline-none"
                    >
                      <option value="Terrace Garden Development">Terrace Garden Development</option>
                      <option value="Garden Landscaping">Architectural Garden Landscaping</option>
                      <option value="Commercial & Residential">
                        Commercial Atrium &amp; Villa Maintenance
                      </option>
                      <option value="Specimen Plant Curation">
                        Indoor / Bonsai Specimen Curation
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-area"
                      className="block text-xs font-semibold text-ink-dark"
                    >
                      Approximate Footprint
                    </label>
                    <select
                      id="quote-area"
                      value={form.spaceScale}
                      onChange={(e) => setForm({ ...form, spaceScale: e.target.value })}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-ink-dark/20 bg-white px-4 text-sm text-ink-dark focus:border-forest-deep focus:outline-none"
                    >
                      <option value="Under 400 sq.ft (Balcony / Patio)">
                        Under 400 sq.ft (Balcony / Patio)
                      </option>
                      <option value="400 – 1,200 sq.ft">400 – 1,200 sq.ft (Terrace / Court)</option>
                      <option value="1,200 – 4,000 sq.ft">1,200 – 4,000 sq.ft (Villa Lawn)</option>
                      <option value="4,000+ sq.ft Estate / Commercial">
                        4,000+ sq.ft Estate / Commercial
                      </option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="quote-email"
                      className="block text-xs font-semibold text-ink-dark"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@example.com"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-ink-dark/20 bg-white px-4 text-sm text-ink-dark focus:border-forest-deep focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-700" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-city"
                      className="block text-xs font-semibold text-ink-dark"
                    >
                      Neighbourhood / Site Locality
                    </label>
                    <input
                      id="quote-city"
                      type="text"
                      value={form.cityArea}
                      onChange={(e) => setForm({ ...form, cityArea: e.target.value })}
                      placeholder="e.g., Sadashivanagar / Indiranagar"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-ink-dark/20 bg-white px-4 text-sm text-ink-dark focus:border-forest-deep focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quote-notes"
                    className="block text-xs font-semibold text-ink-dark"
                  >
                    Sunlight Conditions, Pergola Ideas, or Preferred Plants
                  </label>
                  <textarea
                    id="quote-notes"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Mention waterproofing status, shaded vs sunny terrace hours, water features, or bonsai preferences..."
                    className="mt-1.5 w-full rounded-xl border border-ink-dark/20 bg-white p-4 text-sm text-ink-dark focus:border-forest-deep focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-forest-deep px-7 py-3 text-sm font-semibold text-ivory transition hover:bg-forest-moss"
                  >
                    <Send className="h-4 w-4 text-gold-champagne" aria-hidden="true" />
                    Prepare Quotation Brief
                  </button>

                  <a
                    href={whatsappPrefillUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-forest-deep px-6 py-3 text-sm font-semibold text-forest-deep transition hover:bg-forest-deep hover:text-ivory"
                  >
                    <MessageCircle className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                    Quick Chat on WhatsApp
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
