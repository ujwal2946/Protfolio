export type ProjectCategory =
  | "All"
  | "AI & Agents"
  | "Computer Vision"
  | "Machine Learning"
  | "Full-Stack"
  | "Data Analytics"
  | "Games";

export interface ProjectItem {
  id: string;
  image?: { src: string; alt: string; caption?: string };
  featured?: boolean;
  status?: string;
  notes?: string;
  evidence: { label: string; url?: string }[];
  title: string;
  category: Exclude<ProjectCategory, "All">;
  purpose: string;
  description: string;
  technologies: string[];
  features: string[];
  contribution?: string;
  githubUrl?: string;
  liveUrl?: string;
}

export interface SkillCategory {
  id: string;
  label: string;
  items: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  score: string;
  details?: string;
}

export interface ExperienceItem {
  title: string;
  organization: string;
  kind: "Virtual Job Simulation" | "Internship" | "Employment" | "Training" | "Coursework";
  period: string;
  highlights: string[];
}

export const PORTFOLIO_CONFIG = {
  fullName: "CHIRUVELLA UJWAL SREE",
  displayName: "Ujwal Sree",
  initials: "US",
  headline:
    "Computer Science Undergraduate | AI/ML & Data Science | Software Development",
  location: "Andhra Pradesh, India",
  email: "chiruvellaujwalsree@gmail.com",
  githubUrl: "https://github.com/ujwal2946",
  linkedinUrl: "https://www.linkedin.com/in/ujwal-sree-b046712a5/",
  resume: {
    downloadPath: "/api/resume",
    viewPath: "/api/resume?mode=view",
    staticFilePath: "/Ujwal_Sree_Resume.pdf",
    downloadFilename: "Ujwal_Sree_Resume.pdf",
  },
  heroVideo: {
    src: "/media/hero-intro.mp4",
    poster: "/media/hero-poster.jpg",
    durationSeconds: 10,
    captionSummary:
      "Short video introduction by Chiruvella Ujwal Sree presenting his portfolio.",
  },
  summary:
    "Computer Science undergraduate specializing in Data Science, with hands-on experience in developing AI/ML applications, software solutions, and data-driven projects. Skilled in Python, SQL, machine learning, data analysis, and full-stack development using Flask, FastAPI, and React.",
  aboutParagraphs: [
    "I study Computer Science Engineering at Manipal Institute of Technology, Bengaluru, with a specialization in Data Science.",
    "My projects connect models to working applications. I’ve used YOLOv8 to find product defects, trained regression models to estimate laptop prices, and built a coding assistant with FastAPI and React.",
  ],
  technicalInterests: [
    "Applied Machine Learning & Predictive Modeling",
    "Generative AI, RAG & Multi-Agent Systems",
    "Computer Vision & Automated Inspection",
    "Full-Stack AI Application Development (FastAPI, Flask, React)",
  ],
} as const;

export const SKILL_CATEGORIES: SkillCategory[] = [
  { id: "programming", label: "Programming", items: ["Python", "SQL", "Java", "JavaScript", "HTML/CSS", "TypeScript"] },
  { id: "ai", label: "AI & machine learning", items: ["Scikit-learn", "PyTorch", "TensorFlow", "YOLOv8", "OpenCV", "LangChain", "LangGraph", "RAG"] },
  { id: "data", label: "Data & visualization", items: ["Pandas", "NumPy", "Matplotlib", "Seaborn", "Power BI", "Tableau", "Excel"] },
  { id: "web", label: "Web development", items: ["FastAPI", "Flask", "React", "Streamlit", "REST APIs"] },
  { id: "databases", label: "Databases", items: ["MySQL", "Oracle SQL", "PL/SQL", "SQLite", "Vector databases"] },
  { id: "tools", label: "Development tools", items: ["Git", "GitHub", "Docker", "Joblib", "Jupyter Notebook", "Google Colab", "VS Code"] },
];

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  "All",
  "AI & Agents",
  "Computer Vision",
  "Machine Learning",
  "Full-Stack",
  "Data Analytics",
  "Games",
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "forge-agent",
    featured: true,
    evidence: [{"label":"Supplied resume"},{"label":"README","url":"https://github.com/ujwal2946/Forgeagent-multi-model-coding-agent/blob/main/README.md"},{"label":"backend/app.py","url":"https://github.com/ujwal2946/Forgeagent-multi-model-coding-agent/blob/main/backend/app.py"}],
    image: { src: "/media/projects/forge-agent.webp", alt: "Three processor modules stacked beneath a pair of coding brackets." },
    githubUrl: "https://github.com/ujwal2946/Forgeagent-multi-model-coding-agent",
    title: "Forge Agent",
    category: "AI & Agents",
    purpose:
      "AI-powered coding assistant built with a modular full-stack architecture and containerized deployment.",
    description:
      "A multi-model coding assistant with a React workspace, a Python API, and SQLite storage. Docker packages the application for development and deployment.",
    technologies: ["Python", "FastAPI", "React", "TypeScript", "SQLite", "Docker", "Ollama"],
    features: [
      "Developed a multi-model AI coding agent designed to assist with coding tasks through AI-powered interactions.",
      "Built the backend using FastAPI and the frontend using React and TypeScript, with SQLite for data storage.",
      "Integrated a modular application architecture and Docker-based environment for development and deployment.",
    ],
  },
  {
    id: "industrial-defect-detection",
    featured: true,
    evidence: [{"label":"Supplied resume"},{"label":"README","url":"https://github.com/ujwal2946/REAL-TIME-INDUSTRIAL-DEFECT-DETECTION-APPLICATION/blob/main/README.md"},{"label":"app/main.py","url":"https://github.com/ujwal2946/REAL-TIME-INDUSTRIAL-DEFECT-DETECTION-APPLICATION/blob/main/app/main.py"}],
    image: { src: "/media/projects/industrial-defect-detection.webp", alt: "An inspection camera aimed at a chipped gear tooth." },
    githubUrl: "https://github.com/ujwal2946/REAL-TIME-INDUSTRIAL-DEFECT-DETECTION-APPLICATION",
    title: "Real-Time Industrial Defect Detection",
    category: "Computer Vision",
    purpose:
      "Automated visual quality inspection using real-time object detection on industrial product imagery.",
    description:
      "Real-time industrial defect detection application built with computer vision and deep learning to identify defects in product images.",
    technologies: ["Python", "YOLOv8", "OpenCV", "FastAPI", "ONNX Runtime"],
    features: [
      "Developed a real-time industrial defect detection application using computer vision and deep learning.",
      "Implemented YOLOv8 and OpenCV to identify and detect defects in industrial product images.",
      "Applied object detection techniques to support automated quality inspection.",
    ],
  },
  {
    id: "laptop-price-prediction",
    evidence: [{"label":"Supplied resume"},{"label":"README","url":"https://github.com/ujwal2946/Laptop-price-prediction-web/blob/main/README.md"},{"label":"app.py","url":"https://github.com/ujwal2946/Laptop-price-prediction-web/blob/main/app.py"}],
    image: { src: "/media/projects/laptop-price-prediction.webp", alt: "An open silver laptop beside a teal price tag." },
    githubUrl: "https://github.com/ujwal2946/Laptop-price-prediction-web",
    title: "Laptop Price Prediction",
    category: "Machine Learning",
    purpose:
      "Interactive machine learning web application for predicting laptop prices from hardware specifications.",
    description:
      "A Streamlit estimator for processor speed, RAM, and storage, with saved-model loading, configuration comparison, and prediction history.",
    technologies: ["Python", "Pandas", "NumPy", "Scikit-learn", "Streamlit", "Plotly"],
    features: [
      "Developed a machine learning application to predict laptop prices based on product specifications.",
      "Performed data preprocessing, feature engineering, and model optimization using GridSearchCV.",
      "Saved prediction history and favorite configurations, with a fallback estimator if the trained model cannot load.",
    ],
  },
  {
    id: "unified-scholar",
    status: "Local development",
    notes: "The repository is titled Ultimate Scholar. Its README documents additional grade-table setup and contains unresolved documentation merge markers.",
    evidence: [{"label":"Supplied resume"},{"label":"README","url":"https://github.com/ujwal2946/Ultimate_Scholar/blob/main/README.md"},{"label":"utils/db.py","url":"https://github.com/ujwal2946/Ultimate_Scholar/blob/main/utils/db.py"}],
    image: { src: "/media/projects/unified-scholar.webp", alt: "A box of student record cards beside a graduation cap." },
    githubUrl: "https://github.com/ujwal2946/Ultimate_Scholar",
    title: "Unified Scholar — Student Management System",
    category: "Full-Stack",
    purpose:
      "Role-based academic and administrative management platform powered by Flask and MySQL.",
    description:
      "Web-based student management system supporting distinct Admin, Attendant, and Student workflows with relational database persistence.",
    technologies: ["Python", "Flask", "MySQL", "PyMySQL", "Jinja"],
    features: [
      "Developed a web-based student management system to manage academic and administrative activities.",
      "Implemented role-based access for Admin, Attendant, and Student users.",
      "The current repository uses PyMySQL for database operations, with Flask routes for attendance and student records.",
    ],
  },
  {
    id: "social-media-addiction-predictor",
    notes: "An educational dataset-based estimate. The current notebook trains regression models. Resume and repository metrics differ, so this collection omits a performance score.",
    evidence: [{"label":"Supplied resume"},{"label":"README","url":"https://github.com/ujwal2946/Student-social-media-addiction-predictor/blob/main/README.md"},{"label":"Social_Media_Addiction_Analysis.ipynb","url":"https://github.com/ujwal2946/Student-social-media-addiction-predictor/blob/main/Social_Media_Addiction_Analysis.ipynb"}],
    image: { src: "/media/projects/social-media-addiction-predictor.webp", alt: "A smartphone and hourglass resting on a student’s notebook." },
    githubUrl: "https://github.com/ujwal2946/Student-social-media-addiction-predictor",
    title: "Student Social Media Addiction Predictor",
    category: "Machine Learning",
    purpose:
      "Predictive analytics application evaluating student social media usage patterns and addiction risk.",
    description:
      "An educational Streamlit application that estimates a numeric social-media addiction score using Random Forest regression and displays prediction history.",
    technologies: [
      "Python",
      "Pandas",
      "Scikit-learn",
      "Random Forest",
      "Streamlit",
    ],
    features: [
      "Developed a machine learning application to analyze student social media usage patterns and predict addiction levels.",
      "Performed data preprocessing and model development using Random Forest algorithms.",
      "Encoded categorical inputs consistently with the training notebook and saved predictions to a local CSV history.",
    ],
  },
  {
    "id": "olist-analytics",
    "image": {"src":"/media/projects/olist-analytics.webp","alt":"A parcel and miniature shopping cart beside ascending sage chart columns."},
    "title": "Olist E-Commerce Analytics",
    "category": "Data Analytics",
    "purpose": "Explore sales, customers, and delivery outcomes in the Brazilian Olist dataset.",
    "description": "A Streamlit business-intelligence dashboard backed by reusable data preparation, analytics modules, and analysis notebooks.",
    "technologies": [
      "Python",
      "Pandas",
      "NumPy",
      "Streamlit",
      "Plotly",
      "Jupyter"
    ],
    "features": [
      "Filter orders by purchase dates, geography, product category, and payment method.",
      "Explore sales, customers, products, sellers, payments, and delivery metrics.",
      "Compute RFM customer segments and download filtered data as CSV."
    ],
    "githubUrl": "https://github.com/ujwal2946/olist-data-analytics-project",
    "evidence": [
      {
        "label": "README",
        "url": "https://github.com/ujwal2946/olist-data-analytics-project/blob/main/README.md"
      },
      {
        "label": "app.py",
        "url": "https://github.com/ujwal2946/olist-data-analytics-project/blob/main/app.py"
      },
      {
        "label": "src/analytics.py",
        "url": "https://github.com/ujwal2946/olist-data-analytics-project/blob/main/src/analytics.py"
      },
      {
        "label": "src/data_loader.py",
        "url": "https://github.com/ujwal2946/olist-data-analytics-project/blob/main/src/data_loader.py"
      }
    ]
  },
  {
    "id": "covid-analytics",
    "image": {"src":"/media/projects/covid-analytics.webp","alt":"An ivory globe, a stylized virus particle, and a silver magnifying glass."},
    "title": "COVID-19 Data Analysis",
    "category": "Data Analytics",
    "purpose": "Explore country and WHO-region patterns in a supplied pandemic dataset.",
    "description": "An interactive dashboard for confirmed cases, deaths, recoveries, and active cases using a bundled CSV dataset.",
    "technologies": [
      "Python",
      "Streamlit",
      "Pandas",
      "Matplotlib",
      "Seaborn"
    ],
    "features": [
      "Filter by country, WHO region, and confirmed-case range.",
      "Compare country totals and regional distributions.",
      "Plot recovery versus death rates and active-case distributions."
    ],
    "notes": "Uses the bundled historical dataset.",
    "githubUrl": "https://github.com/ujwal2946/covid-19_data_analysis",
    "evidence": [
      {
        "label": "README",
        "url": "https://github.com/ujwal2946/covid-19_data_analysis/blob/main/README.md"
      },
      {
        "label": "covid19.py",
        "url": "https://github.com/ujwal2946/covid-19_data_analysis/blob/main/covid19.py"
      },
      {
        "label": "requirements.txt",
        "url": "https://github.com/ujwal2946/covid-19_data_analysis/blob/main/requirements.txt"
      }
    ]
  },
  {
    "id": "tesla-stock-analysis",
    "image": {"src":"/media/projects/tesla-stock-analysis.webp","alt":"A silver electric car beside a physical stock candlestick chart."},
    "title": "Tesla Stock Financial Analysis",
    "category": "Data Analytics",
    "purpose": "Examine historical Tesla prices, volume, and return variability.",
    "description": "A Streamlit dashboard combining the supplied TSLA training and testing CSV files into time-series views.",
    "technologies": [
      "Python",
      "Streamlit",
      "Pandas",
      "Matplotlib"
    ],
    "features": [
      "Filter price data by date range.",
      "Display price trends, trading volume, and a 20-day moving average.",
      "Calculate daily returns and rolling volatility."
    ],
    "notes": "Uses historical CSV data with descriptive analysis.",
    "githubUrl": "https://github.com/ujwal2946/financial_dataanalysis",
    "evidence": [
      {
        "label": "README",
        "url": "https://github.com/ujwal2946/financial_dataanalysis/blob/main/README.md"
      },
      {
        "label": "finance.py",
        "url": "https://github.com/ujwal2946/financial_dataanalysis/blob/main/finance.py"
      },
      {
        "label": "requirements.txt",
        "url": "https://github.com/ujwal2946/financial_dataanalysis/blob/main/requirements.txt"
      }
    ]
  },
  {
    "id": "smart-pg-finder",
    "image": {"src":"/media/projects/smart-pg-finder.webp","alt":"An apartment building beside a location pin and a silver key."},
    "title": "Smart PG Finder",
    "category": "Full-Stack",
    "purpose": "Help residents discover paying-guest accommodation and owners manage listings.",
    "description": "A Django application with property search, wishlists, owner workflows, booking requests, and reviews.",
    "technologies": [
      "Python",
      "Django",
      "MySQL",
      "PyMySQL",
      "Pillow",
      "JavaScript"
    ],
    "features": [
      "Search listings by location, amenities, and price.",
      "Create and edit listings, upload property images, and update availability.",
      "Save wishlists, submit requests, manage approvals, and post reviews."
    ],
    "githubUrl": "https://github.com/ujwal2946/Smart_pg_Finder",
    "evidence": [
      {
        "label": "README",
        "url": "https://github.com/ujwal2946/Smart_pg_Finder/blob/main/README.md"
      },
      {
        "label": "smart_pg_finder/pgs/views.py",
        "url": "https://github.com/ujwal2946/Smart_pg_Finder/blob/main/smart_pg_finder/pgs/views.py"
      },
      {
        "label": "smart_pg_finder/pgs/models.py",
        "url": "https://github.com/ujwal2946/Smart_pg_Finder/blob/main/smart_pg_finder/pgs/models.py"
      },
      {
        "label": "smart_pg_finder/requests_app/views.py",
        "url": "https://github.com/ujwal2946/Smart_pg_Finder/blob/main/smart_pg_finder/requests_app/views.py"
      },
      {
        "label": "smart_pg_finder/reviews/views.py",
        "url": "https://github.com/ujwal2946/Smart_pg_Finder/blob/main/smart_pg_finder/reviews/views.py"
      }
    ]
  },
  {
    "id": "resume-to-portfolio",
    "image": {"src":"/media/projects/resume-to-portfolio.webp","alt":"A resume document transforming into portfolio cards on a desktop screen."},
    "title": "Resume to Portfolio",
    "category": "AI & Agents",
    "purpose": "Convert resume documents into editable portfolio content.",
    "description": "A React and Express application that parses PDF or DOCX resumes with Gemini, then presents structured content for editing and preview.",
    "technologies": [
      "React",
      "TypeScript",
      "Vite",
      "Express",
      "Tailwind CSS",
      "Gemini",
      "Mammoth"
    ],
    "features": [
      "Accept PDF and DOCX inputs through a resume upload workflow.",
      "Generate structured portfolio fields using Gemini responses.",
      "Edit portfolio content and preview changes in the React interface."
    ],
    "notes": "AI features in this separate project require a Gemini API key.",
    "githubUrl": "https://github.com/ujwal2946/Resume-to-Protfolio",
    "evidence": [
      {
        "label": "README",
        "url": "https://github.com/ujwal2946/Resume-to-Protfolio/blob/main/README.md"
      },
      {
        "label": "server.ts",
        "url": "https://github.com/ujwal2946/Resume-to-Protfolio/blob/main/server.ts"
      },
      {
        "label": "src/App.tsx",
        "url": "https://github.com/ujwal2946/Resume-to-Protfolio/blob/main/src/App.tsx"
      },
      {
        "label": "package.json",
        "url": "https://github.com/ujwal2946/Resume-to-Protfolio/blob/main/package.json"
      }
    ]
  },
  {
    "id": "pokemon-analysis",
    "image": {"src":"/media/projects/pokemon-analysis.webp","alt":"A sage and ivory Poke Ball beside chart columns and a magnifying glass."},
    "title": "Pokémon Data Analysis",
    "category": "Data Analytics",
    "purpose": "Explore Pokémon types and base-stat relationships.",
    "description": "A learning notebook with data cleaning, derived battle statistics, rankings, and Matplotlib charts.",
    "technologies": [
      "Python",
      "Pandas",
      "NumPy",
      "Matplotlib",
      "Jupyter"
    ],
    "status": "Learning notebook",
    "features": [
      "Fill missing secondary types and create combined attack and defense statistics.",
      "Rank Pokémon by total stats and attack values.",
      "Visualize type counts, attack distributions, legendary status, and attack versus defense."
    ],
    "githubUrl": "https://github.com/ujwal2946/Pokemon_analysis",
    "evidence": [
      {
        "label": "README",
        "url": "https://github.com/ujwal2946/Pokemon_analysis/blob/main/README.md"
      },
      {
        "label": "pokemon.ipynb",
        "url": "https://github.com/ujwal2946/Pokemon_analysis/blob/main/pokemon.ipynb"
      }
    ]
  },
  {
    "id": "student-mark-prediction",
    "image": {"src":"/media/projects/student-mark-prediction.webp","alt":"An open study notebook, graduation cap, pencil, and chart blocks."},
    "title": "Student Mark Prediction",
    "category": "Machine Learning",
    "purpose": "Explore exam-score estimates from study and lifestyle inputs.",
    "description": "A Streamlit prediction interface with saved-model loading, profile comparisons, study tips, and locally stored history.",
    "technologies": [
      "Python",
      "Streamlit",
      "Scikit-learn",
      "Pandas",
      "NumPy",
      "Plotly",
      "Joblib"
    ],
    "features": [
      "Use study hours, attendance, sleep, wellbeing rating, and part-time work as inputs.",
      "Display estimated scores and input-based study guidance.",
      "Save history and favorite profiles, and compare previous predictions."
    ],
    "notes": "Uses a heuristic fallback when its model cannot load. Estimates are educational.",
    "githubUrl": "https://github.com/ujwal2946/student-mark-prediction",
    "evidence": [
      {
        "label": "README",
        "url": "https://github.com/ujwal2946/student-mark-prediction/blob/main/README.md"
      },
      {
        "label": "app.py",
        "url": "https://github.com/ujwal2946/student-mark-prediction/blob/main/app.py"
      },
      {
        "label": "requirements.txt",
        "url": "https://github.com/ujwal2946/student-mark-prediction/blob/main/requirements.txt"
      }
    ]
  },
  {
    "id": "number-guessing-game",
    "image": {"src":"/media/projects/number-guessing-game.webp","alt":"Number tiles, a question mark, and a silver die."},
    "title": "Number Guessing Game",
    "category": "Games",
    "purpose": "Practice interactive game logic and session-based state in Flask.",
    "description": "A small browser-game prototype with player guessing and a computer mode that narrows a numeric range from feedback.",
    "technologies": [
      "Python",
      "Flask",
      "Jinja",
      "HTML",
      "CSS"
    ],
    "status": "Prototype",
    "features": [
      "Choose player or computer guessing mode.",
      "Track remaining attempts and a session high score.",
      "Provide higher/lower feedback and reset a game."
    ],
    "notes": "The repository keeps templates and CSS at its root while app.py uses Flask default directories. Template/static layout needs setup before running.",
    "githubUrl": "https://github.com/ujwal2946/numberguessingame",
    "evidence": [
      {
        "label": "README",
        "url": "https://github.com/ujwal2946/numberguessingame/blob/main/README.md"
      },
      {
        "label": "app.py",
        "url": "https://github.com/ujwal2946/numberguessingame/blob/main/app.py"
      },
      {
        "label": "index.html",
        "url": "https://github.com/ujwal2946/numberguessingame/blob/main/index.html"
      },
      {
        "label": "layout.html",
        "url": "https://github.com/ujwal2946/numberguessingame/blob/main/layout.html"
      }
    ]
  },
  {
    "id": "personal-portfolio",
    "image": {"src":"/media/projects/personal-portfolio.webp","alt":"A miniature portfolio screen beside an envelope and a play symbol."},
    "title": "Personal Portfolio",
    "category": "Full-Stack",
    "purpose": "Present projects, resume, and contact information in one accessible website.",
    "description": "This Next.js portfolio combines an original video introduction, a searchable project collection, and server-side SMTP contact notifications.",
    "technologies": [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Nodemailer"
    ],
    "features": [
      "Play the supplied video once with audio controls and reduced-motion support.",
      "Browse project details and download the actual resume PDF.",
      "Validate contact submissions and send notifications through server-side SMTP."
    ],
    "evidence": [
      {
        "label": "Workspace — src/app/page.tsx"
      },
      {
        "label": "Workspace — src/components/ProjectsSection.tsx"
      },
      {
        "label": "Workspace — src/lib/email.ts"
      }
    ]
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    title: "Data Science Job Simulation",
    organization: "British Airways (Forage)",
    kind: "Virtual Job Simulation",
    period: "Jul 2026",
    highlights: [
      "Completed a simulation focusing on how data science is a critical component of British Airways' success.",
      "Scraped and analysed customer review data to uncover findings.",
      "Built a predictive model to understand factors influencing customer buying behaviour.",
    ],
  },
  {
    title: "Introduction to Data Science Job Simulation",
    organization: "Commonwealth Bank (Forage)",
    kind: "Virtual Job Simulation",
    period: "Jun 2026",
    highlights: [
      "Completed a virtual data science simulation focused on data engineering and analytical workflows.",
      "Built data pipelines to aggregate, transform, and process datasets for business reporting.",
      "Applied data anonymization techniques and proposed relational database designs to support efficient, privacy-compliant information management.",
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: "B. Tech – Computer Science Engineering (Data Science)",
    institution: "Manipal Institute of Technology, Bengaluru",
    period: "2023 – 2027",
    score: "CGPA: 7.37/10 (up to 6th Semester)",
  },
  {
    degree: "Class XII (MPC) – Andhra Pradesh State Board",
    institution: "Narayana Boys Junior College",
    period: "2021 – 2023",
    score: "Percentage: 95.1%",
  },
  {
    degree: "Class X – Andhra Pradesh State Board",
    institution: "Narayana High School",
    period: "2020 – 2021",
    score: "Percentage: 99.83%",
  },
];
