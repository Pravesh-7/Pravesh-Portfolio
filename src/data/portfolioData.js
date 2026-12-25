export const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
];

export const PERSONAL_INFO = {
  name: 'Pravesh Yadav',
  initials: 'PY',
  heroHeading: "Hi, I'm Pravesh Yadav.",
  roleTitle: 'Software Developer',
  roleSubtitle: 'Aspiring Software Developer | Full-Stack Developer | C++ Programmer',
  focusBadge: 'Software Developer • Full-Stack & Backend Engineering',
  heroIntroduction:
    'I focus on software engineering, backend architecture, and building reliable full-stack applications—turning complex problems into clean, maintainable systems.',
  footerTagline: 'Building Today. Improving Tomorrow.',
  footerDescription:
    'Interested in software engineering, backend development, problem-solving, and building meaningful applications.',
  location: 'JECRC University, Jaipur',
  resumeUrl: '/resume.pdf',
  resumeFileName: 'Pravesh_Yadav_Resume.pdf',
  // Replace with your actual contact email before deploying
  emailPlaceholder: 'pravesh.yadav.placeholder@example.com',
  emailIsPlaceholder: true,
  // Replace with a real photo path (e.g. '/images/profile.jpg') when available
  profileImage: '/images/profile-placeholder.svg',
  profileImageIsPlaceholder: true,
  socials: {
    github: 'https://github.com/Pravesh-7',
    linkedin: 'https://www.linkedin.com/in/praveshyadav7',
  },
};

export const ABOUT_DATA = {
  heading: 'About Me',
  eyebrow: 'Profile & Engineering Focus',
  leadStatement:
    'Computer Science Engineering student building structured backend services and practical full-stack software.',
  paragraphs: [
    'I am a Computer Science Engineering student at JECRC University with a strong interest in software development, backend architecture, and problem-solving.',
    'I enjoy working on practical projects, exploring new technologies, and writing clean, dependable code across both client interfaces and server-side APIs.',
    'My current focus is strengthening my foundation in Data Structures and Algorithms in C++ while developing scalable full-stack web applications.',
  ],
  highlights: [
    {
      id: 'degree',
      label: 'Degree',
      value: 'B.Tech – Computer Science Engineering',
      icon: 'GraduationCap',
    },
    {
      id: 'university',
      label: 'University',
      value: 'JECRC University',
      icon: 'Building2',
    },
    {
      id: 'cgpa',
      label: 'CGPA',
      value: '8.69',
      icon: 'Award',
    },
    {
      id: 'language',
      label: 'Primary Language',
      value: 'C++',
      icon: 'Code2',
    },
    {
      id: 'interest',
      label: 'Development Focus',
      value: 'Full-Stack & Backend',
      icon: 'Layers',
    },
  ],
};

export const SKILL_CATEGORIES = [
  {
    id: 'programming',
    title: 'Programming',
    description: 'Core languages for problem-solving, algorithms, and application logic.',
    skills: ['C++', 'JavaScript'],
  },
  {
    id: 'frontend',
    title: 'Frontend',
    description: 'Accessible, responsive interfaces and component architecture.',
    skills: ['HTML', 'CSS', 'React'],
  },
  {
    id: 'backend',
    title: 'Backend',
    description: 'RESTful API design, server logic, and authentication workflows.',
    skills: ['Node.js', 'Express.js'],
  },
  {
    id: 'database',
    title: 'Database',
    description: 'Relational and document data modeling and persistence.',
    skills: ['MongoDB', 'PostgreSQL / Supabase'],
  },
  {
    id: 'tools',
    title: 'Tools',
    description: 'Version control, API inspection, and development environment.',
    skills: ['Git', 'GitHub', 'Postman', 'VS Code'],
  },
];

export const PROJECTS_DATA = [
  {
    id: 'ai-interview-platform',
    title: 'AI-Powered Interview Preparation Platform',
    category: 'Full-Stack & AI',
    description:
      'A full-stack application designed to help candidates prepare for technical interviews through role-based AI-generated questions and answer evaluation.',
    technologies: [
      'React.js',
      'Node.js',
      'Express.js',
      'MongoDB',
      'JWT',
      'REST APIs',
      'AI API',
    ],
    image: '/images/project-interview.svg',
    imageAlt: 'Dark UI preview for AI-Powered Interview Preparation Platform',
    // Replace empty string with actual repository and deployment URLs when ready
    githubUrl: '',
    liveDemoUrl: '',
  },
  {
    id: 'network-access-logger',
    title: 'Network Access Logger & Policy Simulator',
    category: 'Security & Systems Dashboard',
    description:
      'A web-based application that manages network access policies, monitors access requests and maintains access logs through an interactive dashboard.',
    technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT'],
    image: '/images/project-network.svg',
    imageAlt: 'Dark UI preview for Network Access Logger and Policy Simulator',
    // Replace empty string with actual repository and deployment URLs when ready
    githubUrl: '',
    liveDemoUrl: '',
  },
  {
    id: 'simon-game',
    title: 'Simon Game',
    category: 'Interactive Web App',
    description:
      'An interactive memory-based game where users repeat increasingly complex sequences of colors and sounds.',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    image: '/images/project-simon.svg',
    imageAlt: 'Dark UI preview for Simon Game web application',
    // Replace empty string with actual repository and deployment URLs when ready
    githubUrl: '',
    liveDemoUrl: '',
  },
];

export const EDUCATION_DATA = [
  {
    id: 'jecrc-btech',
    institution: 'JECRC University',
    degree: 'Bachelor of Technology (B.Tech)',
    branch: 'Computer Science Engineering',
    cgpa: '8.69',
    status: 'Undergraduate Studies',
    highlights: [
      'Coursework spanning Data Structures & Algorithms, DBMS, Operating Systems, and Computer Networks.',
      'Applying software engineering fundamentals through full-stack web projects and competitive hackathons.',
    ],
  },
];

export const ACHIEVEMENTS_DATA = [
  {
    id: 'sih-2025',
    title: 'Smart India Hackathon 2025',
    result: 'Secured 10th position among 350+ teams.',
    metric: '10th Rank',
    metricLabel: 'Among 350+ Teams',
    context: 'National Innovation & Software Engineering Competition',
  },
];

export const CONTACT_DATA = {
  heading: "Let's Connect",
  eyebrow: 'Get In Touch',
  invitation:
    'I am open to discussing software engineering projects, backend and full-stack roles, technical collaborations, and problem-solving ideas.',
  futureIntegrationNote:
    'Frontend Demo Mode: Submissions are validated and simulated locally. Backend persistence with Node.js, Express.js, and Supabase PostgreSQL is planned for the next integration step.',
};
