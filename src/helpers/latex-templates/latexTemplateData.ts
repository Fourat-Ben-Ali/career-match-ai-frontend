import type { LaTeXTemplate } from "types/latex-templates/LaTeXTemplate.type";

export const builtInLaTeXTemplates: LaTeXTemplate[] = [
  {
    description: "A spacious, modern starter for a clear one-page CV.",
    id: "builtin-modern-minimal",
    name: "Modern Minimal",
    origin: "built-in",
    source: String.raw`\documentclass[11pt,a4paper]{article}
\usepackage[margin=1in]{geometry}
\usepackage{enumitem}

\begin{document}
\begin{center}
  {\LARGE Your Name}\\
  City, Country \textbar{} email@example.com \textbar{} portfolio.example
\end{center}

\section*{Profile}
Add a short professional introduction.

\section*{Experience}
\textbf{Role} \hfill Company \hfill Dates
\begin{itemize}[leftmargin=*]
  \item Describe a relevant achievement.
\end{itemize}

\section*{Education}
Degree \hfill Institution \hfill Year
\end{document}`,
    uploadedAt: null,
  },
  {
    description: "A traditional section-led layout with straightforward chronology.",
    id: "builtin-classic",
    name: "Professional Classic",
    origin: "built-in",
    source: String.raw`\documentclass[11pt,a4paper]{article}
\usepackage[margin=0.85in]{geometry}
\usepackage{enumitem}

\begin{document}
{\LARGE\textbf{Your Name}}\\
City, Country \hfill email@example.com
\hrule

\section*{Professional Summary}
Write a concise summary of your experience.

\section*{Work History}
\textbf{Role, Company} \hfill Dates
\begin{itemize}[leftmargin=*]
  \item Add a measurable contribution.
\end{itemize}

\section*{Education and Skills}
Degree, Institution \hfill Year\\
List relevant skills.
\end{document}`,
    uploadedAt: null,
  },
  {
    description: "A compact technical profile for engineering and data roles.",
    id: "builtin-technical",
    name: "Technical Portfolio",
    origin: "built-in",
    source: String.raw`\documentclass[10pt,a4paper]{article}
\usepackage[margin=0.8in]{geometry}
\usepackage{enumitem}

\begin{document}
{\LARGE Your Name}\\
Software Engineer \textbar{} email@example.com \textbar{} github.example

\section*{Technical Profile}
Languages, tools, and areas of expertise.

\section*{Selected Projects}
\textbf{Project Name} \hfill Repository or link\\
Explain the problem, your contribution, and the outcome.

\section*{Experience}
\textbf{Role, Company} \hfill Dates
\begin{itemize}[leftmargin=*]
  \item Describe a technical result.
\end{itemize}
\end{document}`,
    uploadedAt: null,
  },
];
