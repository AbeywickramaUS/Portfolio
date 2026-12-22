import RestOffscreen from "@/components/RestOffscreen";
import Image from "next/image";
import Plates from "@/components/Plates";
import Postcard from "@/components/Postcard";
import MotionToggle from "@/components/scene/MotionToggle";
import Drive from "@/components/scene/Drive";
import PhotoScene from "@/components/scene/PhotoScene";
import Windows from "@/components/Windows";
import WorkOpening from "@/components/WorkOpening";
import Worlds from "@/components/Worlds";
import { portfolioProjects, skillGroups } from "@/data/projects";

const featured = portfolioProjects.filter((project) => project.image);
const others = portfolioProjects.filter((project) => !project.image);
const stops = [
  {
    sign: "2021",
    content: (
      <>
        <h3>BSc (Hons) in Information Technology</h3>
        <p className="stop-where">Sri Lanka Institute of Information Technology, from May 2021</p>
        <p>Software engineering, mobile development, AI and databases.</p>
      </>
    ),
  },
  {
    sign: "2024",
    content: (
      <>
        <h3>Software Engineer</h3>
        <p className="stop-where">Gamage Recruiters, Panadura, 2024 to 2025</p>
        <p>Built and optimised backend systems with MongoDB, Express, React and Node. Took part in code reviews and resolved the bugs that affected internal tools.</p>
      </>
    ),
  },
  {
    sign: "Now",
    content: (
      <>
        <h3>Ready for the next team or project</h3>
        <p className="stop-where">Matara, Sri Lanka</p>
        <p>Building web and mobile software, from the database to the screen.</p>
        <p><a href="#contact">Get in touch</a></p>
      </>
    ),
  },
];
const cv = "/assets/Umesha_Abeywickrama_CV.pdf";

export default function Home() {
  return (
    <>
      <header className="hero">
        <nav className="bar" aria-label="Main">
          <span className="brand">Umesha Abeywickrama</span>
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>

        <PhotoScene mode="dusk" alt="Umesha leaning on a dark red Honda Civic at dusk, with palm trees and hills behind">
          <h1 className="name">Umesha <span className="visually-hidden">Abeywickrama</span></h1>
        </PhotoScene>
        <MotionToggle />

        <div className="intro">
          <p>Web and mobile developer in Matara, Sri Lanka. I build shop software, online stores and mobile apps.</p>
          <div className="intro-actions">
            <a className="button" href="#work">See my work</a>
            <a href={cv} download>Download CV</a>
          </div>
        </div>
      </header>

      <main id="main">
        <section id="work" className="work" aria-labelledby="work-title">
          <WorkOpening projects={featured} />
          <Worlds projects={featured} />
        </section>

        <section className="also" aria-labelledby="also-title">
          <h2 id="also-title">Also built</h2>
          <RestOffscreen selector=".window, .world-moodmate" />
        <Windows projects={others} />
        </section>

        <section id="experience" className="person" aria-labelledby="person-title">
          <div className="person-photo">
            <Image src="/assets/profile/umesha-blazer.jpg" alt="Umesha in a navy blazer and white top" width={1023} height={1537} sizes="(max-width: 800px) 100vw, 42vw" />
          </div>
          <div className="person-copy">
            <h2 id="person-title">Reliable code, and care for the small details</h2>
            <p className="lead">I&apos;m an Information Technology undergraduate at SLIIT and a former software engineer at Gamage Recruiters. I enjoy solving problems with other people and turning a rough idea into software that&apos;s easy to use.</p>
          </div>
        </section>

        <Drive stops={stops} />

        <section className="skills-band" aria-labelledby="skills-title">
          <h2 id="skills-title"><span>What I</span> <span>work with</span></h2>
          <Plates groups={skillGroups} />
        </section>
      </main>

      <footer id="contact" className="contact">
        <PhotoScene mode="night" alt="">
          <h2 className="name">Let&apos;s talk</h2>
        </PhotoScene>
        <Postcard cv={cv} />
      </footer>
    </>
  );
}
