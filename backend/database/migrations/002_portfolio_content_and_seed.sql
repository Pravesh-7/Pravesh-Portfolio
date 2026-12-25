-- ============================================================================
-- Migration: 002_portfolio_content_and_seed.sql
-- Description: Adds portfolio_settings table for full CMS editing, enhances
--              projects with category & display_order, applies RLS, and seeds
--              initial portfolio data.
-- Target: Supabase PostgreSQL
-- ============================================================================

-- 1. Enhance projects table with category and display_order
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Software Project',
  ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_projects_order_created
  ON public.projects (display_order ASC, created_at ASC);

-- 2. Create portfolio_settings table for editable site sections
CREATE TABLE IF NOT EXISTS public.portfolio_settings (
  key TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

DROP TRIGGER IF EXISTS trg_portfolio_settings_set_updated_at ON public.portfolio_settings;
CREATE TRIGGER trg_portfolio_settings_set_updated_at
  BEFORE UPDATE ON public.portfolio_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 3. Enable RLS and policies for portfolio_settings
ALTER TABLE public.portfolio_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to portfolio settings" ON public.portfolio_settings;
CREATE POLICY "Allow public read access to portfolio settings"
  ON public.portfolio_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Allow admins to insert portfolio settings" ON public.portfolio_settings;
CREATE POLICY "Allow admins to insert portfolio settings"
  ON public.portfolio_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Allow admins to update portfolio settings" ON public.portfolio_settings;
CREATE POLICY "Allow admins to update portfolio settings"
  ON public.portfolio_settings
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Allow admins to delete portfolio settings" ON public.portfolio_settings;
CREATE POLICY "Allow admins to delete portfolio settings"
  ON public.portfolio_settings
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4. Seed initial portfolio content (idempotent; skips if already present)
INSERT INTO public.portfolio_settings (key, data)
VALUES (
  'site_content',
  '{
    "personalInfo": {
      "name": "Pravesh Yadav",
      "initials": "PY",
      "heroHeading": "Hi, I''m Pravesh Yadav.",
      "roleTitle": "Software Developer",
      "roleSubtitle": "Aspiring Software Developer | Full-Stack Developer | C++ Programmer",
      "focusBadge": "Software Developer • Full-Stack & Backend Engineering",
      "heroIntroduction": "I focus on software engineering, backend architecture, and building reliable full-stack applications—turning complex problems into clean, maintainable systems.",
      "footerTagline": "Building Today. Improving Tomorrow.",
      "footerDescription": "Interested in software engineering, backend development, problem-solving, and building meaningful applications.",
      "location": "JECRC University, Jaipur",
      "resumeUrl": "/resume.pdf",
      "resumeFileName": "Pravesh_Yadav_Resume.pdf",
      "emailPlaceholder": "pravesh.official77@gmail.com",
      "emailIsPlaceholder": false,
      "profileImage": "/images/profile-placeholder.svg",
      "profileImageIsPlaceholder": true,
      "socials": {
        "github": "https://github.com/Pravesh-7",
        "linkedin": "https://www.linkedin.com/in/praveshyadav7"
      }
    },
    "about": {
      "heading": "About Me",
      "eyebrow": "Profile & Engineering Focus",
      "leadStatement": "Computer Science Engineering student building structured backend services and practical full-stack software.",
      "paragraphs": [
        "I am a Computer Science Engineering student at JECRC University with a strong interest in software development, backend architecture, and problem-solving.",
        "I enjoy working on practical projects, exploring new technologies, and writing clean, dependable code across both client interfaces and server-side APIs.",
        "My current focus is strengthening my foundation in Data Structures and Algorithms in C++ while developing scalable full-stack web applications."
      ],
      "highlights": [
        { "id": "degree", "label": "Degree", "value": "B.Tech – Computer Science Engineering", "icon": "GraduationCap" },
        { "id": "university", "label": "University", "value": "JECRC University", "icon": "Building2" },
        { "id": "cgpa", "label": "CGPA", "value": "8.69", "icon": "Award" },
        { "id": "language", "label": "Primary Language", "value": "C++", "icon": "Code2" },
        { "id": "interest", "label": "Development Focus", "value": "Full-Stack & Backend", "icon": "Layers" }
      ]
    },
    "skills": [
      {
        "id": "programming",
        "title": "Programming",
        "description": "Core languages for problem-solving, algorithms, and application logic.",
        "skills": ["C++", "JavaScript"]
      },
      {
        "id": "frontend",
        "title": "Frontend",
        "description": "Accessible, responsive interfaces and component architecture.",
        "skills": ["HTML", "CSS", "React"]
      },
      {
        "id": "backend",
        "title": "Backend",
        "description": "RESTful API design, server logic, and authentication workflows.",
        "skills": ["Node.js", "Express.js"]
      },
      {
        "id": "database",
        "title": "Database",
        "description": "Relational and document data modeling and persistence.",
        "skills": ["MongoDB", "PostgreSQL / Supabase"]
      },
      {
        "id": "tools",
        "title": "Tools",
        "description": "Version control, API inspection, and development environment.",
        "skills": ["Git", "GitHub", "Postman", "VS Code"]
      }
    ],
    "education": [
      {
        "id": "jecrc-btech",
        "institution": "JECRC University",
        "degree": "Bachelor of Technology (B.Tech)",
        "branch": "Computer Science Engineering",
        "cgpa": "8.69",
        "status": "Undergraduate Studies",
        "highlights": [
          "Coursework spanning Data Structures & Algorithms, DBMS, Operating Systems, and Computer Networks.",
          "Applying software engineering fundamentals through full-stack web projects and competitive hackathons."
        ]
      }
    ],
    "achievements": [
      {
        "id": "sih-2025",
        "title": "Smart India Hackathon 2025",
        "result": "Secured 10th position among 350+ teams.",
        "metric": "10th Rank",
        "metricLabel": "Among 350+ Teams",
        "context": "National Innovation & Software Engineering Competition"
      }
    ],
    "contact": {
      "heading": "Let''s Connect",
      "eyebrow": "Get In Touch",
      "invitation": "I am open to discussing software engineering projects, backend and full-stack roles, technical collaborations, and problem-solving ideas.",
      "futureIntegrationNote": "Messages submitted here are stored securely via Express.js and Supabase PostgreSQL."
    }
  }'::jsonb
)
ON CONFLICT (key) DO NOTHING;

-- 5. Seed existing 3 portfolio projects if table is empty
INSERT INTO public.projects (title, category, description, tech_stack, github_url, live_url, image_url, is_published, display_order)
SELECT v.title, v.category, v.description, v.tech_stack, v.github_url, v.live_url, v.image_url, v.is_published, v.display_order
FROM (
  VALUES
    (
      'AI-Powered Interview Preparation Platform',
      'Full-Stack & AI',
      'A full-stack application designed to help candidates prepare for technical interviews through role-based AI-generated questions and answer evaluation.',
      ARRAY['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'REST APIs', 'AI API'],
      '',
      '',
      '/images/project-interview.svg',
      true,
      1
    ),
    (
      'Network Access Logger & Policy Simulator',
      'Security & Systems Dashboard',
      'A web-based application that manages network access policies, monitors access requests and maintains access logs through an interactive dashboard.',
      ARRAY['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT'],
      '',
      '',
      '/images/project-network.svg',
      true,
      2
    ),
    (
      'Simon Game',
      'Interactive Web App',
      'An interactive memory-based game where users repeat increasingly complex sequences of colors and sounds.',
      ARRAY['HTML', 'CSS', 'JavaScript'],
      '',
      '',
      '/images/project-simon.svg',
      true,
      3
    )
) AS v(title, category, description, tech_stack, github_url, live_url, image_url, is_published, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.projects LIMIT 1);
