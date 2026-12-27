import type { ReactNode } from "react";
import { useContent } from "../../content";
import { phonesOf } from "../../lib/places";
import { paragraphsOf, parseProse, tidy } from "../../lib/text";
import CopyEmail from "../CopyEmail";
import Prose from "../Prose";

type SectionProps = { id: string; title: string; wide?: boolean; children: ReactNode };

const Section = ({ id, title, wide, children }: SectionProps) => (
    <section className={wide ? "sec full-width" : "sec"} id={id} tabIndex={-1} aria-labelledby={`h-${id}`}>
        <h2 id={`h-${id}`}>{title}</h2>
        <div className="body">{children}</div>
    </section>
);

// Everything on the front page below the projects. A section with nothing saved in it is left out.
const Sections = () => {
    const content = useContent();
    const { about, career, skills, sections, contact } = content;
    const outcomes = about.outcomes.filter(({ figure }) => figure.trim());
    const phones = phonesOf(content);

    return (
        <>
            {outcomes.length > 0 && (
                <Section id="results" title="Results I can point to" wide>
                    <dl className="nums">
                        {outcomes.map(({ figure, text }) => (
                            <div key={figure + text}>
                                <dt>{figure.trim()}</dt>
                                <dd>{text}</dd>
                            </div>
                        ))}
                    </dl>
                </Section>
            )}

            <Section id="about" title="About">
                {about.paragraphs.map((paragraph, i) => (
                    <p key={i}>{tidy(paragraph)}</p>
                ))}
            </Section>

            {career.length > 0 && (
                <Section id="experience" title="Experience and education" wide>
                    <ol className="jobs">
                        {career.map((job) => (
                            <li key={job.year + job.role}>
                                <p className="yr">{job.year.replace("-", "–")}</p>
                                <div>
                                    <h3>{job.role}</h3>
                                    <p className="meta">{job.company}</p>
                                </div>
                                <div>
                                    {paragraphsOf(job.description).map((paragraph, i) => (
                                        <p key={i}>{paragraph}</p>
                                    ))}
                                </div>
                            </li>
                        ))}
                    </ol>
                </Section>
            )}

            {skills.length > 0 && (
                <Section id="skills" title="Skills">
                    <dl className="areas">
                        {skills.map(({ area, items }) => (
                            <div key={area}>
                                <dt>{area}</dt>
                                <dd>{items.replace(/\s+/g, " ")}</dd>
                            </div>
                        ))}
                    </dl>
                </Section>
            )}

            {sections.map(({ id, title, paragraphs }) => (
                <Section key={id} id={id} title={title}>
                    {paragraphs.map((paragraph, i) => (
                        <Prose key={i} text={parseProse(paragraph)} />
                    ))}
                </Section>
            ))}

            <Section id="contact" title="Contact">
                <p>{contact.lead}</p>
                <CopyEmail email={contact.email} />
                <dl className="reach">
                    {phones.length > 0 && (
                        <div>
                            <dt>Phone</dt>
                            {phones.map(({ label, href }) => (
                                <dd key={label}>
                                    <a href={href}>{label}</a>
                                </dd>
                            ))}
                        </div>
                    )}
                    {contact.location && (
                        <div>
                            <dt>Location</dt>
                            <dd>{contact.location}</dd>
                        </div>
                    )}
                    <div>
                        <dt>Elsewhere</dt>
                        {contact.github && (
                            <dd>
                                <a href={contact.github}>GitHub</a>
                            </dd>
                        )}
                        {contact.linkedin && (
                            <dd>
                                <a href={contact.linkedin}>LinkedIn</a>
                            </dd>
                        )}
                    </div>
                    {contact.certifications.length > 0 && (
                        <div>
                            <dt>Certifications</dt>
                            {contact.certifications.map((certificate) => (
                                <dd key={certificate}>{certificate}</dd>
                            ))}
                        </div>
                    )}
                    {contact.publications.length > 0 && (
                        <div className="publications">
                            <dt>{contact.publications.length > 1 ? "Publications" : "Publication"}</dt>
                            {contact.publications.map(({ title, url, year }) => (
                                <dd key={title}>
                                    <a href={url}>{title}</a>, {year}
                                </dd>
                            ))}
                        </div>
                    )}
                </dl>
            </Section>
        </>
    );
};

export default Sections;
