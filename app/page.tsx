import Navbar from "@/component/Navbar";
import Hero from "@/components/landing/Hero";
import DayTimeline from "@/components/landing/DayTimeline";
import Roles from "@/components/landing/Roles";
import Features from "@/components/landing/Features";
import GoingLive from "@/components/landing/GoingLive";
import Contact from "@/components/landing/Contact";
import Footer from "@/components/landing/Footer";
import MotionRoot from "@/components/landing/MotionRoot";

export default function Home() {
  return (
    <MotionRoot>
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="flex-grow">
        <Hero />
        <DayTimeline />
        <Roles />
        <Features />
        <GoingLive />
        <Contact />
      </main>

      <Footer />
    </div>
    </MotionRoot>
  );
}
