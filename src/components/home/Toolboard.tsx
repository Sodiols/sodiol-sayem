import Image from "next/image";
import { additionalToolIds, toolkit, toolkitGroups } from "@/data/toolkit";
import { projects } from "@/data/projects";
import { ToolkitGroup } from "./ToolkitGroup";
import styles from "./Toolboard.module.css";

const sharedStack = toolkit.filter(tool =>
  projects.every(project => project.technologies.includes(tool.name))
);

const groups = [
  ...toolkitGroups,
  { name: "Additional tools & exploration", description: "", tools: additionalToolIds },
];

export function Toolboard() {
  return (
    <section id="skills" className={styles.section} aria-labelledby="toolkit-title">
      <header className={styles.header}>
        <p className="chapter-label" data-rise>Toolkit</p>
        <h2 id="toolkit-title" data-split>Behind the scenes.</h2>
        <p className={styles.caption} data-rise>
          My <a href="#work">four featured projects</a> share a core stack of {new Intl.ListFormat("en").format(sharedStack.map(tool => tool.name))}.
        </p>
      </header>
      <div className={styles.groups}>
        {groups.map(({ name, description, tools }, index) => (
          <ToolkitGroup key={name} title={name} defaultOpen={index === 0}>
            {description && <p className={styles.description}>{description}</p>}
            <ul className={styles.tools}>
              {tools.map(id => {
                const tool = toolkit.find(entry => entry.id === id)!;
                return (
                  <li key={id} translate="no">
                    {tool.icon && <Image src={`/toolkit/${tool.icon}.svg`} width={21} height={21} alt="" unoptimized />}
                    {tool.name}
                  </li>
                );
              })}
            </ul>
          </ToolkitGroup>
        ))}
      </div>
    </section>
  );
}
