import Image from "next/image";
import MataraTime from "@/components/MataraTime";
import MessageForm from "@/components/MessageForm";
import { contactEmail } from "@/data/contact";

/** The contact form as a postcard: write on the left, address and stamp on the right. */
export default function Postcard({ cv }: { cv: string }) {
  return (
    <div className="postcard">
      <MessageForm />
      <div className="address">
        <div className="postage">
          <MataraTime />
          <div className="stamp">
            <Image src="/assets/profile/umesha-civic.jpg" alt="" width={1280} height={960} sizes="180px" />
            <span lang="si">ශ්‍රී ලංකා</span>
          </div>
        </div>
        <address>
          <strong>Umesha Abeywickrama</strong>
          <a href={`mailto:${contactEmail}`}>{contactEmail.split("@")[0]}<wbr />@{contactEmail.split("@")[1]}</a>
          <a href="tel:+94769961604">+94 76 996 1604</a>
          <span className="address-row">
            <a href="https://www.linkedin.com/in/umesha-abeywickrama-759333218/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href="https://github.com/AbeywickramaUS" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={cv} download>Download CV</a>
          </span>
        </address>
      </div>
    </div>
  );
}
