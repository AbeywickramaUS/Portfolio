import AnimatedBackground from "@/components/AnimatedBackground";
import Navbar from "@/components/Navbar";
import AboutSection from "@/components/AboutSection";
import SkillsGrid from "@/components/SkillsGrid";
import ProjectBento from "@/components/ProjectBento";
import ExperienceSection from "@/components/ExperienceSection";
import GlassGallery from "@/components/GlassGallery";
import ContactPanel from "@/components/ContactPanel";
import PortfolioChat from "@/components/PortfolioChat";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import AgentationDev from "@/components/AgentationDev";

export default function Home() {
  return (
    <>
      <AnimatedBackground />
      <Navbar />
      <main className="relative z-10 flex-1">
        <AboutSection />
        <SkillsGrid />
        <ProjectBento />
        <GlassGallery />
        <ExperienceSection />
        <ContactPanel />
        <PortfolioChat />
      </main>
      <Footer />
      <ScrollToTop />
      {process.env.NODE_ENV === "development" && <AgentationDev />}
    </>
  );
}
