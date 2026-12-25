import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';

import Hero from "@/components/home/Hero";
import AuditPromo from "@/components/home/AuditPromo";
import Services from "@/components/home/Services";
import Receptionist from "@/components/home/Receptionist";
import Work from "@/components/home/Work";
import Process from "@/components/home/Process";
import Faq from "@/components/home/Faq";
import FinalCta from "@/components/home/FinalCta";

export const metadata: Metadata = pageMetadata({
    title: 'Brisbane Web Design, Software & AI Solutions | Altiq Design',
    description:
        'Brisbane web design, custom software, business automation and AI receptionists that help local businesses win more enquiries and cut admin.',
    path: '/',
});

export default function Home() {
  return (
    <div className="overflow-x-clip bg-white text-ink">
      <main>
        <Hero />
        {/* Off until /website-audit exists and works: never show a button that leads nowhere. */}
        {process.env.WEBSITE_AUDIT_ENABLED?.trim() === 'true' && <AuditPromo />}
        <Services />
        <Receptionist />
        <Work />
        <Process />
        <Faq />
        <FinalCta />
      </main>
    </div>
  );
}
