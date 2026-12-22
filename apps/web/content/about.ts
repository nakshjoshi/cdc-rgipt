// Sources and image credits are recorded in project-context/homepage-sources.md.
export const about = {
  definition:
    "The Career Development Cell (CDC) is RGIPT’s office for career guidance, internships and campus recruitment.",
  students:
    "Students can explore career paths with a counsellor, prepare for interviews and meet mentors from industry.",
  employers:
    "Employers work with the Bengaluru team to introduce roles, review applications and arrange interviews across RGIPT campuses.",
  why: "RGIPT is an Institute of National Importance established by the Ministry of Petroleum and Natural Gas. Students combine engineering and computing with practical work in laboratories and industry.",
};

// Proposed copy only. Keep the status visible until the Chairperson approves the wording.
export const chairMessage = {
  status: "Draft for review",
  paragraphs: [
    "To our students, I encourage you to bring a project you care about to your next conversation with an employer. Explain the problem, the choices you made and what you would try differently.",
    "To our recruiting partners, I invite you to share a challenge your team is working on. Our students welcome the chance to show how they think and what they can contribute.",
  ],
};

export const reasons = [
  {
    theme: "disciplines",
    title: "Energy and technology",
    detail:
      "Students tackle problems ranging from reservoir modelling and electric vehicle design to computer vision and data analysis.",
  },
  {
    theme: "industry",
    title: "Experience in industry",
    detail:
      "Extended internships give students time to work on industry projects. Specialist courses bring engineers and researchers into the classroom.",
  },
  {
    theme: "teams",
    title: "Competitive programming",
    detail:
      "Four Computer Science and Engineering (CSE) teams competed in the ICPC Asia regional contests, including Kanpur and Amritapuri.",
  },
] as const;

export const campuses = [
  {
    name: "Bengaluru",
    state: "Karnataka",
    photo: "/images/academic-block.webp",
    alt: "The columned entrance of the Energy Institute, Bengaluru, at sunset",
    description:
      "Students use MATLAB and ANSYS in the IT lab and study energy conversion and electric mobility in dedicated laboratories.",
    link: "https://www.rgipt.ac.in/en/page/laboratories-eib",
    resource: "Explore laboratories",
  },
  {
    name: "Jais",
    state: "Uttar Pradesh",
    photo: "/images/campuses/jais.webp",
    alt: "A walkway leading to the circular academic building at RGIPT Jais",
    description:
      "Research labs, a computer centre and the central library support project work. The campus also has hostels, sports facilities and a gym.",
    link: "https://rgipt.ac.in/en/page/infrastructure",
    resource: "Explore the campus",
  },
  {
    name: "Sivasagar",
    state: "Assam",
    photo: "/images/campuses/sivasagar.webp",
    alt: "Entrance gate of the RGIPT Sivasagar campus",
    description:
      "Students practise engineering skills in the workshop, petroleum laboratory and computer lab. The campus also has a library and conference hall.",
    link: "https://rgipt.ac.in/pdf/AEI/TP/TP-BROCHURE_2025-26.pdf#page=9",
    resource: "View facilities (PDF)",
  },
];
