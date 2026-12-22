import { ViewTransition } from "react";
import Image from "next/image";
import type { PortfolioProject } from "@/data/projects";

/** A project's screenshot on its own colour. The same block travels between the home and project pages. */
export default function ProjectShot({ project, sizes, eager }: { project: PortfolioProject; sizes: string; eager?: boolean }) {
  if (!project.image) return null;
  const { src, alt, width, height } = project.image;
  return (
    <ViewTransition name={`shot-${project.slug}`} share="shot-move" default="none">
      <div className={`shot shot-${project.slug}`}>
        <div className="screen">
          <Image src={src} alt={alt} width={width} height={height} sizes={sizes} loading={eager ? "eager" : "lazy"} />
        </div>
      </div>
    </ViewTransition>
  );
}
