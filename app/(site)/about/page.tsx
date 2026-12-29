import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import AboutHero from '@/components/about/AboutHero';
import PhilosophySection from '@/components/about/PhilosophySection';
import ValuesSection from '@/components/about/ValuesSection';
import CallToAction from '@/components/CallToAction'

export const metadata: Metadata = pageMetadata({
    title: 'About Our Brisbane Studio',
    description:
        'About Altiq Design, a Brisbane studio building websites, custom software, business automation and AI receptionists for local businesses.',
    path: '/about',
});


export default function About() {
    return (
       <main className="bg-[#F8FAFC] text-ink">
             <AboutHero />
              <PhilosophySection />
              <ValuesSection />
                <CallToAction/>

       </main>

    )
}
