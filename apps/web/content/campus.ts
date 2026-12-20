// RGIPT-wide CDC services are based in Bengaluru. Label campus-specific data at the point of use.
export const office = "cdc_office@rgipt.ac.in";
export const chairMailbox = "chairman_cdc@rgipt.ac.in";
export const viceChairMailbox = "vicechairperson_cdc@rgipt.ac.in";
export const links = {
  institute: "https://www.rgipt.ac.in/",
  map: "https://www.rgipt.ac.in/en/page/bengaluru-campus-map",
  team: "https://www.rgipt.ac.in/en/page/cdc-people",
  policy: "https://www.rgipt.ac.in/pdf/EIB/Placement-Policy.pdf",
  brochure: "https://rgipt.ac.in/pdf/CDC/Placement_Brochure_2026-27.pdf",
  downloads: "https://www.rgipt.ac.in/en/page/student-downloads",
};

export const navigation = [
  { id: "home", title: "Home" },
  { id: "recruiters", title: "Recruiters" },
  { id: "placements", title: "Placements" },
  { id: "students", title: "Students" },
  { id: "team", title: "Team" },
];

export const photos = [
  {
    src: "/images/academic-block.webp",
    caption: "Academic block",
    alt: "Sunlight on the columns of the Energy Institute, Bengaluru",
  },
  {
    src: "/images/bengaluru.jpg",
    caption: "Energy Institute",
    alt: "Palm leaves above the Energy Institute Bengaluru entrance",
  },
  {
    src: "/images/entrance.webp",
    caption: "Campus entrance",
    alt: "Front view of the academic building at RGIPT Bengaluru",
  },
];

export const hiringSteps = [
  {
    title: "Share an opening",
    text: "Send the CDC the role, location, pay, eligibility criteria and preferred dates.",
  },
  {
    title: "Meet the students",
    text: "Arrange a pre-placement talk with the team and explain the role and selection process.",
  },
  {
    title: "Select candidates",
    text: "Review applications, share your shortlist and schedule interviews with the CDC.",
  },
  {
    title: "Confirm offers",
    text: "Send written offers with the role, location, pay and joining details to the placement office.",
  },
];

export type Contact = {
  name: string;
  role: string;
  title?: string;
  email: string;
  alternateEmail?: string;
  phones?: { label: "Faculty office" | "Mobile"; number: string }[];
  photo: string;
};

const karanMalik = {
  name: "Dr. Karan Malik",
  email: "kmallik@rgipt.ac.in",
  photo: "karan",
};

export const staff: Contact[] = [
  {
    name: "Dr. Jaya Srivastava",
    role: "Chairman, CDC",
    email: "jsrivastava@rgipt.ac.in",
    alternateEmail: chairMailbox,
    phones: [
      { label: "Mobile", number: "+91 98114 25547" },
      { label: "Faculty office", number: "+91 535 270 4525" },
    ],
    photo: "jaya",
  },
  {
    name: "Dr. Arjun Deo",
    role: "Vice-Chairperson",
    email: "arjund@rgipt.ac.in",
    alternateEmail: viceChairMailbox,
    phones: [{ label: "Mobile", number: "+91 89295 21609" }],
    photo: "arjun",
  },
  {
    ...karanMalik,
    role: "Vice-Chairperson",
    alternateEmail: viceChairMailbox,
    phones: [{ label: "Faculty office", number: "+91 535 270 4811" }],
  },
  {
    name: "Mr. Anat Shrivastava",
    role: "Training and Placement Officer",
    email: "anats@rgipt.ac.in",
    phones: [{ label: "Mobile", number: "+91 90398 12595" }],
    photo: "anat",
  },
  {
    name: "Mr. Vamsi Krishna Dasore",
    role: "CDC Assistant",
    email: "vk.dasore@rgipt.ac.in",
    phones: [{ label: "Mobile", number: "+91 86394 91429" }],
    photo: "vamsi",
  },
];

export const jaisInternshipCommittee: Contact[] = [
  {
    name: "Dr. Koushik Guha Biswas",
    role: "Chairperson",
    title: "Dean, Students’ Affairs",
    email: "kbiswas@rgipt.ac.in",
    photo: "koushik",
  },
  {
    name: "Dr. Ankur Pandey",
    role: "Convener",
    title: "Chairman, DIC Committee",
    email: "apandey@rgipt.ac.in",
    photo: "ankur",
  },
];

export const jaisDepartmentCoordinators: Contact[] = [
  { ...karanMalik, role: "Chemical Engineering" },
  {
    name: "Dr. Amit Saxena",
    role: "Petroleum Engineering",
    email: "asaxena@rgipt.ac.in",
    photo: "amit",
  },
  {
    name: "Dr. Saptarshi Ghosh",
    role: "Electrical and Electronics Engineering",
    email: "sghosh@rgipt.ac.in",
    photo: "saptarshi",
  },
  {
    name: "Dr. Vivek Singh Baghel",
    role: "Computer Science and Engineering",
    email: "vbaghel@rgipt.ac.in",
    photo: "vivek",
  },
  {
    name: "Dr. Dhrubasish Bhattacharyya",
    role: "Mathematics and Computing",
    email: "dhrubasish@rgipt.ac.in",
    photo: "dhrubasish",
  },
];

// The English edition starts partway through the bilingual PDF.
export const bengaluruReport = {
  season: "2024–25",
  source: "https://www.rgipt.ac.in/pdf/Annual-Reports/2024-25.pdf#page=421",
  printedPage: 138,
  size: "153 MB",
  eligible: 123,
  placed: 79,
};

export const notices: { title: string; date: string; href: string }[] = [];
