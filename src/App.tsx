import { Suspense, lazy, useEffect, useState } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  ABOUT_TABS,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  PROJECT_GRID_ORDER,
  SKILL_GROUPS,
  type AboutTab,
  type Experience,
  type Project,
} from "./data/portfolio";
import { assetUrl } from "./lib/assetUrl";
import {
  ArchitectureTabs,
  ProjectCardCarousel,
  ProjectScreenshots,
  cn,
} from "./components/project-ui";
const ProjectPage = lazy(() => import("./pages/ProjectPage"));
import "./App.css";


function SkillGroupIcon({ title }: { title: string }) {
  const lower = title.toLowerCase();
  if (lower.includes("language")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="skills-group-icon">
        <path d="M8 4h8v2H8zM6 8h12v2H6zM8 12h8v2H8zM10 16h4v2h-4z" />
      </svg>
    );
  }
  if (lower.includes("frontend") || lower.includes("web")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="skills-group-icon">
        <path d="M3 5h18v14H3zM5 7v10h14V7zM8 10l-2 2 2 2M16 10l2 2-2 2" />
      </svg>
    );
  }
  if (lower.includes("backend")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="skills-group-icon">
        <path d="M4 6h16v4H4zM4 14h16v4H4zM7 8h2M7 16h2M12 8h5M12 16h5" />
      </svg>
    );
  }
  if (lower.includes("chatbot") || lower.includes("ai")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="skills-group-icon">
        <path d="M4 5h16v10H8l-4 4zM8 9h2v2H8zM12 9h2v2h-2zM16 9h2v2h-2z" />
      </svg>
    );
  }
  if (lower.includes("deploy") || lower.includes("devops")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="skills-group-icon">
        <path d="M12 3l4 4h-3v5h-2V7H8zM5 14h14v7H5zM8 17h8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="skills-group-icon">
      <path d="M4 6h16v12H4zM8 10h8M8 14h5" />
    </svg>
  );
}

function highlightTermsInText(text: string, terms: string[]) {
  if (!terms.length) return text;

  const sorted = [...terms].sort((a, b) => b.length - a.length);
  const pattern = sorted
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  const regex = new RegExp(`(${pattern})`, "g");
  const parts = text.split(regex);

  return parts.map((part, index) =>
    sorted.includes(part) ? (
      <strong key={`${part}-${index}`} className="about-kw">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

function ExperienceTabs({ jobs }: { jobs: Experience[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const job = jobs[activeIndex] ?? jobs[0];

  return (
    <div className="about-tabs-wrap">
      <div
        className="about-tabs about-tabs-dynamic"
        style={{
          gridTemplateColumns: `repeat(${jobs.length}, minmax(0, 1fr))`,
        }}
        role="tablist"
        aria-label="Experience"
      >
        {jobs.map((entry, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={entry.id}
              id={`experience-tab-${entry.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls="experience-panel"
              className={cn("about-tab", isActive && "about-tab-active")}
              onClick={() => setActiveIndex(index)}
            >
              {entry.tabLabel}
            </button>
          );
        })}
      </div>
      <div
        className="about-panel glass"
        role="tabpanel"
        id="experience-panel"
        aria-labelledby={`experience-tab-${job.id}`}
      >
        <h3 className="about-panel-title">
          {job.company}
          <span className="experience-meta-inline">
            {" "}
            · {job.period} · {job.location}
          </span>
        </h3>
        <p className="experience-role">{job.role}</p>
        {job.intro && <p>{job.intro}</p>}
        <ul className="experience-bullets">
          {job.bullets.map((bullet) => (
            <li key={bullet}>
              {job.highlightTerms?.length
                ? highlightTermsInText(bullet, job.highlightTerms)
                : bullet}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function AboutTabs({ tabs }: { tabs: AboutTab[] }) {
  const chatbotTabIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === "chatbot-dev"),
  );
  const [activeIndex, setActiveIndex] = useState(chatbotTabIndex);
  const active = tabs[activeIndex] ?? tabs[0];

  return (
    <div className="about-tabs-wrap">
      <div className="about-tabs" role="tablist" aria-label="About">
        {tabs.map((tab, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={tab.id}
              id={`about-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls="about-panel"
              className={cn("about-tab", isActive && "about-tab-active")}
              onClick={() => setActiveIndex(index)}
            >
              {tab.tabLabel}
            </button>
          );
        })}
      </div>
      <div
        className="about-panel glass"
        role="tabpanel"
        id="about-panel"
        aria-labelledby={`about-tab-${active.id}`}
      >
        <h3 className="about-panel-title">{active.title}</h3>

        {active.education ? (
          <div className="about-education">
            <p className="about-school">{PROFILE.education.school}</p>
            <p>{PROFILE.education.degree}</p>
            <p className="about-muted">
              {PROFILE.education.period} · {PROFILE.education.gpa}
            </p>
          </div>
        ) : (
          <>
            {active.paragraphs?.map((para, index) => (
              <p key={para}>
                {index === active.highlightParagraphIndex &&
                active.highlightTerms
                  ? highlightTermsInText(para, active.highlightTerms)
                  : para}
              </p>
            ))}

            {active.projects && active.projects.length > 0 && (
              <div className="about-projects">
                {active.projects.map((project) => (
                  <article key={project.name} className="about-project">
                    <h4 className="about-project-head">
                      <span className="about-project-name">{project.name}</span>
                      <span className="about-project-sep" aria-hidden>
                        ·
                      </span>
                      <span className="about-project-client">
                        {project.client}
                      </span>
                    </h4>
                    <p>
                      {project.highlightTerms?.length
                        ? highlightTermsInText(
                            project.description,
                            project.highlightTerms,
                          )
                        : project.description}
                    </p>
                  </article>
                ))}
              </div>
            )}

            {active.responseTypes && active.responseTypes.length > 0 && (
              <div className="about-meta-block">
                <span className="about-meta-label">Response types</span>
                <div className="about-chips">
                  {active.responseTypes.map((type) => (
                    <span key={type} className="about-chip">
                      {type}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {active.clients && active.clients.length > 0 && (
              <div className="about-meta-block">
                <span className="about-meta-label">Clients</span>
                <div className="about-chips">
                  {active.clients.map((client) => (
                    <span key={client} className="about-chip about-chip-client">
                      {client}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function HeroBadgeIcon({ icon }: { icon: string }) {
  if (icon === "medal") {
    return (
      <svg className="hero-badge-icon" viewBox="0 0 64 72" aria-hidden>
        <circle cx="32" cy="28" r="18" fill="#d4a017" />
        <path
          fill="#e8c547"
          d="M32 14 L34 22 L42 22 L36 27 L38 35 L32 31 L26 35 L28 27 L22 22 L30 22 Z"
        />
        <path
          fill="#b8860b"
          d="M20 40 L14 58 L26 50 L32 58 L38 50 L50 58 L44 40 Z"
        />
      </svg>
    );
  }
  if (icon === "ai") {
    return (
      <svg className="hero-badge-icon" viewBox="0 0 24 24" aria-hidden>
        <path
          fill="currentColor"
          d="M12 2a7 7 0 0 1 7 7c0 2.8-1.6 5.2-4 6.3V18a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-2.7A7 7 0 0 1 5 9a7 7 0 0 1 7-7zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"
        />
        <path fill="currentColor" d="M9 20h6v2H9z" opacity="0.85" />
      </svg>
    );
  }
  return (
    <svg className="hero-badge-icon" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4V5zm3 3h10v2H7V8zm0 4h7v2H7v-2z"
      />
    </svg>
  );
}

type ContactUspSlide = (typeof PROFILE.contactUspSlides)[number];

function ContactUspSlider({ slides }: { slides: readonly ContactUspSlide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % slides.length);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="contact-usp-slider" role="region" aria-roledescription="carousel" aria-label="Core strengths">
      <div
        className="contact-usp-slider-track"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <article
            key={slide.id}
            className={cn(
              "contact-usp-slide glass",
              slide.emphasis && "contact-usp-slide-emphasis",
              index === activeIndex && "contact-usp-slide-active"
            )}
            aria-hidden={index !== activeIndex}
          >
            <div className="contact-usp-slide-media">
              <img
                src={assetUrl(slide.image)}
                width={slide.imageWidth}
                height={slide.imageHeight}
                alt={slide.imageAlt}
                loading="lazy"
              />
            </div>
            <div className="contact-usp-slide-copy sr-only">
              <h3>{slide.title}</h3>
              <p>{slide.subtitle}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="contact-usp-dots" role="tablist" aria-label="USP slides">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={slide.title}
            className={cn(
              "contact-usp-dot",
              index === activeIndex && "contact-usp-dot-active"
            )}
            onClick={() => setActiveIndex(index)}
          />
        ))}
      </div>
    </div>
  );
}

const NAV = [
  { id: "home", label: "Home", icon: "home" },
  { id: "about", label: "About", icon: "about" },
  { id: "experience", label: "Experience", icon: "experience" },
  { id: "projects", label: "Projects", icon: "projects" },
  { id: "skills", label: "Skills", icon: "skills" },
  { id: "contact", label: "Contact", icon: "contact" },
] as const;

const NAV_SCROLL_OFFSET = 72;

let scrollLockSection: (typeof NAV)[number]["id"] | null = null;

function scrollToSection(id: (typeof NAV)[number]["id"]) {
  const el = document.getElementById(id);
  if (!el) return;
  scrollLockSection = id;

  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  );
  const target = Math.max(0, el.offsetTop - NAV_SCROLL_OFFSET);
  const top = Math.min(target, maxScroll);

  window.scrollTo({ top, behavior: "smooth" });
}

function getActiveSectionFromScroll(): (typeof NAV)[number]["id"] {
  const scrollY = window.scrollY;
  const anchor = scrollY + NAV_SCROLL_OFFSET + 8;
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  );

  for (const { id } of NAV) {
    const el = document.getElementById(id);
    if (!el) continue;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (anchor >= top && anchor < bottom) {
      return id;
    }
  }

  if (scrollY >= maxScroll - 8) {
    return "contact";
  }

  for (let i = NAV.length - 1; i >= 0; i--) {
    const { id } = NAV[i];
    const el = document.getElementById(id);
    if (!el) continue;
    if (anchor >= el.offsetTop) {
      return id;
    }
  }

  return NAV[0].id;
}

function NavDrawerIcon({ icon }: { icon: (typeof NAV)[number]["icon"] }) {
  const props = { viewBox: "0 0 24 24", width: 20, height: 20, "aria-hidden": true as const };
  switch (icon) {
    case "home":
      return (
        <svg {...props}>
          <path
            fill="currentColor"
            d="M12 3.2 4 9v11h5v-6h6v6h5V9l-8-5.8z"
          />
        </svg>
      );
    case "about":
      return (
        <svg {...props}>
          <path
            fill="currentColor"
            d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-3.3 0-6 1.6-6 3.6V20h12v-2.4c0-2-2.7-3.6-6-3.6z"
          />
        </svg>
      );
    case "experience":
      return (
        <svg {...props}>
          <path
            fill="currentColor"
            d="M4 7h16v2H4V7zm2 4h12v9H6v-9zm2 2v5h8v-5H8zm-2-8h12v2H6V5z"
          />
        </svg>
      );
    case "projects":
      return (
        <svg {...props}>
          <path
            fill="currentColor"
            d="M4 6h6v6H4V6zm0 8h6v6H4v-6zm8-8h8v6h-8V6zm0 8h8v6h-8v-6z"
          />
        </svg>
      );
    case "skills":
      return (
        <svg {...props}>
          <path
            fill="currentColor"
            d="M12 2 9 8l-6 .5 4.5 4-1.5 6.5L12 16l4 3 1.5-6.5L22 8.5 16 8 12 2z"
          />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <path
            fill="currentColor"
            d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5L4 8V6l8 5 8-5v2z"
          />
        </svg>
      );
  }
}

function ResumeDownloadIcon() {
  return (
    <svg className="btn-icon" viewBox="0 0 24 24" width={18} height={18} aria-hidden>
      <path
        fill="currentColor"
        d="M12 3a1 1 0 0 1 1 1v7.6l2.3-2.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L11 11.6V4a1 1 0 0 1 1-1zm-7 14a1 1 0 0 1 1-1h12a1 1 0 1 1 0 2H6a1 1 0 0 1-1-1z"
      />
    </svg>
  );
}

function ResumeDownloadLink({
  className,
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  return (
    <a
      href={assetUrl(`/${PROFILE.resume.file}`)}
      download={PROFILE.resume.downloadName}
      className={cn("btn btn-primary btn-with-icon nav-resume-btn", className)}
      onClick={onClick}
    >
      <ResumeDownloadIcon />
      Resume
    </a>
  );
}

function NavDrawerChevron() {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden>
      <path
        fill="currentColor"
        d="M9.3 6.3a1 1 0 0 1 1.4 0l4.6 4.6a1 1 0 0 1 0 1.4l-4.6 4.6a1 1 0 0 1-1.4-1.4L13.4 12 9.3 7.7a1 1 0 0 1 0-1.4z"
      />
    </svg>
  );
}

const CONTACT_LINKS = [
  {
    id: "email",
    label: "Email",
    value: PROFILE.email,
    href: `mailto:${PROFILE.email}`,
    icon: "mail",
  },
  {
    id: "phone",
    label: "Phone",
    value: PROFILE.phone,
    href: `tel:${PROFILE.phone.replace(/\s/g, "")}`,
    icon: "phone",
  },
  {
    id: "github",
    label: "GitHub",
    value: "github.com/Param3504",
    href: PROFILE.github,
    icon: "github",
    external: true,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    value: "linkedin.com/in/param-prajapati",
    href: PROFILE.linkedin,
    icon: "linkedin",
    external: true,
  },
] as const;

function ContactLinkIcon({ icon }: { icon: string }) {
  if (icon === "mail") {
    return (
      <svg className="contact-link-icon" viewBox="0 0 24 24" aria-hidden>
        <path
          fill="currentColor"
          d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm0 2v.2l8 5.2 8-5.2V8H4zm16 2.3l-7.4 4.8a1 1 0 0 1-1.2 0L4 10.3V16h16v-5.7z"
        />
      </svg>
    );
  }
  if (icon === "github") {
    return (
      <svg className="contact-link-icon" viewBox="0 0 24 24" aria-hidden>
        <path
          fill="currentColor"
          d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z"
        />
      </svg>
    );
  }
  if (icon === "phone") {
    return (
      <svg className="contact-link-icon" viewBox="0 0 24 24" aria-hidden>
        <path
          fill="currentColor"
          d="M6.5 3h2.2l1.1 4.6-2.1 1.2a12 12 0 0 0 5.5 5.5l1.2-2.1L18.4 13v2.2a1.5 1.5 0 0 1-1.4 1.5C9.8 17.2 6.8 14.2 5.5 7.9A1.5 1.5 0 0 1 6.5 3z"
        />
      </svg>
    );
  }
  return (
    <svg className="contact-link-icon" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M4.5 3.5A2.5 2.5 0 1 1 9.5 8 2.5 2.5 0 0 1 4.5 3.5zM3 9h4v12H3V9zm7 0h4v1.7c.8-1.1 2.1-1.8 3.7-1.8 3.1 0 4.3 2 4.3 5.5V21h-4v-7.2c0-1.7-.6-2.9-2.2-2.9-1.2 0-1.9.8-2.2 1.6-.1.3-.2.7-.2 1.1V21h-4V9z"
      />
    </svg>
  );
}

export default function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || undefined;
  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/projects/:projectId"
          element={
            <Suspense fallback={null}>
              <ProjectPage />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function HomePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<(typeof NAV)[number]["id"]>(
    NAV[0].id,
  );
  const [projectFilter, setProjectFilter] = useState<
    "all" | "gen-ai" | "chatbot"
  >("all");

  useEffect(() => {
    const scrollTo = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (!scrollTo) return;
    const sectionId = NAV.find((item) => item.id === scrollTo)?.id ?? NAV[0].id;
    setActiveSection(sectionId);
    scrollLockSection = sectionId;
    requestAnimationFrame(() => scrollToSection(sectionId));
    navigate(".", { replace: true, state: {} });
  }, [location, navigate]);

  useEffect(() => {
    const updateFromScroll = () => {
      setScrolled(window.scrollY > 24);
      if (scrollLockSection) {
        setActiveSection(scrollLockSection);
        return;
      }
      setActiveSection(getActiveSectionFromScroll());
    };

    const releaseScrollLock = () => {
      if (!scrollLockSection) return;
      scrollLockSection = null;
      setActiveSection(getActiveSectionFromScroll());
    };

    updateFromScroll();
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll);
    window.addEventListener("scrollend", releaseScrollLock, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
      window.removeEventListener("scrollend", releaseScrollLock);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  const featured = PROJECTS.find((p) => p.featured);
  const gridProjects = PROJECT_GRID_ORDER.map((id) =>
    PROJECTS.find((p) => p.id === id),
  ).filter((p): p is Project => p != null);
  const genAiProjectIds = new Set([
    "trade-promo",
    "compass-data-companion",
    "pfizer-bot",
    "atlas",
  ]);
  const chatBotProjectIds = new Set([
    "compass-data-companion",
    "pfizer-bot",
    "atlas",
  ]);
  const filteredGridProjects = gridProjects.filter((project) => {
    if (projectFilter === "gen-ai") return genAiProjectIds.has(project.id);
    if (projectFilter === "chatbot") return chatBotProjectIds.has(project.id);
    return true;
  });

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <div className="bg-mesh" aria-hidden />
      <header
        className={cn(
          "nav",
          scrolled && "nav-scrolled",
          mobileMenuOpen && "nav-menu-open",
        )}
      >
        <div className="container nav-inner">
          <a
            href="#home"
            className="nav-logo"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              setActiveSection("home");
              scrollToSection("home");
            }}
          >
            PP<span className="nav-dot">.</span>
          </a>
          <nav className="nav-links nav-links-desktop" aria-label="Main">
            {NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={cn(activeSection === item.id && "nav-link-active")}
                aria-current={activeSection === item.id ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  setActiveSection(item.id);
                  scrollToSection(item.id);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="nav-header-actions">
            <a
              href="#contact"
              className="btn btn-outline btn-with-icon nav-contact-header"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                setActiveSection("contact");
                scrollToSection("contact");
              }}
            >
              <svg
                className="btn-icon"
                viewBox="0 0 24 24"
                width={16}
                height={16}
                aria-hidden
              >
                <path
                  fill="currentColor"
                  d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5L4 8V6l8 5 8-5v2z"
                />
              </svg>
              Contact me
            </a>
            <ResumeDownloadLink
              className="nav-resume-header"
              onClick={() => setMobileMenuOpen(false)}
            />
          </div>
          <button
            type="button"
            className="nav-menu-toggle"
            aria-expanded={mobileMenuOpen}
            aria-controls="nav-mobile-panel"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <span className="nav-menu-bar" aria-hidden />
            <span className="nav-menu-bar" aria-hidden />
            <span className="nav-menu-bar" aria-hidden />
          </button>
        </div>
      </header>

      <div
        id="nav-mobile-panel"
        className={cn("nav-mobile-panel", mobileMenuOpen && "nav-mobile-panel-open")}
        aria-hidden={!mobileMenuOpen}
      >
        <button
          type="button"
          className="nav-mobile-backdrop"
          aria-label="Close menu"
          tabIndex={mobileMenuOpen ? 0 : -1}
          onClick={() => setMobileMenuOpen(false)}
        />
        <div className="nav-mobile-sheet">
          <div className="nav-drawer-header">
            <a
              href="#home"
              className="nav-logo nav-drawer-logo"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                setActiveSection("home");
                scrollToSection("home");
              }}
            >
              PP<span className="nav-dot">.</span>
            </a>
            <button
              type="button"
              className="nav-drawer-close"
              aria-label="Close menu"
              onClick={() => setMobileMenuOpen(false)}
            >
              <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden>
                <path
                  fill="currentColor"
                  d="M6.4 5.3a1 1 0 0 1 1.4 0L12 9.5l4.2-4.2a1 1 0 1 1 1.4 1.4L13.4 11l4.2 4.2a1 1 0 0 1-1.4 1.4L12 12.5l-4.2 4.2a1 1 0 0 1-1.4-1.4l4.2-4.2-4.2-4.2a1 1 0 0 1 0-1.4z"
                />
              </svg>
            </button>
          </div>
          <div className="nav-drawer-divider" aria-hidden />

          <nav className="nav-drawer-links" aria-label="Mobile">
            {NAV.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={cn(
                    "nav-drawer-link",
                    isActive && "nav-drawer-link-active",
                  )}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    setActiveSection(item.id);
                    requestAnimationFrame(() => scrollToSection(item.id));
                  }}
                >
                  <span className="nav-drawer-link-glow" aria-hidden />
                  <span className="nav-drawer-link-icon">
                    <NavDrawerIcon icon={item.icon} />
                  </span>
                  <span className="nav-drawer-link-label">{item.label}</span>
                  <span className="nav-drawer-link-chevron">
                    <NavDrawerChevron />
                  </span>
                </a>
              );
            })}
          </nav>

          <div className="nav-drawer-cta">
            <div className="nav-drawer-cta-badge" aria-hidden>
              <svg viewBox="0 0 24 24" width={20} height={20}>
                <path
                  fill="currentColor"
                  d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-2 11H6.8l-2.2 2.2V4h15v9z"
                />
              </svg>
            </div>
            <p className="nav-drawer-cta-title">
              Let&apos;s build something{" "}
              <span className="nav-drawer-cta-accent">amazing</span> together.
            </p>
            <p className="nav-drawer-cta-text">
              I&apos;m available for exciting opportunities and collaborations.
            </p>
            <button
              type="button"
              className="btn btn-primary nav-drawer-cta-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                setActiveSection("contact");
                requestAnimationFrame(() => scrollToSection("contact"));
              }}
            >
              <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden>
                <path
                  fill="currentColor"
                  d="M2 21 22 12 2 3v7l12 2-12 2v7z"
                />
              </svg>
              Contact Me
            </button>
          </div>

          <div className="nav-drawer-social">
            <p className="nav-drawer-social-label">
              <span className="nav-drawer-social-line" aria-hidden />
              Find me on
            </p>
            <div className="nav-drawer-social-row">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="nav-drawer-social-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="nav-drawer-social-icon">
                  <ContactLinkIcon icon="github" />
                </span>
                <span>
                  GitHub
                  <span className="sr-only"> (opens in a new tab)</span>
                </span>
              </a>
              <span className="nav-drawer-social-sep" aria-hidden />
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="nav-drawer-social-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="nav-drawer-social-icon">
                  <ContactLinkIcon icon="linkedin" />
                </span>
                <span>
                  LinkedIn
                  <span className="sr-only"> (opens in a new tab)</span>
                </span>
              </a>
              <span className="nav-drawer-social-sep" aria-hidden />
              <a
                href={assetUrl(`/${PROFILE.resume.file}`)}
                download={PROFILE.resume.downloadName}
                className="nav-drawer-social-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="nav-drawer-social-icon">
                  <svg className="contact-link-icon" viewBox="0 0 24 24" aria-hidden>
                    <path
                      fill="currentColor"
                      d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm4 18H6V4h7v5h5v11z"
                    />
                  </svg>
                </span>
                <span>Resume</span>
              </a>
            </div>
          </div>

          <p className="nav-drawer-footer">
            © {new Date().getFullYear()}{" "}
            <span>{PROFILE.name}</span>. All rights reserved.
          </p>
        </div>
      </div>

      <main id="main-content">
        <section id="home" className="hero section">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="hero-eyebrow">Portfolio · Product Engineering</p>
              <h1 className="hero-title">
                Hi, I&apos;m{" "}
                <span className="text-gradient">{PROFILE.name}</span>
              </h1>
              <div className="hero-role-pills">
                {PROFILE.heroRoleChips.map((role) => (
                  <p key={role} className="hero-role-pill">
                    {role}
                  </p>
                ))}
              </div>
              <div className="hero-badges" aria-label="Highlights">
                {PROFILE.heroBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className={cn(
                      "hero-badge glass",
                      `hero-badge-${badge.tone}`,
                    )}
                  >
                    <HeroBadgeIcon icon={badge.icon} />
                    <div className="hero-badge-text">
                      <p className="hero-badge-title">{badge.label}</p>
                      <p className="hero-badge-detail">{badge.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="hero-tagline">{PROFILE.tagline}</p>
              <div className="hero-stats" aria-label="Career highlights">
                {PROFILE.heroStats.map((stat) => (
                  <div key={stat.label} className="hero-stat">
                    <span className="hero-stat-value">{stat.value}</span>
                    <span className="hero-stat-label">{stat.label}</span>
                  </div>
                ))}
              </div>
              <p className="hero-mercor-note">
                Also worked as an independent contractor with{" "}
                <strong>Mercor</strong>, {PROFILE.mercorNote}
              </p>
              <div className="hero-actions">
                <a href="#projects" className="btn btn-primary">
                  View projects
                </a>
                <a href="#contact" className="btn btn-outline btn-with-icon">
                  <svg
                    className="btn-icon"
                    viewBox="0 0 24 24"
                    width={18}
                    height={18}
                    aria-hidden
                  >
                    <path
                      fill="currentColor"
                      d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5L4 8V6l8 5 8-5v2z"
                    />
                  </svg>
                  Contact me
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline"
                >
                  GitHub
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <ResumeDownloadLink className="hero-resume-btn" />
              </div>
              <div className="hero-meta">
                <span>{PROFILE.location}</span>
                <span className="meta-sep">·</span>
                <span>{PROFILE.education.degree}</span>
              </div>
            </div>
            <div className="hero-visual">
              <div className="hero-image-ring">
                <img
                  src={assetUrl("/profile.png")}
                  alt={PROFILE.name}
                  className="hero-image"
                  width={360}
                  height={360}
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="section">
          <div className="container">
            <span className="section-label">About</span>
            <h2 className="section-title">
              Building products that teams rely on
            </h2>
            <AboutTabs tabs={ABOUT_TABS} />
          </div>
        </section>

        <section id="experience" className="section section-alt">
          <div className="container">
            <span className="section-label">Experience</span>
            <h2 className="section-title">Where I&apos;ve worked</h2>
            <ExperienceTabs jobs={EXPERIENCE} />
          </div>
        </section>

        <section id="projects" className="section">
          <div className="container">
            <span className="section-label">Projects</span>
            <h2 className="section-title">Most Recent Work</h2>
            <p className="section-intro">Entire Journey</p>

            {featured && (
              <article className="glass project-featured">
                <Link
                  to={`/projects/${featured.id}`}
                  className={cn(
                    "project-featured-media project-card-clickable",
                    "project-featured-link",
                  )}
                >
                  {featured.screenshots && featured.screenshots.length > 0 ? (
                    <ProjectScreenshots images={featured.screenshots} />
                  ) : (
                    <img src={assetUrl(featured.image)} alt={featured.title} loading="lazy" />
                  )}
                </Link>
                <div className="project-featured-body">
                  <p className="project-client">{featured.client}</p>
                  <h3>
                    <Link to={`/projects/${featured.id}`} className="project-inline-link">
                      {featured.title}
                    </Link>
                  </h3>
                  <p className="project-subtitle">{featured.subtitle}</p>
                  <div className="project-tags">
                    {featured.tags.map((t) => (
                      <span key={t} className="tag">
                        {t}
                      </span>
                    ))}
                  </div>
                  {featured.stackSummary && (
                    <p className="project-stack-summary">
                      {featured.stackSummary}
                    </p>
                  )}
                  {featured.architectureLayers &&
                    featured.architectureLayers.length > 0 && (
                      <ArchitectureTabs layers={featured.architectureLayers} />
                    )}
                  <ul className="project-highlights">
                    {featured.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </article>
            )}

            <div className="project-grid-toolbar">
              <div>
                <h3 className="projects-subhead">All Projects</h3>
                <p className="projects-note">
                  These client projects are not available on my GitHub.
                </p>
              </div>
              <label className="project-filter-wrap">
                <span className="project-filter-label">Filter</span>
                <select
                  className="project-filter"
                  value={projectFilter}
                  onChange={(e) =>
                    setProjectFilter(
                      e.target.value as "all" | "gen-ai" | "chatbot",
                    )
                  }
                  aria-label="Filter projects by category"
                >
                  <option value="all">All</option>
                  <option value="gen-ai">Gen AI</option>
                  <option value="chatbot">Chat Bot</option>
                </select>
              </label>
            </div>

            <div className="project-grid">
              {filteredGridProjects.map((project) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className="glass project-card project-card-clickable project-card-link"
                >
                  <div className="project-card-media">
                    {project.cardScreenshots?.length ||
                    project.screenshots?.length ? (
                      <ProjectCardCarousel
                        images={
                          project.cardScreenshots ?? project.screenshots ?? []
                        }
                        initialIndex={project.screenshotsInitialIndex}
                        label={`${project.title} screenshots`}
                      />
                    ) : (
                      <img
                        src={assetUrl(project.image)}
                        width={800}
                        height={500}
                        alt={project.title}
                        loading="lazy"
                      />
                    )}
                  </div>
                  <div className="project-card-body">
                    <span className="project-period">{project.period}</span>
                    <h3>{project.title}</h3>
                    <p>{project.cardSubtitle ?? project.subtitle}</p>
                    <div className="project-tags">
                      {project.tags.slice(0, 4).map((t) => (
                        <span key={t} className="tag">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="skills" className="section section-alt">
          <div className="container">
            <span className="section-label">Skills</span>
            <h2 className="section-title">Toolbox</h2>
            <div className="skills-grid">
              {SKILL_GROUPS.map((group) => (
                <div key={group.title} className="glass skills-card">
                  <h3>
                    <SkillGroupIcon title={group.title} />
                    <span>{group.title}</span>
                  </h3>
                  <div className="skills-list">
                    {group.items.map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section contact-section">
          <div className="container contact-layout">
            <div className="contact-header">
              <span className="section-label">Contact</span>
              <h2 className="contact-title">
                Let&apos;s build{" "}
                <span className="contact-title-accent">something</span>
                <span className="contact-title-dot">.</span>
              </h2>
              <p className="contact-lead">{PROFILE.contactCopy.lead}</p>
            </div>

            <div className="contact-row">
              <div className="contact-slider-col">
                <ContactUspSlider slides={PROFILE.contactUspSlides} />
              </div>

              <div className="contact-cards">
              {CONTACT_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  className="glass contact-link-card"
                  {...("external" in link && link.external
                    ? { target: "_blank", rel: "noreferrer" }
                    : {})}
                >
                  <span className="contact-link-icon-wrap">
                    <ContactLinkIcon icon={link.icon} />
                  </span>
                  <span className="contact-link-text">
                    <span className="contact-link-label">{link.label}</span>
                    <span
                      className="contact-link-value"
                    >
                      {link.value}
                    </span>
                  </span>
                </a>
              ))}
              </div>
            </div>

            <p className="contact-location">{PROFILE.contactCopy.location}</p>
          </div>

          <p className="contact-footer">
            <code className="contact-footer-git" aria-label='git commit -m "lets connect and build"'>
              <span className="contact-footer-cmd">git commit -m &quot;</span>
              <span className="contact-footer-msg">lets connect and build</span>
              <span className="contact-footer-cmd">&quot;</span>
            </code>
          </p>
        </section>
      </main>
    </>
  );
}
