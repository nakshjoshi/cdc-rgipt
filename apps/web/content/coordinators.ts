// Use the department groups from the CDC roster and course titles for the branches.
export const departmentNames = {
  CSE: "Computer Science and Engineering",
  EEE: "Electrical and Electronics Engineering",
  MS: "Mathematical Sciences",
  CE: "Chemical Engineering",
  PE: "Petroleum Engineering",
};

export const branchNames = {
  CSD: "Computer Science and Design Engineering",
  CSE: "Computer Science and Engineering",
  IDD: "Integrated Dual Degree in Computer Science and Engineering",
  IT: "Information Technology",
  EV: "Electrical Engineering (Electric Vehicles)",
  EC: "Electronics and Communication Engineering",
  MnC: "Mathematics and Computing",
  CE: "Chemical Engineering",
  PE: "Petroleum Engineering",
};

type Coordinator = {
  name: string;
  department: keyof typeof departmentNames;
  branch: keyof typeof branchNames;
  email: `${string}@rgipt.ac.in`;
  phone: string;
  photo?: string;
};

export const coordinators: Coordinator[] = [
  {
    name: "Nakshatra Joshi",
    photo: "students/nakshatra-joshi",
    department: "CSE",
    branch: "CSD",
    email: "23cd3025@rgipt.ac.in",
    phone: "+91 70083 50087",
  },
  {
    name: "Divyansh Parashar",
    department: "CSE",
    branch: "CSD",
    email: "23cd3015@rgipt.ac.in",
    phone: "+91 79763 98973",
  },
  {
    name: "Rohan Singh",
    photo: "students/rohan-singh",
    department: "CSE",
    branch: "CSD",
    email: "23cd3034@rgipt.ac.in",
    phone: "+91 83684 79956",
  },
  {
    name: "Preetish Ramola",
    department: "CSE",
    branch: "CSE",
    email: "23cs3044@rgipt.ac.in",
    phone: "+91 95484 24465",
  },
  {
    name: "Ashish Yadav",
    department: "CSE",
    branch: "CSE",
    email: "23cs3016@rgipt.ac.in",
    phone: "+91 84009 33609",
  },
  {
    name: "Ayush Sharma",
    department: "CSE",
    branch: "IDD",
    email: "23cs2018@rgipt.ac.in",
    phone: "+91 86196 20062",
  },
  {
    name: "Maana Ajmera",
    department: "CSE",
    branch: "IDD",
    email: "23cs2028@rgipt.ac.in",
    phone: "+91 91310 28380",
  },
  {
    name: "Samarth V Dwivedi",
    photo: "students/samarth-v-dwivedi",
    department: "CSE",
    branch: "IT",
    email: "23it3036@rgipt.ac.in",
    phone: "+91 88409 74112",
  },
  {
    name: "Arpit Solanki",
    department: "CSE",
    branch: "IT",
    email: "23it3012@rgipt.ac.in",
    phone: "+91 82798 24227",
  },
  {
    name: "Vaibhav",
    department: "EEE",
    branch: "EV",
    email: "23ev3030@rgipt.ac.in",
    phone: "+91 99563 16310",
  },
  {
    name: "Jay Kumar Sinha",
    department: "EEE",
    branch: "EC",
    email: "23ec3022@rgipt.ac.in",
    phone: "+91 79037 21119",
  },
  {
    name: "Anshumaan Tanwar",
    department: "MS",
    branch: "MnC",
    email: "23mc3009@rgipt.ac.in",
    phone: "+91 79062 76847",
  },
  {
    name: "Harsh Mishra",
    photo: "students/harsh-mishra",
    department: "MS",
    branch: "MnC",
    email: "23mc3026@rgipt.ac.in",
    phone: "+91 99195 50465",
  },
  {
    name: "Vinayak Awasthi",
    photo: "students/vinayak-awasthi",
    department: "CE",
    branch: "CE",
    email: "23ce3060@rgipt.ac.in",
    phone: "+91 63888 11624",
  },
  {
    name: "Kumkum Gupta",
    photo: "students/kumkum-gupta",
    department: "CE",
    branch: "CE",
    email: "23ce3065@rgipt.ac.in",
    phone: "+91 78307 79427",
  },
  {
    name: "Ayush Pratap Singh",
    photo: "students/ayush-pratap-singh",
    department: "CE",
    branch: "CE",
    email: "23ce3010@rgipt.ac.in",
    phone: "+91 70002 67227",
  },
  {
    name: "Amrit Sagar Prajapati",
    photo: "students/amrit-sagar-prajapati",
    department: "CE",
    branch: "CE",
    email: "23ce3004@rgipt.ac.in",
    phone: "+91 70046 56683",
  },
  {
    name: "Ayushi Dwivedi",
    photo: "students/ayushi-dwivedi",
    department: "CE",
    branch: "CE",
    email: "23ce3011@rgipt.ac.in",
    phone: "+91 94514 65424",
  },
  {
    name: "Anmol Chandra",
    photo: "students/anmol-chandra",
    department: "PE",
    branch: "PE",
    email: "23pe3012@rgipt.ac.in",
    phone: "+91 90266 39272",
  },
  {
    name: "Nitish Kumar",
    department: "PE",
    branch: "PE",
    email: "23pe3034@rgipt.ac.in",
    phone: "+91 77530 82077",
  },
  {
    name: "Rudradip Khanra",
    department: "PE",
    branch: "PE",
    email: "23pe3043@rgipt.ac.in",
    phone: "+91 83920 85732",
  },
  {
    name: "Dakshata",
    photo: "students/dakshata",
    department: "PE",
    branch: "PE",
    email: "23pe3023@rgipt.ac.in",
    phone: "+91 88878 05029",
  },
];
