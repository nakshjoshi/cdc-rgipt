// Sources and image credits are recorded in project-context/homepage-sources.md.
export const about = {
  definition:
    "The Career Development Cell (CDC) is RGIPT’s office for career guidance, internships and campus recruitment.",
  students:
    "Students can explore career paths with a counsellor, prepare for interviews and meet mentors from industry.",
  employers:
    "Employers work with the Bengaluru team to introduce roles, review applications and arrange interviews across RGIPT campuses.",
  institute:
    "The Government of India established RGIPT as an Institution of National Importance to serve the energy sector. The institute works with public sector oil companies and conducts teaching and research across Jais, Bengaluru and Sivasagar.",
  programmes:
    "Students pursue B.Tech., integrated dual degrees, M.Tech. and MBA programmes. Their work spans petroleum and chemical engineering, green energy, electric mobility and artificial intelligence.",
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
    title: "Energy and process engineering",
    detail:
      "Petroleum and chemical engineering students learn to model reservoirs, design chemical processes and evaluate renewable energy systems.",
  },
  {
    theme: "computing",
    title: "Computing and AI",
    detail:
      "Computer Science and Engineering (CSE) students build on algorithms, databases and operating systems through electives in cloud computing, computer vision and deep learning.",
  },
  {
    theme: "industry",
    title: "Research and industry experience",
    detail:
      "Students work with faculty on research projects, learn from industry specialists and apply their skills during extended internships.",
  },
] as const;

export const campuses = [
  {
    name: "Bengaluru",
    state: "Karnataka",
    photo: "/images/campuses/bengaluru-it.webp",
    alt: "Students at workstations in the Bengaluru IT laboratory",
    description:
      "The IT lab provides MATLAB, ANSYS and COMSOL Multiphysics for modelling and simulation. Students can also work in renewable energy and electric vehicle labs.",
    link: "https://www.rgipt.ac.in/en/page/laboratories-eib",
    resource: "Explore laboratories",
  },
  {
    name: "Jais",
    state: "Uttar Pradesh",
    photo: "/images/campuses/jais.webp",
    alt: "A walkway leading to the circular academic building at RGIPT Jais",
    description:
      "Two programming labs run Linux and Windows for coursework and workshops. The high-performance computing cluster supports research in areas such as reservoir simulation and molecular dynamics.",
    link: "https://rgipt.ac.in/article/en/centre-for-computation-and-information-system",
    resource: "Explore computing facilities",
  },
  {
    name: "Sivasagar",
    state: "Assam",
    photo: "/images/campuses/sivasagar.webp",
    alt: "Entrance gate of the RGIPT Sivasagar campus",
    description:
      "Students use the computer lab alongside the engineering workshop and petroleum laboratory. The library and conference hall support independent study and seminars.",
    link: "https://rgipt.ac.in/pdf/AEI/TP/TP-BROCHURE_2025-26.pdf#page=9",
    resource: "View facilities (PDF)",
  },
];
