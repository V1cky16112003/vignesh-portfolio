import type { Work } from "../lib/projects";

const ProjectLinks = ({ work: { name, project } }: { work: Work }) => {
    if (!project.demo && !project.link) return null;
    const about = <span className="vh"> of {name}</span>;
    return (
        <p className="links">
            {project.demo && (
                <a className="btn" href={project.demo}>
                    Live demo{about}
                </a>
            )}
            {project.link && (
                <a className="btn" href={project.link}>
                    Source code{about}
                </a>
            )}
        </p>
    );
};

export default ProjectLinks;
