export const links = {
  email: "varundwtwork@gmail.com",
  emailHref: "mailto:varundwtwork@gmail.com",
  whatsapp: "https://wa.me/919627385102",
  phone: "+91 9627385102",
  phoneHref: "tel:+919627385102",
  linkedin: "https://www.linkedin.com/in/semiintrovert/",
  github: "https://github.com/varundwt",
  githubUser: "varundwt",
  resume: "https://drive.google.com/file/d/1vn0HO2qZn2XZ1MQxDM992AFHPCr0WrBL/view?usp=drivesdk",
} as const;

export interface SectionLink {
  id: string;
  label: string;
}

/** Sections shown in the navbar (scroll-spied). */
export const navLinks: SectionLink[] = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
];

/** Every section, for the dot nav and the command palette. */
export const allSections: SectionLink[] = [
  { id: "hero", label: "Top" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "github", label: "GitHub" },
  { id: "impact", label: "Impact" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "hobbies", label: "Hobbies" },
  { id: "talk", label: "Radio check" },
  { id: "contact", label: "Summit register" },
];
