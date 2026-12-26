import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Mail } from 'lucide-react';
import { useRouter } from '../lib/router';
import { usePageSeo } from '../lib/seo';
import { SERVICES } from '../data/services';

export function ContactPage() {
  const { search } = useRouter();
  const params = new URLSearchParams(search);
  const preselectedService = params.get('service') || '';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(
    SERVICES.some((s) => s.id === preselectedService) ? preselectedService : ''
  );
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (SERVICES.some((s) => s.id === preselectedService)) {
      setService(preselectedService);
    }
  }, [preselectedService]);

  usePageSeo({
    title: 'Contact — Rishi Srivastav | Discuss Your Project',
    description:
      'Get in touch with Rishi Srivastav to discuss a new website, full-stack web application, custom dashboard, redesign, or technical improvement.',
    canonicalPath: '/contact',
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selectedLabel =
      SERVICES.find((s) => s.id === service)?.title || 'General Project Inquiry';

    const subject = encodeURIComponent(`Project Inquiry: ${selectedLabel}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nService: ${selectedLabel}\n\nProject Details:\n${message}`
    );

    setSubmitted(true);
    window.location.href = `mailto:rishisrivastav4343@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <div className="bg-[#FAF9F7]">
      <section className="mx-auto max-w-[1280px] px-5 pt-12 pb-20 sm:px-8 sm:pt-16 lg:px-12 lg:pt-20 lg:pb-28">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="text-[13px] font-medium text-[#C2410C]">Contact</p>
            <h1 className="mt-4 font-display text-[clamp(2.35rem,4.4vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#18181B]">
              Start a conversation.
            </h1>
            <p className="mt-5 max-w-[44ch] text-[16px] leading-[1.7] text-[#47474E]">
              Share a short overview of what you&apos;re building, the problem you want to solve, or the existing website you&apos;d like to improve.
            </p>

            <div className="mt-10 border-t border-[#E4E1DA] pt-7">
              <p className="text-[13px] font-semibold text-[#66666E]">Direct email</p>
              <a
                href="mailto:rishisrivastav4343@gmail.com"
                className="mt-2 inline-flex items-center gap-2 font-display text-[20px] font-semibold text-[#18181B] underline decoration-[#CFCBC2] underline-offset-4 transition-colors hover:text-[#C2410C] hover:decoration-[#C2410C] break-all"
              >
                <Mail className="h-5 w-5 shrink-0 text-[#C2410C]" aria-hidden="true" />
                <span>rishisrivastav4343@gmail.com</span>
              </a>
              <p className="mt-4 text-[14px] leading-[1.6] text-[#66666E]">
                Submitting the form opens your email client pre-filled with your project details so you can send it directly.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="border border-[#E4E1DA] bg-[#FFFFFF] p-7 sm:p-10"
            >
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[13px] font-medium text-[#18181B]"
                  >
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="mt-2 w-full rounded-sm border border-[#CFCBC2] bg-[#FAF9F7] px-3.5 py-2.5 text-[15px] text-[#18181B] placeholder:text-[#8E8E95] transition-colors focus:border-[#18181B] focus:bg-[#FFFFFF]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[13px] font-medium text-[#18181B]"
                  >
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-2 w-full rounded-sm border border-[#CFCBC2] bg-[#FAF9F7] px-3.5 py-2.5 text-[15px] text-[#18181B] placeholder:text-[#8E8E95] transition-colors focus:border-[#18181B] focus:bg-[#FFFFFF]"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label
                  htmlFor="contact-service"
                  className="block text-[13px] font-medium text-[#18181B]"
                >
                  Service you&apos;re interested in
                </label>
                <select
                  id="contact-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="mt-2 w-full rounded-sm border border-[#CFCBC2] bg-[#FAF9F7] px-3.5 py-2.5 text-[15px] text-[#18181B] transition-colors focus:border-[#18181B] focus:bg-[#FFFFFF]"
                >
                  <option value="">General project inquiry</option>
                  {SERVICES.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.number}. {item.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-6">
                <label
                  htmlFor="contact-message"
                  className="block text-[13px] font-medium text-[#18181B]"
                >
                  Tell me about your project
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your goals, key features, or any links to existing work..."
                  className="mt-2 w-full resize-y rounded-sm border border-[#CFCBC2] bg-[#FAF9F7] px-3.5 py-2.5 text-[15px] text-[#18181B] placeholder:text-[#8E8E95] transition-colors focus:border-[#18181B] focus:bg-[#FFFFFF]"
                />
              </div>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm bg-[#18181B] px-7 py-3 text-[14px] font-medium text-[#FAF9F7] transition-colors hover:bg-[#C2410C]"
                >
                  <span>Send Project Inquiry</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>

                {submitted && (
                  <p className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#18181B]">
                    <Check className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
                    <span>Email draft prepared in your mail client.</span>
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
