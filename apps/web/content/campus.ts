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
  { id: "home", href: "/", title: "Home" },
  { id: "about", href: "/#about", title: "About" },
  { id: "recruiters", href: "/recruiters", title: "Recruiters" },
  { id: "placements", href: "/placements", title: "Placements" },
  { id: "students", href: "/students", title: "Students" },
  { id: "team", href: "/team", title: "Team" },
];

type CampusPhoto = { src: string; caption: string; alt: string; position: string };

export type CampusMedia =
  | { kind: "slideshow"; photos: [CampusPhoto, ...CampusPhoto[]]; intervalMs: number }
  | { kind: "video"; src: string; poster: CampusPhoto };

const academicBlock = {
  src: "/images/campuses/bengaluru-academic-green.webp",
  caption: "Bengaluru · Academic block",
  alt: "AI-enhanced view of the Bengaluru academic block with sunlit columns and a green lawn",
  position: "55% 58%",
};

// For a silent campus film, use { kind: "video", src: "/media/campus.mp4", poster: academicBlock }.
export const campusMedia: CampusMedia = {
  kind: "slideshow",
  intervalMs: 8000,
  photos: [
    {
      src: "/images/bengaluru.jpg",
      caption: "Bengaluru · Energy Institute",
      alt: "Palm leaves above the Energy Institute Bengaluru entrance",
      position: "54% 100%",
    },
    {
      src: "/images/campuses/jais-courtyard.webp",
      caption: "Jais · Campus courtyard",
      alt: "Students crossing the landscaped courtyard at RGIPT Jais",
      position: "52% 64%",
    },
    {
      src: "/images/campuses/jais-portico.webp",
      caption: "Jais · Portico",
      alt: "The curved façade and tall columns of the portico at RGIPT Jais",
      position: "49% 46%",
    },
    academicBlock,
  ],
};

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
  phones?: { label: "Faculty office" | "Mobile"; number: string }[];
  photo: string;
};

const karanMalik = {
  name: "Dr. Karan Malik",
  photo: "karan",
};

export const staff: Contact[] = [
  {
    name: "Dr. Jaya Srivastava",
    role: "Chairman, CDC",
    email: chairMailbox,
    phones: [
      { label: "Mobile", number: "+91 98114 25547" },
      { label: "Faculty office", number: "+91 535 270 4525" },
    ],
    photo: "jaya",
  },
  {
    name: "Dr. Arjun Deo",
    role: "Vice-Chairperson",
    email: viceChairMailbox,
    phones: [{ label: "Mobile", number: "+91 89295 21609" }],
    photo: "arjun",
  },
  {
    ...karanMalik,
    role: "Vice-Chairperson",
    email: viceChairMailbox,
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
  { ...karanMalik, role: "Chemical Engineering", email: "kmallik@rgipt.ac.in" },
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

export const notices: { title: string; date: string; href: string }[] = [];
