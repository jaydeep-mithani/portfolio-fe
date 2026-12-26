"use client";

import Pill from "../pill";
import { useSkillColors } from "../pill/useSkillColors";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBook, faExternalLink } from "@fortawesome/free-solid-svg-icons";
import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";

interface FeaturedProjectProps {
  image: string;
  title: string;
  description: string;
  skills: string[];
  url?: string | null;
  writeup?: string | null;
}

// The newest project, in a wide card above the others. Its image is a screenshot, not a logo.
const FeaturedProject: React.FC<FeaturedProjectProps> = ({
  image,
  title,
  description,
  skills,
  url,
  writeup,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const skillColors = useSkillColors(skills);

  useEffect(() => {
    gsap.fromTo(
      cardRef.current,
      { opacity: 0, y: 100 },
      {
        scrollTrigger: {
          trigger: cardRef.current,
          start: "top 80%",
          end: "bottom 20%",
          toggleActions: "play none none reverse",
        },
        duration: 1,
        opacity: 1,
        y: 0,
        ease: "power3.out",
      }
    );
  }, []);

  return (
    <div
      ref={cardRef}
      className="project-card glass-effect p-6 rounded-2xl mb-8 grid gap-6 lg:gap-8 lg:grid-cols-[1.35fr_1fr] items-center hover:[&_img]:scale-[1.04]"
    >
      <div className="gradient-bg rounded-xl p-4 sm:p-8">
        <div className="relative aspect-[16/10] rounded-xl overflow-hidden shadow-2xl">
          <Image
            src={image}
            alt={`The home page of ${title}`}
            fill
            sizes="(min-width: 1280px) 610px, (min-width: 1024px) 48vw, 88vw"
            className="object-cover object-top transition-all duration-300"
          />
        </div>
      </div>

      <div>
        <p className="text-sm text-purple-300 mb-2">Latest project, live now</p>
        <h3 className="text-3xl sm:text-4xl font-bold mb-4 gradient-text">
          {title}
        </h3>
        <p className="text-gray-300 mb-5 leading-relaxed">{description}</p>

        <div className="flex flex-wrap gap-2 mb-6">
          {skills.map((label, index) => (
            <Pill
              label={label}
              key={label}
              backgroundColor={skillColors[index] || "bg-gray-500"}
            />
          ))}
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-3">
          {url && (
            <a
              className="text-purple-400 hover:text-purple-300 transition-colors"
              target="_blank"
              rel="noopener noreferrer"
              href={url}
            >
              <FontAwesomeIcon className="mr-2" icon={faExternalLink} />
              Live App
            </a>
          )}
          {writeup && (
            <a
              className="text-purple-400 hover:text-purple-300 transition-colors"
              target="_blank"
              rel="noopener noreferrer"
              href={writeup}
            >
              <FontAwesomeIcon className="mr-2" icon={faBook} />
              How It&apos;s Built
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default FeaturedProject;
