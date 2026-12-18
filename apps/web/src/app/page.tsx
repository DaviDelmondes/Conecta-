import Link from 'next/link';
import { DemoNote, Logo } from '@/components/brand';
import { AboutSection } from '@/components/landing/about-section';
import { AnimatedHero } from '@/components/landing/animated-hero';
import { AreasMarquee } from '@/components/landing/areas-marquee';
import { ChatWidget } from '@/components/landing/chat-widget';
import { CtaSection } from '@/components/landing/cta-section';
import { FaqSection } from '@/components/landing/faq-section';
import { PricingSection } from '@/components/landing/pricing-section';
import { ServicesSection } from '@/components/landing/services-section';
import { SiteFooter } from '@/components/landing/site-footer';
import { StepsSection } from '@/components/landing/steps-section';
import { TestimonialsSection } from '@/components/landing/testimonials-section';
import { WhatsappButton } from '@/components/landing/whatsapp-button';
import { WhySection } from '@/components/landing/why-section';
import { MotionProvider } from '@/components/motion';
import { nav } from '@/content/landing';

export default function HomePage() {
  return (
    <MotionProvider>
      <DemoNote />
      <div className="theme-dark relative bg-black">
        <header className="absolute inset-x-0 top-0 z-10">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
            <Logo />
            <nav aria-label="Principal" className="flex items-center gap-2 lg:gap-6">
              {nav.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="hidden font-medium hover:underline lg:inline"
                >
                  {link.label}
                </a>
              ))}
              <Link
                href="/entrar"
                className="inline-flex min-h-11 items-center rounded-lg bg-black/50 px-3 font-medium hover:bg-black/70 sm:px-4"
              >
                Entrar
              </Link>
              <Link
                href="/cadastro"
                className="inline-flex min-h-11 items-center rounded-lg bg-white px-3 font-semibold whitespace-nowrap text-night hover:bg-white/90 sm:px-4"
              >
                Criar conta
              </Link>
            </nav>
          </div>
        </header>

        <main>
          <AnimatedHero />
          <AreasMarquee />
          <AboutSection />
          <WhySection />
          <StepsSection />
          <ServicesSection />
          <PricingSection />
          <FaqSection />
          <TestimonialsSection />
          <CtaSection />
        </main>
        <SiteFooter />
      </div>
      <WhatsappButton />
      <ChatWidget />
    </MotionProvider>
  );
}
