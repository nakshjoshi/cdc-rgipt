// Public Bengaluru roster. Omit the branch when it is blank or matches the department.
type Coordinator = {
  name: string;
  department: string;
  branch?: string;
  email: `${string}@rgipt.ac.in`;
  photo?: string;
};

export const coordinators: Coordinator[] = [
  { name: "Nakshatra Joshi", department: "CSE", branch: "CSD", email: "23cd3025@rgipt.ac.in" },
  { name: "Divyansh Parashar", department: "CSE", branch: "CSD", email: "23cd3015@rgipt.ac.in" },
  { name: "Rohan Singh", department: "CSE", branch: "CSD", email: "23cd3034@rgipt.ac.in" },
  { name: "Preetish Ramola", department: "CSE", email: "23cs3044@rgipt.ac.in" },
  { name: "Ashish Yadav", department: "CSE", email: "23cs3016@rgipt.ac.in" },
  { name: "Ayush Sharma", department: "CSE", branch: "IDD", email: "23cs2018@rgipt.ac.in" },
  { name: "Maana Ajmera", department: "CSE", branch: "IDD", email: "23cs2028@rgipt.ac.in" },
  { name: "Samarth V Dwivedi", department: "CSE", branch: "IT", email: "23it3036@rgipt.ac.in" },
  { name: "Arpit Solanki", department: "CSE", branch: "IT", email: "23it3012@rgipt.ac.in" },
  { name: "Vaibhav", department: "EEE", branch: "EV", email: "23ev3030@rgipt.ac.in" },
  { name: "Jay Kumar Sinha", department: "EEE", branch: "EC", email: "23ec3022@rgipt.ac.in" },
  { name: "Anshumaan Tanwar", department: "MS", branch: "MnC", email: "23mc3009@rgipt.ac.in" },
  { name: "Harsh Mishra", department: "MS", branch: "MnC", email: "23mc3026@rgipt.ac.in" },
  { name: "Vinayak Awasthi", department: "CE", email: "23ce3060@rgipt.ac.in" },
  { name: "Kumkum Gupta", department: "CE", email: "23ce3065@rgipt.ac.in" },
  { name: "Ayush Pratap Singh", department: "CE", email: "23ce3010@rgipt.ac.in" },
  { name: "Amrit Sagar Prajapati", department: "CE", email: "23ce3004@rgipt.ac.in" },
  { name: "Ayushi Dwivedi", department: "CE", email: "23ce3011@rgipt.ac.in" },
  { name: "Anmol Chandra", department: "PE", email: "23pe3012@rgipt.ac.in" },
  { name: "Nitish Kumar", department: "PE", email: "23pe3034@rgipt.ac.in" },
  { name: "Rudradip Khanra", department: "PE", email: "23pe3043@rgipt.ac.in" },
  { name: "Dakshata", department: "PE", email: "23pe3023@rgipt.ac.in" },
];
