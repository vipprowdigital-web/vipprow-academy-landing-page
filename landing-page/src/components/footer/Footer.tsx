import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import type { AppConfig } from "@/lib/appConfig";
import { Lines } from "@/components/motion/Lines";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { FooterMotion } from "./FooterMotion";

const FOOTER_LINKS = {
  Programs: [
    { label: "AI-Powered Performance Marketing", href: "/courses/digital-marketing" },
  ],
  Company: [
    { label: "About Academy", href: "/about" },
    { label: "Our Courses", href: "/courses" },
    { label: "Download Brochure", href: "/download-brochure" },
    { label: "Demo Class", href: "/demo-class" },
    { label: "Admission", href: "/enroll" },
    { label: "Privacy Policy", href: "/privacy-policy" },
  ],
  Support: [
    { label: "100% Placement Assistance", href: "/#placement" },
    { label: "Admissions", href: "/enroll" },
    {
      label: "Student Login",
      href: "https://software.vipprow.com/student-login",
      external: true,
    },
    { label: "FAQ", href: "/#faq" },
  ],
};

const HARDCODED_SOCIALS = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61591783972812",
    iconSrc: "/socials/facebook-logo.svg",
    hover: "hover:bg-[#1877F2]",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/vipprowacademy/",
    iconSrc: "/socials/instagram-logo.svg",
    hover: "hover:bg-[#ee2a7b]",
  },
];

const DEFAULT_EMAIL = "vipprowacademy@gmail.com";
const DEFAULT_PHONE = "9669932121";
// Opens the academy's Google Maps listing (the same place the About page embeds), not a bare coordinate.
const ADDRESS =
  "Bethel House, near Naveen Vidhya Mandir School, Napier Town, Jabalpur, Madhya Pradesh 482001";
const DIRECTIONS =
  "https://www.google.com/maps?cid=11266085051344752552";

const linkClass =
  "text-[0.95rem] text-white/65 transition-colors duration-200 hover:text-white focus-visible:text-white focus-visible:outline-none";

export function Footer({ appConfig }: { appConfig?: AppConfig | null }) {
  const email = appConfig?.email || DEFAULT_EMAIL;
  const phone = appConfig?.phoneNumber || DEFAULT_PHONE;

  return (
    <footer className="relative overflow-hidden bg-navy text-white">
      <FooterMotion className="relative z-10">
        {/* Closing call to action */}
        <div className="mx-auto max-w-7xl px-6 pt-24 pb-20 md:pt-32">
          <div>
            <Lines
              lines={["Ready to build your", "career in digital marketing?"]}
              className="font-heading text-[clamp(1.75rem,3.6vw,3.25rem)] font-semibold leading-[1.04] tracking-[-0.035em]"
            />
            <div data-reveal className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/demo-class" size="lg" arrow>
                Book a Demo Class
              </ButtonLink>
              <ButtonLink href="/enroll" variant="outline" size="lg">
                Enroll Now
              </ButtonLink>
            </div>
          </div>
        </div>

        {/* Links */}
        <div className="mx-auto max-w-7xl px-6 pb-16">
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
            <div data-reveal className="col-span-2 md:col-span-1">
              <Link href="/" className="mb-5 inline-block">
                <Image
                  src="/logos/vipprow-academy-logo-2.webp"
                  alt="Vipprow Academy Logo"
                  width={150}
                  height={59}
                  style={{ width: "auto", height: "auto" }}
                />
              </Link>
              <p className="mb-6 max-w-xs text-[0.95rem] leading-relaxed text-white/65">
                Learn industry-ready Digital Marketing, Performance Marketing
                and AI skills through practical projects, expert mentorship and
                career-focused training.
              </p>
              <div className="flex flex-col gap-2.5">
                <a href={`mailto:${email}`} className={`${linkClass} flex items-center gap-2`}>
                  <Mail size={15} aria-hidden="true" />
                  {email}
                </a>
                <a href={`tel:+91${phone}`} className={`${linkClass} flex items-center gap-2`}>
                  <Phone size={15} aria-hidden="true" />
                  +91 {phone}
                </a>
                <a
                  href={DIRECTIONS}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${linkClass} flex max-w-xs items-start gap-2`}
                >
                  <MapPin size={15} aria-hidden="true" className="mt-1 shrink-0" />
                  <span>{ADDRESS}</span>
                </a>
              </div>
            </div>

            {Object.entries(FOOTER_LINKS).map(([category, links]) => (
              <div key={category} data-reveal>
                <p className="mb-5 text-sm font-semibold text-white">
                  {category}
                </p>
                <ul className="space-y-3">
                  {links.map((link) => (
                    <li key={link.label}>
                      {"external" in link && link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={linkClass}
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className={linkClass}>
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div data-reveal>
              <p className="mb-5 text-sm font-semibold text-white">Follow Us</p>
              <div className="flex items-center gap-3">
                {HARDCODED_SOCIALS.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className={`flex size-11 items-center justify-center rounded-full bg-white/10 transition-[background-color,transform] duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${s.hover}`}
                  >
                    <Image
                      src={s.iconSrc}
                      alt=""
                      width={20}
                      height={20}
                      className="size-5 brightness-0 invert"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Name returns at full width — rises into place on scroll */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none overflow-hidden px-6"
        >
          <Image
            data-wordmark
            src="/logos/brand_outline.svg"
            alt=""
            width={1568}
            height={500}
            className="mx-auto h-auto w-full max-w-5xl opacity-10 will-change-transform"
          />
        </div>

        {/* Parent company strip — the link doubles as proof of real client work */}
        <div className="mx-auto max-w-7xl px-6 pt-6">
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-6 py-5 text-center md:flex-row md:text-left">
            <p className="text-pretty text-[0.95rem] text-white/80">
              Learn from the team that runs real campaigns for real brands.
            </p>
            <a
              href="https://vipprow.com"
              target="_blank"
              rel="noopener"
              className="group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-semibold text-white transition-colors duration-200 hover:border-white/50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              See our work at Vipprow
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-1"
              />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-x-4 gap-y-1 px-6 pt-6 pb-8 text-center text-xs text-white/55 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} Vipprow Academy. All rights
            reserved.
          </p>
          <span aria-hidden="true" className="hidden h-3 w-px bg-white/20 sm:block" />
          <p>
            An initiative of{" "}
            <a
              href="https://vipprow.com"
              target="_blank"
              rel="noopener"
              className="group inline-flex items-center gap-0.5 rounded-sm py-1.5 font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors duration-200 hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Vipprow
              <ArrowUpRight
                size={13}
                aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
              />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </FooterMotion>
    </footer>
  );
}
