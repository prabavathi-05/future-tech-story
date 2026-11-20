import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  BrainCircuit,
  Check,
  ChevronRight,
  Code2,
  Download,
  Github,
  GraduationCap,
  HeartHandshake,
  ImagePlus,
  Layers3,
  Linkedin,
  Mail,
  Map,
  Menu,
  Moon,
  Pencil,
  Plus,
  Send,
  Sparkles,
  Sun,
  Workflow,
  X,
} from "lucide-react";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  certificateSchema,
  contactSchema,
  highlightSchema,
  portfolioProfileSchema,
  projectSchema,
  type ContactFormValues,
  type SavedHighlight,
  type SavedProject,
} from "@/lib/portfolio-validation";

const PROFILE_KEY = "prabavathi-portfolio-profile-v1";
const PROJECTS_KEY = "prabavathi-portfolio-projects-v1";
const HIGHLIGHTS_KEY = "prabavathi-portfolio-highlights-v1";
const CERTIFICATES_KEY = "prabavathi-portfolio-certificates-v1";
const THEME_KEY = "prabavathi-portfolio-theme-v1";

const defaultProfile = {
  name: "PRABAVATHI M",
  year: "",
  email: "",
  linkedin: "",
  github: "",
  about:
    "I'm a computer science student drawn to the ideas that make technology more thoughtful, useful, and accessible. Artificial intelligence and machine learning are where my curiosity meets the kind of real-world problems I hope to help solve.",
  portrait: "",
};

const starterProject: SavedProject = {
  id: "accessible-emergency-guidance",
  title: "AI-based accessible emergency evacuation guidance system",
  description:
    "An accessibility-minded emergency guidance project exploring how AI and machine learning could help people find clearer, more inclusive ways out of a building.",
  technologies: ["Artificial intelligence", "Machine learning", "Accessible design"],
  image: "/evacuation-wayfinding.webp",
};

const baseNavigation = [
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#journey", label: "Journey" },
  { href: "#contact", label: "Contact" },
];

const skillGroups = [
  {
    title: "Languages",
    icon: Code2,
    description: "Programming foundations",
    skills: ["Python", "C programming", "Java"],
    accent: "skill-languages",
  },
  {
    title: "AI & machine learning",
    icon: BrainCircuit,
    description: "Curiosity, meet possibility",
    skills: ["Artificial intelligence", "Machine learning"],
    accent: "skill-intelligence",
  },
  {
    title: "Web foundations",
    icon: Workflow,
    description: "Turning an idea into a page",
    skills: ["HTML", "CSS"],
    accent: "skill-web",
  },
];

const highlightCategories = ["NPTEL course", "Technical workshop", "Certificate", "Achievement"] as const;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Prabavathi M — Aspiring AI & Machine Learning Developer" },
      {
        name: "description",
        content:
          "Meet Prabavathi M, a B.E. Computer Science and Engineering (AI & ML) student at Rajalakshmi Institute of Technology, Chennai.",
      },
      { property: "og:title", content: "Prabavathi M — Aspiring AI & Machine Learning Developer" },
      {
        property: "og:description",
        content:
          "A student's portfolio in artificial intelligence, machine learning, accessible technology, and computer science.",
      },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Portfolio,
});

function readSaved<T>(key: string, fallback: T, schema?: z.ZodType<T>): T {
  try {
    const stored = window.localStorage.getItem(key);
    if (!stored) return fallback;
    const parsed: unknown = JSON.parse(stored);
    if (schema) {
      const result = schema.safeParse(parsed);
      return result.success ? result.data : fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

async function imageToDataUrl(file: File): Promise<string> {
  const parsedFile = certificateSchema.safeParse(file);
  if (!parsedFile.success) throw new Error(parsedFile.error.issues[0]?.message ?? "Please choose an image under 8 MB.");
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This image could not be prepared. Please try another one.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.8);
  } finally {
    image.close();
  }
}

function Portfolio() {
  const [profile, setProfile] = useState(defaultProfile);
  const [projects, setProjects] = useState<SavedProject[]>([starterProject]);
  const [highlights, setHighlights] = useState<SavedHighlight[]>([]);
  const [certificates, setCertificates] = useState<Array<{ id: string; name: string; image: string }>>([]);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [addProjectOpen, setAddProjectOpen] = useState(false);
  const [addHighlightOpen, setAddHighlightOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [portraitDraft, setPortraitDraft] = useState<string | null>(null);
  const [projectImageDraft, setProjectImageDraft] = useState<string | null>(null);
  const [profileError, setProfileError] = useState("");
  const [projectError, setProjectError] = useState("");
  const [highlightError, setHighlightError] = useState("");
  const [certificateError, setCertificateError] = useState("");
  const [contactError, setContactError] = useState("");
  const [contactNotice, setContactNotice] = useState("");
  const [contactDraft, setContactDraft] = useState<ContactFormValues>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const certificateInput = useRef<HTMLInputElement>(null);
  const portraitInput = useRef<HTMLInputElement>(null);
  const projectImageInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setProfile(readSaved(PROFILE_KEY, defaultProfile, portfolioProfileSchema));
    setProjects(readSaved(PROJECTS_KEY, [starterProject], z.array(projectSchema)));
    setHighlights(readSaved(HIGHLIGHTS_KEY, [], z.array(highlightSchema)));
    setCertificates(
      readSaved(
        CERTIFICATES_KEY,
        [],
        z.array(z.object({ id: z.string(), name: z.string(), image: z.string() })),
      ),
    );
    setIsDark(window.localStorage.getItem(THEME_KEY) === "dark");
    setHasHydrated(true);
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    for (const [key, value] of [
      [PROFILE_KEY, profile],
      [PROJECTS_KEY, projects],
      [HIGHLIGHTS_KEY, highlights],
      [CERTIFICATES_KEY, certificates],
    ] as const) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        setCertificateError("Your browser's storage is full. Remove a saved certificate image to make room.");
        break;
      }
    }
    document.documentElement.classList.toggle("dark", isDark);
    window.localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  }, [certificates, hasHydrated, highlights, isDark, profile, projects]);

  const completeContact = profile.name.trim() && profile.email.trim();

  async function handleImageChange(
    event: ChangeEvent<HTMLInputElement>,
    setImage: (image: string | null) => void,
    setError: (message: string) => void,
  ) {
    const [file] = event.target.files ?? [];
    if (!file) return;
    setError("");
    try {
      setImage(await imageToDataUrl(file));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Please choose a supported image.");
      setImage(null);
    }
    event.target.value = "";
  }

  function addCertificateImages(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []).slice(0, Math.max(0, 6 - certificates.length));
    event.target.value = "";
    if (files.length === 0) {
      if (certificates.length >= 6) setCertificateError("You can save up to six certificate images.");
      return;
    }
    void (async () => {
      const newImages: typeof certificates = [];
      try {
        for (const file of files) {
          newImages.push({ id: crypto.randomUUID(), name: file.name.slice(0, 120), image: await imageToDataUrl(file) });
        }
        setCertificates((current) => [...current, ...newImages].slice(0, 6));
        setCertificateError("");
      } catch (error) {
        setCertificateError(error instanceof Error ? error.message : "Please choose supported images under 8 MB each.");
      }
    })();
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileError("");
    const form = new FormData(event.currentTarget);
    const result = portfolioProfileSchema.safeParse({
      name: form.get("name"),
      year: form.get("year"),
      email: form.get("profileEmail"),
      linkedin: form.get("linkedin"),
      github: form.get("github"),
      about: form.get("about"),
      portrait: portraitDraft ?? profile.portrait,
    });
    if (!result.success) {
      setProfileError(result.error.issues[0]?.message ?? "Check your details and try again.");
      return;
    }
    setProfile(result.data);
    setPortraitDraft(null);
    setEditProfileOpen(false);
  }

  function saveNewProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProjectError("");
    const form = new FormData(event.currentTarget);
    const result = projectSchema.safeParse({
      id: crypto.randomUUID(),
      title: form.get("projectTitle"),
      description: form.get("projectDescription"),
      technologies: String(form.get("projectTechnologies") ?? "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean)
        .slice(0, 8),
      image: projectImageDraft ?? "",
    });
    if (!result.success) {
      setProjectError(result.error.issues[0]?.message ?? "Check your project details and try again.");
      return;
    }
    setProjects((current) => [...current, result.data]);
    setProjectImageDraft(null);
    setAddProjectOpen(false);
  }

  function saveHighlight(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHighlightError("");
    const form = new FormData(event.currentTarget);
    const result = highlightSchema.safeParse({
      id: crypto.randomUUID(),
      category: form.get("highlightCategory"),
      title: form.get("highlightTitle"),
      description: form.get("highlightDescription"),
    });
    if (!result.success) {
      setHighlightError(result.error.issues[0]?.message ?? "Check your details and try again.");
      return;
    }
    setHighlights((current) => [...current, result.data]);
    setAddHighlightOpen(false);
  }

  function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setContactError("");
    setContactNotice("");
    const form = new FormData(event.currentTarget);
    const result = contactSchema.safeParse({
      name: form.get("contactName"),
      email: form.get("contactEmail"),
      subject: form.get("contactSubject"),
      message: form.get("contactMessage"),
    });
    if (!result.success) {
      setContactError(result.error.issues[0]?.message ?? "Check your details and try again.");
      return;
    }
    if (!completeContact) {
      setContactError("Add your contact email in the profile editor before sending a message.");
      return;
    }
    const subject = encodeURIComponent(result.data.subject);
    const body = encodeURIComponent(
      `From: ${result.data.name}\nReply to: ${result.data.email}\n\n${result.data.message}`,
    );
    setContactNotice("Your email app is ready to open with your message.");
    window.location.href = `mailto:${encodeURIComponent(profile.email)}?subject=${subject}&body=${body}`;
  }

  function removeCertificate(id: string) {
    setCertificates((current) => current.filter((certificate) => certificate.id !== id));
  }

  function removeProject(id: string) {
    if (id === starterProject.id) return;
    setProjects((current) => current.filter((project) => project.id !== id));
  }

  const displayedName = profile.name.trim() || "Your name";
  const nameParts = displayedName.split(/\s+/);
  const firstName = nameParts[0] ?? displayedName;
  const lastName = nameParts.slice(1).join(" ");

  return (
    <main className="portfolio-page">
      <a className="skip-link" href="#home">
        Skip to content
      </a>

      <header className="site-header">
        <nav aria-label="Main navigation" className="site-nav">
          <a aria-label={`${displayedName} — home`} className="wordmark" href="#home">
            PM<span>.</span>
          </a>
          <div className="nav-links">
            {baseNavigation.map((link) => (
              <a className="nav-link" href={link.href} key={link.href}>
                {link.label}
              </a>
            ))}
          </div>
          <div className="nav-actions">
            <Button
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
              className="theme-toggle"
              onClick={() => setIsDark((current) => !current)}
              size="icon"
              title={isDark ? "Switch to light theme" : "Switch to dark theme"}
              variant="ghost"
            >
              {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            </Button>
            <Button
              aria-label="Edit your profile"
              className="nav-edit"
              onClick={() => setEditProfileOpen(true)}
              size="icon"
              title="Edit profile"
              variant="outline"
            >
              <Pencil aria-hidden="true" />
            </Button>
            <Button
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="mobile-menu-button"
              onClick={() => setMobileMenuOpen((current) => !current)}
              size="icon"
              variant="outline"
            >
              {mobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </Button>
          </div>
        </nav>
        {mobileMenuOpen && (
          <div className="mobile-menu">
            {baseNavigation.map((link) => (
              <a href={link.href} key={link.href} onClick={() => setMobileMenuOpen(false)}>
                {link.label} <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
            <Button
              className="mobile-edit-link"
              onClick={() => {
                setEditProfileOpen(true);
                setMobileMenuOpen(false);
              }}
              variant="secondary"
            >
              <Pencil aria-hidden="true" /> Edit profile
            </Button>
          </div>
        )}
      </header>

      <section aria-labelledby="hero-heading" className="hero-section" id="home">
        <div className="hero-inner page-width">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow">
              <span aria-hidden="true" className="availability-dot" />
              B.E. Computer Science · AI &amp; Machine Learning
            </div>
            <h1 className="hero-heading" id="hero-heading">
              <span className="hello-line">Hello, I’m</span>
              <span className="name-line">{firstName}</span>
              {lastName && <span className="name-line accent-name">{lastName}</span>}
              {!lastName && <span className="name-line accent-name">AI + impact.</span>}
            </h1>
            <p className="hero-subtitle">Aspiring AI &amp; Machine Learning Developer</p>
            <p className="hero-description">
              I’m fascinated by intelligent technology and its potential to make everyday experiences work better for everyone.
            </p>
            <div className="hero-actions">
              <Button asChild className="primary-action" size="lg">
                <a href="#about">
                  A little about me <ArrowDownRight aria-hidden="true" />
                </a>
              </Button>
              <Button asChild className="secondary-action" size="lg" variant="outline">
                <a href="#projects">
                  View my projects <ArrowRight aria-hidden="true" />
                </a>
              </Button>
            </div>
            <div aria-label="Chennai, India" className="hero-location">
              <Map aria-hidden="true" /> Chennai, India
              <span aria-hidden="true" className="location-divider" />
              <span>Open to meaningful ideas</span>
            </div>
          </div>

          <div aria-label={`Profile illustration for ${displayedName}`} className="hero-art">
            <div className="art-orbit orbit-outer" />
            <div className="art-orbit orbit-inner" />
            <div className="portrait-frame">
              {profile.portrait ? (
                <img alt={`Portrait of ${displayedName}`} className="portrait-image" src={profile.portrait} />
              ) : (
                <div aria-label={`Initials for ${displayedName}`} className="portrait-monogram">
                  <span>{nameParts.map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span>
                  <span className="portrait-stars">
                    <Sparkles aria-hidden="true" />
                  </span>
                </div>
              )}
              <span aria-hidden="true" className="portrait-outline" />
              <div className="float-note float-note-top">
                <BrainCircuit aria-hidden="true" /> <span>AI, with purpose</span>
              </div>
              <div className="float-note float-note-bottom">
                <HeartHandshake aria-hidden="true" /> <span>Designed for everyone</span>
              </div>
              <div aria-hidden="true" className="art-star art-star-one">✳</div>
              <div aria-hidden="true" className="art-star art-star-two">✳</div>
            </div>
            <p className="art-caption">
              <span>Curious by nature.</span>
              <span>Creating with intention.</span>
            </p>
            <Button
              aria-label="Add your profile photo"
              className="hero-photo-action"
              onClick={() => {
                setEditProfileOpen(true);
                setProfileError("");
              }}
              size="icon"
              title="Add profile photo"
              variant="outline"
            >
              <Pencil aria-hidden="true" />
            </Button>
          </div>
        </div>
        <a aria-label="Scroll to the about section" className="hero-scroll" href="#about">
          <span>SCROLL TO EXPLORE</span> <ArrowDown aria-hidden="true" />
        </a>
      </section>

      <div aria-label="Areas of interest" className="interest-strip">
        <div className="interest-strip-inner page-width">
          <span>THINGS I’M EXCITED ABOUT</span>
          <i aria-hidden="true" />
          <span>Artificial intelligence</span>
          <i aria-hidden="true" />
          <span>Inclusive technology</span>
          <i aria-hidden="true" />
          <span>Machine learning</span>
        </div>
      </div>

      <section aria-labelledby="about-heading" className="content-section about-section" id="about">
        <div className="page-width">
          <SectionLabel number="01" eyebrow="A LITTLE ABOUT ME" heading="about-heading" title="Curiosity is where it starts." />
          <div className="about-layout">
            <div className="about-intro">
              <p className="about-lead">
                I’m <span>{displayedName}</span> — a computer science student who loves asking <em>“what if?”</em>
              </p>
              <div className="about-points">
                <p>{profile.about}</p>
                <p>
                  At <strong>Rajalakshmi Institute of Technology, Chennai</strong>, I’m pursuing a B.E. in Computer Science and Engineering with a focus on Artificial Intelligence and Machine Learning.
                </p>
                <p>
                  My goal is to grow into an AI/ML developer, keep learning, and contribute to technology that is useful, responsible, and made with people in mind.
                </p>
              </div>
              <Button className="text-action" onClick={() => setEditProfileOpen(true)} variant="link">
                Make this introduction your own <ArrowUpRight aria-hidden="true" />
              </Button>
            </div>
            <div className="about-aside">
              <div aria-hidden="true" className="about-quote-mark">“</div>
              <p>Technology feels most exciting when it opens a door that wasn’t open before.</p>
              <span>MY NORTH STAR</span>
              <div className="about-facts">
                <div>
                  <GraduationCap aria-hidden="true" />
                  <span>Degree</span>
                  <strong>B.E. CSE · AI &amp; ML</strong>
                </div>
                <div>
                  <Map aria-hidden="true" />
                  <span>Based in</span>
                  <strong>Chennai, India</strong>
                </div>
                <div>
                  <Sparkles aria-hidden="true" />
                  <span>Working towards</span>
                  <strong>AI/ML Developer</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="skills-heading" className="content-section skills-section" id="skills">
        <div className="page-width">
          <SectionLabel number="02" eyebrow="MY TOOLKIT" heading="skills-heading" title="The building blocks." />
          <p className="section-lede">
            A growing foundation for turning thoughtful ideas into practical, people-first technology.
          </p>
          <div className="skills-grid">
            {skillGroups.map((group, index) => {
              const Icon = group.icon;
              return (
                <article className={`skill-card ${group.accent}`} key={group.title}>
                  <div className="skill-topline">
                    <span className="skill-icon"><Icon aria-hidden="true" /></span>
                    <span className="skill-index">0{index + 1}</span>
                  </div>
                  <h3>{group.title}</h3>
                  <p>{group.description}</p>
                  <ul className="skill-tags">
                    {group.skills.map((skill) => <li key={skill}>{skill}</li>)}
                  </ul>
                  <div aria-hidden="true" className="skill-decor">
                    <span /><span /><span />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="projects-heading" className="content-section projects-section" id="projects">
        <div className="page-width">
          <SectionLabel number="03" eyebrow="THINGS I’M BUILDING" heading="projects-heading" title="Ideas, made real." />
          <p className="section-lede">
            One meaningful challenge, and a growing list of ideas yet to come.
          </p>
          <div className="project-grid">
            {projects.map((project, index) => (
              <article className="project-card" key={project.id}>
                <div className="project-image-wrap">
                  {project.image ? (
                    <img className="project-image" src={project.image} alt={`Project artwork: ${project.title}`} loading="lazy" />
                  ) : (
                    <div aria-label="A new project" className="project-art-placeholder">
                      <Layers3 aria-hidden="true" />
                    </div>
                  )}
                  <Badge className="project-number">PROJECT 0{index + 1}</Badge>
                  {index > 0 && (
                    <Button
                      aria-label={`Remove ${project.title}`}
                      className="remove-project-button"
                      onClick={() => removeProject(project.id)}
                      size="icon"
                      title="Remove project"
                      variant="secondary"
                    >
                      <X aria-hidden="true" />
                    </Button>
                  )}
                </div>
                <div className="project-content">
                  <div className="project-kicker"><BrainCircuit aria-hidden="true" /> AI FOR EVERYONE</div>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <ul aria-label="Project focus" className="project-tags">
                    {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
                  </ul>
                </div>
              </article>
            ))}
            <button className="add-project-card" onClick={() => { setProjectError(""); setProjectImageDraft(null); setAddProjectOpen(true); }} type="button">
              <span className="add-project-icon"><Plus aria-hidden="true" /></span>
              <strong>There’s room for what’s next.</strong>
              <span>Add another project to your story.</span>
              <span className="add-project-link">Add a project <ArrowUpRight aria-hidden="true" /></span>
            </button>
          </div>
        </div>
      </section>

      <section aria-labelledby="journey-heading" className="content-section journey-section" id="journey">
        <div className="page-width">
          <SectionLabel number="04" eyebrow="WHERE I’M HEADING" heading="journey-heading" title="A foundation for what’s next." />
          <div className="journey-layout">
            <div className="journey-timeline">
              <article className="timeline-entry">
                <div aria-hidden="true" className="timeline-marker"><GraduationCap /></div>
                <div className="timeline-copy">
                  <div className="timeline-topline"><span>MY EDUCATION</span><Badge variant="secondary">{profile.year || "Year of study"}</Badge></div>
                  <h3>Bachelor of Engineering</h3>
                  <p>Computer Science and Engineering</p>
                  <p className="timeline-specialty">Artificial Intelligence and Machine Learning</p>
                  <div className="timeline-college"><BookOpen aria-hidden="true" /> Rajalakshmi Institute of Technology <span>· Chennai</span></div>
                  <Button className="text-action year-edit" onClick={() => setEditProfileOpen(true)} variant="link">
                    {profile.year ? "Update study year" : "Add your current year"} <Pencil aria-hidden="true" />
                  </Button>
                </div>
              </article>
              <article className="timeline-entry future-entry">
                <div aria-hidden="true" className="timeline-marker future-marker"><Sparkles /></div>
                <div className="timeline-copy">
                  <div className="timeline-topline"><span>LOOKING AHEAD</span></div>
                  <h3>AI/ML Developer</h3>
                  <p>Building knowledge, exploring meaningful problems, and working towards a career in artificial intelligence and machine learning.</p>
                </div>
              </article>
            </div>
            <aside className="education-side-note">
              <span aria-hidden="true" className="education-side-icon"><GraduationCap /></span>
              <p>Every good career starts with staying curious.</p>
              <span>ONE STEP AT A TIME</span>
              <ArrowDownRight aria-hidden="true" className="education-side-arrow" />
            </aside>
          </div>
        </div>
      </section>

      <section aria-labelledby="highlights-heading" className="content-section highlights-section" id="highlights">
        <div className="page-width">
          <div className="highlights-heading-row">
            <SectionLabel number="05" eyebrow="MILESTONES & LEARNING" heading="highlights-heading" title="Always learning." />
            <Button className="add-highlight-action" onClick={() => { setHighlightError(""); setAddHighlightOpen(true); }} variant="outline">
              <Plus aria-hidden="true" /> Add a milestone
            </Button>
          </div>
          <p className="section-lede">
            Courses, workshops, and milestones I’ve actually completed — added as my journey unfolds.
          </p>
          <div className="highlight-grid">
            {highlights.length === 0 && certificates.length === 0 ? (
              <div className="highlights-empty">
                <span className="highlight-icon"><Award aria-hidden="true" /></span>
                <div><strong>A space for your real achievements.</strong><span>Add an NPTEL course, workshop, certificate, or achievement when you’re ready.</span></div>
                <ChevronRight aria-hidden="true" className="highlight-chevron" />
              </div>
            ) : (
              <>
                {highlights.map((highlight) => (
                  <article className="highlight-entry" key={highlight.id}>
                    <Award aria-hidden="true" />
                    <Badge variant="secondary">{highlight.category}</Badge>
                    <h3>{highlight.title}</h3>
                    {highlight.description && <p>{highlight.description}</p>}
                  </article>
                ))}
                {certificates.map((certificate) => (
                  <article className="certificate-card" key={certificate.id}>
                    <img src={certificate.image} alt={`Certificate: ${certificate.name}`} loading="lazy" />
                    <span>{certificate.name}</span>
                    <Button aria-label={`Remove ${certificate.name}`} onClick={() => removeCertificate(certificate.id)} size="sm" variant="outline">
                      <X aria-hidden="true" /> Remove
                    </Button>
                  </article>
                ))}
              </>
            )}
          </div>
          <div className="certificate-upload-row">
            <Button
              className="upload-certificate-button"
              disabled={certificates.length >= 6}
              onClick={() => certificateInput.current?.click()}
              variant="outline"
            >
              <ImagePlus aria-hidden="true" /> Add a certificate image
            </Button>
            <input accept="image/*" aria-label="Choose up to six certificate images" className="visually-hidden" multiple onChange={addCertificateImages} ref={certificateInput} type="file" />
            <span>Up to six images · JPG, PNG, or WEBP</span>
            {certificateError && <span className="form-error" role="alert">{certificateError}</span>}
          </div>
        </div>
      </section>

      <section aria-labelledby="contact-heading" className="contact-section" id="contact">
        <div className="page-width contact-inner">
          <div className="contact-copy">
            <span className="eyebrow contact-eyebrow"><span aria-hidden="true" className="availability-dot" /> LET’S CONNECT</span>
            <h2 id="contact-heading">Good ideas start with <em>hello.</em></h2>
            <p>Have an interesting opportunity or want to talk about accessible AI? I’d love to hear from you.</p>
            <div className="contact-links">
              {profile.email ? (
                <a className="contact-social-link" href={`mailto:${profile.email}`}><Mail aria-hidden="true" /> {profile.email} <ArrowUpRight aria-hidden="true" /></a>
              ) : (
                <button className="contact-social-link contact-edit-link" onClick={() => setEditProfileOpen(true)} type="button"><Mail aria-hidden="true" /> Add an email address <Pencil aria-hidden="true" /></button>
              )}
              {profile.linkedin && <a className="contact-social-link" href={profile.linkedin} rel="noreferrer" target="_blank"><Linkedin aria-hidden="true" /> LinkedIn <ArrowUpRight aria-hidden="true" /></a>}
              {profile.github && <a className="contact-social-link" href={profile.github} rel="noreferrer" target="_blank"><Github aria-hidden="true" /> GitHub <ArrowUpRight aria-hidden="true" /></a>}
            </div>
            <div className="resume-download-wrap">
              <Button asChild className="resume-button" size="lg">
                <a download="Prabavathi-M-Resume.pdf" href="/prabavathi-m-resume.pdf">
                  Download my resume <Download aria-hidden="true" />
                </a>
              </Button>
              <span>Your résumé, ready to keep.</span>
            </div>
          </div>

          <form className="contact-form" noValidate onSubmit={submitContact}>
            <div className="contact-form-heading">
              <span>WRITE ME A NOTE</span>
              <h3>Start a conversation.</h3>
            </div>
            <div className="contact-form-grid">
              <label className="form-field" htmlFor="contact-name">Your name
                <Input autoComplete="name" id="contact-name" maxLength={100} name="contactName" onChange={(event) => setContactDraft((current) => ({ ...current, name: event.target.value }))} placeholder="How should I address you?" required value={contactDraft.name} />
              </label>
              <label className="form-field" htmlFor="contact-email">Your email
                <Input autoComplete="email" id="contact-email" maxLength={254} name="contactEmail" onChange={(event) => setContactDraft((current) => ({ ...current, email: event.target.value }))} placeholder="you@example.com" required type="email" value={contactDraft.email} />
              </label>
            </div>
            <label className="form-field" htmlFor="contact-subject">Subject
              <Input id="contact-subject" maxLength={120} name="contactSubject" onChange={(event) => setContactDraft((current) => ({ ...current, subject: event.target.value }))} placeholder="What would you like to talk about?" required value={contactDraft.subject} />
            </label>
            <label className="form-field" htmlFor="contact-message">Message
              <Textarea id="contact-message" maxLength={2000} name="contactMessage" onChange={(event) => setContactDraft((current) => ({ ...current, message: event.target.value }))} placeholder="A little about what’s on your mind…" required rows={4} value={contactDraft.message} />
            </label>
            {contactError && <p className="form-error" role="alert">{contactError}</p>}
            {contactNotice && <p className="form-success" role="status">{contactNotice}</p>}
            <Button className="contact-submit" type="submit" size="lg">
              Send a message <Send aria-hidden="true" />
            </Button>
            <p className="form-disclaimer">Opens your email app to send your message.</p>
          </form>
        </div>
      </section>

      <footer className="site-footer">
        <div className="page-width footer-inner">
          <a aria-label={`${displayedName} — back to top`} className="wordmark footer-wordmark" href="#home">PM<span>.</span></a>
          <span>Made with curiosity, in Chennai.</span>
          <a className="back-to-top" href="#home">Back to top <ArrowUpRight aria-hidden="true" /></a>
          <span className="footer-copyright">© {new Date().getFullYear()} {displayedName}</span>
        </div>
      </footer>

      <Dialog onOpenChange={(open) => { setEditProfileOpen(open); if (!open) { setPortraitDraft(null); setProfileError(""); } }} open={editProfileOpen}>
        <DialogContent className="portfolio-dialog">
          <DialogHeader>
            <span className="dialog-eyebrow"><Pencil aria-hidden="true" /> YOUR DETAILS</span>
            <DialogTitle>Make this page yours.</DialogTitle>
            <DialogDescription>Your details are saved in this browser. Only share details you want recruiters to see.</DialogDescription>
          </DialogHeader>
          <form className="dialog-form" onSubmit={saveProfile}>
            <label className="form-field" htmlFor="profile-name">Name
              <Input autoComplete="name" defaultValue={profile.name} id="profile-name" maxLength={100} name="name" required />
            </label>
            <label className="form-field" htmlFor="profile-year">Current year of study
              <Input defaultValue={profile.year} id="profile-year" maxLength={60} name="year" placeholder="For example, 2nd year" />
            </label>
            <label className="form-field" htmlFor="profile-email">Contact email
              <Input autoComplete="email" defaultValue={profile.email} id="profile-email" maxLength={254} name="profileEmail" placeholder="you@example.com" type="email" />
            </label>
            <label className="form-field" htmlFor="profile-linkedin">LinkedIn profile link <span>(optional)</span>
              <Input defaultValue={profile.linkedin} id="profile-linkedin" maxLength={240} name="linkedin" placeholder="https://www.linkedin.com/in/…" type="url" />
            </label>
            <label className="form-field" htmlFor="profile-github">GitHub profile link <span>(optional)</span>
              <Input defaultValue={profile.github} id="profile-github" maxLength={240} name="github" placeholder="https://github.com/…" type="url" />
            </label>
            <label className="form-field" htmlFor="profile-about">Introduction
              <Textarea defaultValue={profile.about} id="profile-about" maxLength={600} name="about" rows={3} />
            </label>
            <div className="profile-photo-row">
              <Button className="photo-upload-button" onClick={() => portraitInput.current?.click()} type="button" variant="outline">
                <ImagePlus aria-hidden="true" /> {portraitDraft || profile.portrait ? "Change profile photo" : "Add profile photo"}
              </Button>
              <input accept="image/*" aria-label="Choose a profile photo" className="visually-hidden" onChange={(event) => { void handleImageChange(event, setPortraitDraft, setProfileError); }} ref={portraitInput} type="file" />
              {portraitDraft && <span className="photo-selected"><Check aria-hidden="true" /> Photo ready</span>}
              {profile.portrait && !portraitDraft && <Button onClick={() => setPortraitDraft("")} type="button" variant="ghost">Remove photo</Button>}
            </div>
            {profileError && <p className="form-error" role="alert">{profileError}</p>}
            <div className="dialog-actions">
              <Button className="save-profile-button" type="submit"><Check aria-hidden="true" /> Save changes</Button>
              <Button onClick={() => setEditProfileOpen(false)} type="button" variant="outline">Cancel</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={addProjectOpen} onOpenChange={(open) => { setAddProjectOpen(open); if (!open) { setProjectImageDraft(null); setProjectError(""); } }}>
        <DialogContent className="portfolio-dialog">
          <DialogHeader>
            <span className="dialog-eyebrow"><Layers3 aria-hidden="true" /> YOUR WORK</span>
            <DialogTitle>Add a project.</DialogTitle>
            <DialogDescription>Tell the story of something you’ve really worked on.</DialogDescription>
          </DialogHeader>
          <form className="dialog-form" onSubmit={saveNewProject}>
            <label className="form-field" htmlFor="new-project-title">Project name
              <Input id="new-project-title" maxLength={120} name="projectTitle" placeholder="A short, clear title" required />
            </label>
            <label className="form-field" htmlFor="new-project-description">What does it do?
              <Textarea id="new-project-description" maxLength={600} name="projectDescription" placeholder="What problem does it address, and what did you contribute?" required rows={4} />
            </label>
            <label className="form-field" htmlFor="new-project-technologies">Tools or technologies <span>(separate with commas)</span>
              <Input id="new-project-technologies" maxLength={240} name="projectTechnologies" placeholder="Python, HTML, CSS" />
            </label>
            <div className="profile-photo-row">
              <Button className="photo-upload-button" onClick={() => projectImageInput.current?.click()} type="button" variant="outline"><ImagePlus aria-hidden="true" /> Add project image</Button>
              <input accept="image/*" aria-label="Choose a project image" className="visually-hidden" onChange={(event) => { void handleImageChange(event, setProjectImageDraft, setProjectError); }} ref={projectImageInput} type="file" />
              {projectImageDraft && <span className="photo-selected"><Check aria-hidden="true" /> Image ready</span>}
            </div>
            {projectError && <p className="form-error" role="alert">{projectError}</p>}
            <div className="dialog-actions"><Button className="save-profile-button" type="submit"><Plus aria-hidden="true" /> Add project</Button><Button onClick={() => setAddProjectOpen(false)} type="button" variant="outline">Cancel</Button></div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={addHighlightOpen} onOpenChange={(open) => { setAddHighlightOpen(open); if (!open) setHighlightError(""); }}>
        <DialogContent className="portfolio-dialog">
          <DialogHeader>
            <span className="dialog-eyebrow"><Award aria-hidden="true" /> A REAL MILESTONE</span>
            <DialogTitle>Celebrate what you’ve done.</DialogTitle>
            <DialogDescription>Add a course or achievement you’ve actually completed.</DialogDescription>
          </DialogHeader>
          <form className="dialog-form" onSubmit={saveHighlight}>
            <label className="form-field" htmlFor="highlight-category">Type
              <select className="form-select" defaultValue="NPTEL course" id="highlight-category" name="highlightCategory">{highlightCategories.map((category) => <option key={category}>{category}</option>)}</select>
            </label>
            <label className="form-field" htmlFor="highlight-title">Name
              <Input id="highlight-title" maxLength={140} name="highlightTitle" placeholder="Course, event, or achievement" required />
            </label>
            <label className="form-field" htmlFor="highlight-description">A little more detail <span>(optional)</span>
              <Textarea id="highlight-description" maxLength={280} name="highlightDescription" placeholder="What did you learn or accomplish?" rows={3} />
            </label>
            {highlightError && <p className="form-error" role="alert">{highlightError}</p>}
            <div className="dialog-actions"><Button className="save-profile-button" type="submit"><Plus aria-hidden="true" /> Save milestone</Button><Button onClick={() => setAddHighlightOpen(false)} type="button" variant="outline">Cancel</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function SectionLabel({ number, eyebrow, heading, title }: { number: string; eyebrow: string; heading: string; title: string }) {
  return (
    <div className="section-heading">
      <span aria-hidden="true" className="section-number">{number}</span>
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2 id={heading}>{title}</h2>
      </div>
      <span aria-hidden="true" className="section-rule" />
    </div>
  );
}