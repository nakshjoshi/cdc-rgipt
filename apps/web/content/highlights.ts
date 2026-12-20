export type PlacementHighlight = {
  id: string;
  company: string;
  category: "Placement announcement" | "Campus placement" | "Internship with PPO";
  programme: string;
  alt: string;
};

// Each Class of 2027 poster has an 800px JPEG and a 144px WebP thumbnail in /images/placements.
export const highlights: PlacementHighlight[] = [
  {
    id: "bnp-paribas",
    company: "BNP Paribas",
    category: "Placement announcement",
    programme: "Mathematics & Computing, Computer Science & Engineering",
    alt: "RGIPT congratulates Harsh Mishra from Mathematics and Computing and Abhinav Rai and Mradul Jain from Computer Science and Engineering on their opportunities with BNP Paribas.",
  },
  {
    id: "amazon",
    company: "Amazon",
    category: "Placement announcement",
    programme: "Computer Science & Design, Computer Science & Engineering",
    alt: "RGIPT congratulates Rohan Singh, B.Tech in Computer Science and Design, and Abhivir Singh, Integrated Dual Degree in Computer Science and Engineering, on their opportunities with Amazon.",
  },
  {
    id: "knowbe4",
    company: "KnowBe4",
    category: "Placement announcement",
    programme: "Computer Science & Design",
    alt: "RGIPT congratulates Nakshatra Joshi, B.Tech in Computer Science and Design, on securing an opportunity with KnowBe4.",
  },
  {
    id: "namekart",
    company: "Namekart",
    category: "Placement announcement",
    programme: "Mathematics & Computing",
    alt: "RGIPT congratulates Varshil Sharma, B.Tech in Mathematics and Computing, on securing an opportunity with Namekart.",
  },
  {
    id: "bain-and-company",
    company: "Bain & Company",
    category: "Internship with PPO",
    programme: "Chemical Engineering",
    alt: "Bain & Company internships with pre-placement offers for Chemical Engineering students Anmol Ratna, Pulkit Saraswat and Raghav Sharma. Anmol Ratna majors in Renewable Energy Engineering.",
  },
  {
    id: "exxonmobil-engineering",
    company: "ExxonMobil",
    category: "Campus placement",
    programme: "Electronic, Chemical & Petroleum Engineering",
    alt: "ExxonMobil selected Raushan Kumar Singh and Shreya Singh from Electronic Engineering, Raghvendra Nath Shukla and Harshit Pandey from Chemical Engineering, and Anushka Surendra Gupta, Prakhar Muley and Shruti Porwal from Petroleum Engineering.",
  },
  {
    id: "visa",
    company: "Visa",
    category: "Campus placement",
    programme: "Computer Science & Engineering",
    alt: "Visa selected Computer Science and Engineering students Kushagra Kumar and Mohd Uzair Khan through campus placements.",
  },
  {
    id: "hpcl",
    company: "HPCL",
    category: "Campus placement",
    programme: "Chemical Engineering",
    alt: "Hindustan Petroleum Corporation Limited selected Chemical Engineering students Kanishk Choudhary, Vinayak Awasthi and Amrit Sagar Prajapati through campus placements.",
  },
  {
    id: "fwc",
    company: "FWC",
    category: "Campus placement",
    programme: "Mathematics & Computing",
    alt: "FWC selected Mathematics and Computing student Akash Gupta through campus placements.",
  },
  {
    id: "altersage",
    company: "Altersage Innovations",
    category: "Campus placement",
    programme: "Electronics Engineering",
    alt: "Altersage Innovations selected Electronics Engineering student Akhileshwar Pratap Singh through campus placements.",
  },
  {
    id: "exxonmobil-petroleum",
    company: "ExxonMobil",
    category: "Campus placement",
    programme: "Petroleum Engineering",
    alt: "ExxonMobil selected Petroleum Engineering students Ananya Chaurasia, Dakshata and Kritika Mishra through campus placements.",
  },
];
