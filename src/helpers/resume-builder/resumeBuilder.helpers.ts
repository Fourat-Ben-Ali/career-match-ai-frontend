import type { CandidateProfileFormFields } from "types/form/candidate-profile/CandidateProfileFormFields.type";
import type { ResumeBuilderFormFields } from "types/form/resume-builder/ResumeBuilderFormFields.type";
import type { JobOpportunity } from "types/job-opportunities/JobOpportunity.type";

type ResumeBuilderChange = {
  draftValue: string;
  field: string;
  profileValue: string;
};

const formatDateRange = (startDate: string, endDate: string): string =>
  [startDate, endDate].filter(Boolean).join(" - ");

const toProfileResumeFields = (
  profile: CandidateProfileFormFields,
): Omit<ResumeBuilderFormFields, "targetOpportunityId" | "templateId"> => ({
  certificationHighlights: profile.certifications
    .map(certification =>
      [certification.name, certification.issuer, certification.issueDate]
        .filter(Boolean)
        .join(" · "),
    )
    .join("\n"),
  educationHighlights: profile.education
    .map(education =>
      [
        education.qualification,
        education.fieldOfStudy,
        education.institution,
        formatDateRange(education.startDate, education.endDate),
      ]
        .filter(Boolean)
        .join(" · "),
    )
    .join("\n"),
  email: profile.email,
  experienceHighlights: profile.experience
    .map(experience => {
      const heading = [
        [experience.role, experience.company].filter(Boolean).join(" · "),
        experience.location,
        formatDateRange(experience.startDate, experience.endDate),
      ]
        .filter(Boolean)
        .join(" · ");
      return [heading, experience.description].filter(Boolean).join(" — ");
    })
    .join("\n"),
  fullName: profile.fullName,
  headline: profile.headline,
  languages: profile.languages
    .map(language =>
      [language.name, language.proficiency].filter(Boolean).join(" · "),
    )
    .join("\n"),
  location: profile.location,
  phone: profile.phone,
  projects: profile.projects
    .map(project =>
      [project.name, project.role, project.description, project.url]
        .filter(Boolean)
        .join(" · "),
    )
    .join("\n"),
  skills: profile.skills
    .map(skill => skill.name.trim())
    .filter(Boolean)
    .join(", "),
  summary: profile.summary,
});

export const hasResumeSourceContent = (
  profile: CandidateProfileFormFields,
): boolean =>
  Boolean(
    profile.summary.trim() ||
    profile.skills.length ||
    profile.experience.length ||
    profile.education.length ||
    profile.projects.length ||
    profile.certifications.length ||
    profile.languages.length,
  );

export const createResumeBuilderDraft = (
  profile: CandidateProfileFormFields,
  opportunity: Pick<JobOpportunity, "title" | "skills">,
): Omit<ResumeBuilderFormFields, "targetOpportunityId" | "templateId"> => {
  const targetSkills = new Set(
    opportunity.skills.map(skill => skill.trim().toLocaleLowerCase()),
  );
  // Keep each project intact and preserve the original order for equal scores.
  const score = (project: CandidateProfileFormFields["projects"][number]) => {
    const text = (
      " " +
      [project.name, project.role, project.description]
        .join(" ")
        .toLowerCase() +
      " "
    ).replace(/[^\p{L}\p{N}+#]+/gu, " ");
    return [...targetSkills].filter(
      skill => skill && text.includes(" " + skill + " "),
    ).length;
  };
  const projects = [...profile.projects].sort((a, b) => score(b) - score(a));
  const profileFields = toProfileResumeFields({ ...profile, projects });
  const rankedSkills = profile.skills
    .map((skill, index) => ({
      index,
      matchesRole: targetSkills.has(skill.name.trim().toLocaleLowerCase()),
      name: skill.name.trim(),
    }))
    .filter(skill => skill.name.length > 0)
    .sort((left, right) => {
      if (left.matchesRole === right.matchesRole) {
        return left.index - right.index;
      }
      return left.matchesRole ? -1 : 1;
    })
    .map(skill => skill.name);

  return {
    ...profileFields,
    headline: profile.headline.trim(),
    skills: rankedSkills.join(", "),
  };
};

export const getResumeBuilderChanges = (
  profile: CandidateProfileFormFields,
  draft: ResumeBuilderFormFields,
): ResumeBuilderChange[] => {
  const profileFields = toProfileResumeFields(profile);
  const fieldLabels: Array<{
    key: keyof typeof profileFields;
    label: string;
  }> = [
    { key: "fullName", label: "Name" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "location", label: "Location" },
    { key: "headline", label: "Headline" },
    { key: "summary", label: "Summary" },
    { key: "skills", label: "Skills" },
    { key: "experienceHighlights", label: "Experience" },
    { key: "educationHighlights", label: "Education" },
    { key: "projects", label: "Projects" },
    { key: "certificationHighlights", label: "Certifications" },
    { key: "languages", label: "Languages" },
  ];

  return fieldLabels.flatMap(({ key, label }) => {
    const profileValue = profileFields[key].trim();
    const draftValue = draft[key].trim();
    return profileValue === draftValue
      ? []
      : [{ draftValue, field: label, profileValue }];
  });
};

export const getResumePreviewLines = (value: string): string[] =>
  value
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

const escapeLatexText = (value: string): string =>
  value.replace(/\s+/g, " ").replace(/[\\{}$&%#_^~]/g, character => {
    const replacements: Record<string, string> = {
      "\\": String.raw`\textbackslash{}`,
      "{": String.raw`\{`,
      "}": String.raw`\}`,
      $: String.raw`\$`,
      "&": String.raw`\&`,
      "%": String.raw`\%`,
      "#": String.raw`\#`,
      _: String.raw`\_`,
      "^": String.raw`\textasciicircum{}`,
      "~": String.raw`\textasciitilde{}`,
    };
    return replacements[character] ?? character;
  });

const createLatexSection = (title: string, content: string): string => {
  const lines = getResumePreviewLines(content);
  if (lines.length === 0) {
    return "";
  }
  return [
    `\\section*{${title}}`,
    "\\begin{itemize}[leftmargin=*]",
    ...lines.map(line => `  \\item ${escapeLatexText(line)}`),
    "\\end{itemize}",
  ].join("\n");
};

export const createResumeTexSource = (
  draft: ResumeBuilderFormFields,
): string => {
  const style =
    draft.templateId === "builtin-classic"
      ? { margin: "0.85in", pointSize: "11pt" }
      : draft.templateId === "builtin-technical"
        ? { margin: "0.8in", pointSize: "10pt" }
        : { margin: "1in", pointSize: "11pt" };
  const contactDetails = [draft.location, draft.email, draft.phone]
    .map(value => value.trim())
    .filter(Boolean)
    .map(escapeLatexText)
    .join(String.raw` \textbar{} `);
  const sections = [
    draft.summary.trim()
      ? [String.raw`\section*{Profile}`, escapeLatexText(draft.summary)].join(
          "\n",
        )
      : "",
    createLatexSection("Experience", draft.experienceHighlights),
    createLatexSection("Education", draft.educationHighlights),
    createLatexSection("Skills", draft.skills.replace(/,\s*/g, "\n")),
    createLatexSection("Projects", draft.projects),
    createLatexSection("Certifications", draft.certificationHighlights),
    createLatexSection("Languages", draft.languages),
  ].filter(Boolean);

  return [
    String.raw`\documentclass[${style.pointSize},a4paper]{article}`,
    String.raw`\usepackage[margin=${style.margin}]{geometry}`,
    String.raw`\usepackage{enumitem}`,
    String.raw`\begin{document}`,
    String.raw`\begin{center}`,
    `  {\\LARGE\\textbf{${escapeLatexText(draft.fullName)}}}\\\\`,
    `  {\\large ${escapeLatexText(draft.headline)}}\\\\`,
    contactDetails,
    String.raw`\end{center}`,
    ...sections,
    String.raw`\end{document}`,
    "",
  ]
    .filter((line, index) => line.length > 0 || index === 0)
    .join("\n");
};

export const getResumeDownloadName = (fullName: string): string => {
  const safeName = fullName
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  return `${safeName || "resume"}-sample.tex`;
};
