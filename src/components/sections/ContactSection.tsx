import { useState, type SyntheticEvent } from 'react';
import { BRAND_CONTENT } from '../../content/brand';
import { MagneticButton } from '../motion/MagneticButton';
import { RevealHeadline } from '../motion/RevealHeadline';
import type { SelectedDrinkOrder } from './MenuSection';

type SubmitStatus = 'idle' | 'loading' | 'success' | 'error';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

interface ContactSectionProps {
  selectedDrink: SelectedDrinkOrder | null;
}

export function ContactSection({ selectedDrink }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [simulateError, setSimulateError] = useState(false);
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter at least 2 characters for your name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 8) {
      next.message = 'Please include a short note (at least 8 characters).';
    }
    return next;
  };

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'loading') return;

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setStatus('loading');
    window.setTimeout(() => {
      if (simulateError || email.toLowerCase().includes('error@')) {
        setStatus('error');
      } else {
        setStatus('success');
      }
    }, 900);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setErrors({});
    setStatus('idle');
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-[#E9C79A]/15 bg-[#050302] py-24 lg:py-32"
    >
      <div className="spark-container">
        <div className="spark-grid items-start gap-y-12">
          <div className="col-span-4 flex flex-col gap-4 md:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E9C79A]">
              {BRAND_CONTENT.contact.eyebrow}
            </p>
            <RevealHeadline
              id="contact-heading"
              text={BRAND_CONTENT.contact.heading}
              className="font-display font-normal text-[#F6EBDD]"
              style={{ fontSize: 'var(--type-display-lg)', lineHeight: 1.06 }}
            />
            <p className="text-[#E9C79A]/90">{BRAND_CONTENT.contact.subtitle}</p>
            <p className="pt-2 text-sm text-[#E9C79A]/70">
              Direct: {BRAND_CONTENT.contact.emailPlaceholder}
            </p>
          </div>

          <div className="col-span-4 md:col-span-7">
            {status === 'success' ? (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-col items-start gap-6 rounded-3xl border border-[#E9C79A]/35 bg-[#3A1F0E]/35 p-8"
              >
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E9C79A]">
                  Confirmed
                </span>
                <p className="font-display text-2xl text-[#F6EBDD]">
                  {BRAND_CONTENT.contact.successMessage}
                </p>
                <MagneticButton
                  type="button"
                  onClick={handleReset}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-[#C8832F] px-6 text-sm font-semibold text-black hover:bg-[#D9943E] active:scale-[0.97]"
                >
                  Send Another Note
                </MagneticButton>
              </div>
            ) : (
              <form
                noValidate
                onSubmit={handleSubmit}
                className="flex flex-col gap-6 rounded-3xl border border-[#E9C79A]/15 bg-black p-6 sm:p-8"
              >
                {selectedDrink && (
                  <p className="rounded-xl border border-[#E9C79A]/20 bg-[#080503] px-4 py-2.5 text-xs tracking-[0.06em] text-[#E9C79A]">
                    Inquiring about:{' '}
                    <strong className="text-[#F6EBDD]">{selectedDrink.drinkName}</strong> (
                    {selectedDrink.sizeLabel})
                  </p>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="contact-name"
                      className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E9C79A]"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      disabled={status === 'loading'}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      placeholder="Your name"
                      className="h-12 rounded-xl border border-[#E9C79A]/25 bg-[#080503] px-4 text-base text-[#F6EBDD] placeholder:text-[#E9C79A]/40 motion-fast transition-colors focus:border-[#C8832F] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    {errors.name && (
                      <p id="contact-name-error" role="alert" className="text-xs text-[#E9C79A]">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="contact-email"
                      className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E9C79A]"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      disabled={status === 'loading'}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      placeholder="you@domain.com"
                      className="h-12 rounded-xl border border-[#E9C79A]/25 bg-[#080503] px-4 text-base text-[#F6EBDD] placeholder:text-[#E9C79A]/40 motion-fast transition-colors focus:border-[#C8832F] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    {errors.email && (
                      <p id="contact-email-error" role="alert" className="text-xs text-[#E9C79A]">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="contact-message"
                    className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E9C79A]"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    disabled={status === 'loading'}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    placeholder="Wholesale inquiry, bar popup, or roast notes…"
                    className="rounded-xl border border-[#E9C79A]/25 bg-[#080503] p-4 text-base text-[#F6EBDD] placeholder:text-[#E9C79A]/40 motion-fast transition-colors focus:border-[#C8832F] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  />
                  {errors.message && (
                    <p id="contact-message-error" role="alert" className="text-xs text-[#E9C79A]">
                      {errors.message}
                    </p>
                  )}
                </div>

                {status === 'error' && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#E9C79A]/50 bg-[#3A1F0E]/55 px-4 py-3 text-sm text-[#F6EBDD]"
                  >
                    {BRAND_CONTENT.contact.errorMessage}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs text-[#E9C79A]/75">
                    <input
                      type="checkbox"
                      checked={simulateError}
                      disabled={status === 'loading'}
                      onChange={(e) => {
                        setSimulateError(e.target.checked);
                      }}
                      className="h-4 w-4 accent-[#C8832F]"
                    />
                    <span>Simulate error state [PREVIEW]</span>
                  </label>

                  <MagneticButton
                    type="submit"
                    disabled={status === 'loading'}
                    aria-busy={status === 'loading'}
                    className="inline-flex h-12 min-w-[168px] items-center justify-center gap-2.5 rounded-full bg-[#C8832F] px-7 text-sm font-semibold tracking-[0.04em] text-black hover:bg-[#D9943E] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {status === 'loading' ? (
                      <>
                        <span
                          aria-hidden="true"
                          className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black"
                        />
                        <span>{BRAND_CONTENT.contact.loadingLabel}</span>
                      </>
                    ) : (
                      <span>
                        {status === 'error' ? 'Retry Send' : BRAND_CONTENT.contact.submitLabel}
                      </span>
                    )}
                  </MagneticButton>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ContactSection;
