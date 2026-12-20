// Public content only. Keep names and programme availability in sync with the campus directory.
export const office = "cdc_office@rgipt.ac.in";
export const links = {
  campus: "https://www.rgipt.ac.in/en/page/bengaluru",
  map: "https://www.rgipt.ac.in/en/page/bengaluru-campus-map",
  programmes: "https://www.rgipt.ac.in/en/page/eib-programmes-offered",
  team: "https://www.rgipt.ac.in/en/page/cdc-people",
  policy: "https://www.rgipt.ac.in/pdf/EIB/Placement-Policy.pdf",
  brochure: "https://rgipt.ac.in/pdf/CDC/Placement_Brochure_2026-27.pdf",
  downloads: "https://www.rgipt.ac.in/en/page/student-downloads",
};

export const navigation = [
  { id: "home", title: "Home" },
  { id: "programmes", title: "Programmes" },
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

export const programmes = [
  {
    degree: "BBA",
    title: "Bachelor of Business Administration",
    text: "A three-year, full-time undergraduate programme in business administration.",
  },
  {
    degree: "MBA",
    title: "Master of Business Administration",
    text: "The Bengaluru campus offers a general MBA, an MBA in Business Analytics and an MBA in Energy Transition for working professionals.",
  },
  {
    degree: "M.Tech",
    title: "Master of Technology",
    text: "Students specialise in Electric Vehicle Technology or Renewable Energy.",
  },
  {
    degree: "PhD",
    title: "Doctoral research",
    text: "Research areas include Electrical and Electronics Engineering, Mechanical Engineering, and Material Science and Engineering.",
  },
];

export const hiringSteps = [
  {
    title: "Share an opening",
    text: "Send the role, location, compensation, eligible programmes and preferred dates to the CDC.",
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

export const staff = [
  {
    name: "Dr. Jaya Srivastava",
    role: "Chairperson",
    email: "chairman_cdc@rgipt.ac.in",
    photo: "jaya",
  },
  { name: "Dr. Arjun Deo", role: "Vice-Chairperson", email: "arjund@rgipt.ac.in", photo: "arjun" },
  {
    name: "Mr. Sunil Singh",
    role: "Training and Placement Officer",
    email: "sunil.singh@rgipt.ac.in",
    photo: "sunil",
  },
  {
    name: "Mr. Anat Shrivastava",
    role: "Training and Placement Officer",
    email: "anats@rgipt.ac.in",
    photo: "anat",
  },
  {
    name: "Mr. Vamsi Krishna Dasore",
    role: "CDC Assistant",
    email: "vk.dasore@rgipt.ac.in",
    photo: "vamsi",
  },
];

// A missing campus report is different from a season with zero placements.
// Publish a complete approved record, including its basis and off-campus notes.
type Report = {
  season: string;
  asOf: string;
  source: string;
  total: number;
  cohort: string;
  placed: number;
  recruiters: number;
  notes: string;
  employers: string[];
};

export const bengaluruReport: Report | null = null;
export const notices: { title: string; date: string; href: string }[] = [];
export const coordinators: { name: string; programme: string; email: string }[] = [];
