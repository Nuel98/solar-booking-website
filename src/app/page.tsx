import SiteLayout from "@/components/layout/SiteLayout";
import Hero from "@/components/sections/Hero";
import Services from "@/components/sections/Services";
import WhyChooseUs from "@/components/sections/WhyChooseUs";
import Process from "@/components/sections/Process";
import Projects from "@/components/sections/Projects";
import Testimonials from "@/components/sections/Testimonials";
import BookingCTA from "@/components/sections/BookingCTA";

export default function Home() {
  return (
    <SiteLayout transparentNavbar>
      <main>
        <Hero />
        <Services />
        <WhyChooseUs />
        <Process />
        <Projects />
        <Testimonials />
        <BookingCTA />
        {/* Keep your other existing homepage sections here */}
      </main>
    </SiteLayout>
  );
}