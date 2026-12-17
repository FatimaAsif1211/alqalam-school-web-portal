// Al-Qalam Grammar School — Central Data Store & Default Content

export const schoolProfile = {
  name: "Al-Qalam Grammar School",
  campus: "Muhammadi Town, Arifwala Campus",
  tagline: "Quality Education • Strong Values • Bright Future",
  motto: "Knowledge Today, A Brighter Tomorrow",
  slogan: "Building a Better Future Together",
  establishedYear: 2010,
  registrationNo: "REG-ED-ARF-2010/842",
  affiliation: "Board of Intermediate and Secondary Education (BISE) Sahiwal & PEF Registered",
  address: "Muhammadi Town, Arifwala, District Pakpattan (Sahiwal Division), Punjab, Pakistan",
  phone: "0301-8459589",
  alternatePhone: "0310-1717203",
  email: "info@alqalam.edu.pk",
  admissionsEmail: "admissions@alqalam.edu.pk",
  timingsSummer: "Monday - Saturday: 7:30 AM - 1:30 PM (Friday: 7:30 AM - 12:00 PM)",
  timingsWinter: "Monday - Saturday: 8:00 AM - 2:00 PM (Friday: 8:00 AM - 12:30 PM)",
  officeTimings: "Monday - Saturday: 8:00 AM - 3:00 PM",
  socialLinks: {
    facebook: "https://facebook.com/alqalam.arifwala",
    youtube: "https://youtube.com/@alqalamgrammar",
    whatsapp: "https://wa.me/923018459589"
  }
};

export const heroSlides = [
  {
    id: 1,
    badge: "Welcome to Al-Qalam Grammar School",
    titlePart1: "Knowledge Today,",
    titlePart2: "A Brighter Tomorrow",
    description: "Nurturing young minds with quality education, strong values and a vision for a better future at our premier Arifwala campus.",
    primaryCtaText: "Learn More",
    primaryCtaLink: "/about",
    secondaryCtaText: "Explore Our School",
    secondaryCtaLink: "/admissions",
    image: "/images/hero-campus.jpg"
  },
  {
    id: 2,
    badge: "Admissions Open for Session 2026-2027",
    titlePart1: "Empowering Students",
    titlePart2: "For Global Success",
    description: "Modern classrooms, state-of-the-art computer labs, qualified faculty, and character-building environments for your child's holistic growth.",
    primaryCtaText: "Apply For Admission",
    primaryCtaLink: "/admissions",
    secondaryCtaText: "View Programs",
    secondaryCtaLink: "/academics",
    image: "/images/about-campus.jpg"
  },
  {
    id: 3,
    badge: "Academic Excellence & Moral Character",
    titlePart1: "Inspiring Leadership,",
    titlePart2: "Fostering Integrity",
    description: "Combining standard modern curriculum with high moral principles to prepare students for prominent academic and professional careers.",
    primaryCtaText: "Meet Faculty",
    primaryCtaLink: "/faculty",
    secondaryCtaText: "Campus Gallery",
    secondaryCtaLink: "/gallery",
    image: "/images/event-assembly.jpg"
  }
];

export const quickAccessItems = [
  { id: "profile", label: "School Profile", link: "/about", icon: "book" },
  { id: "academics", label: "Academics", link: "/academics", icon: "graduation" },
  { id: "admissions", label: "Admissions", link: "/admissions", icon: "users" },
  { id: "gallery", label: "Gallery", link: "/gallery", icon: "image" },
  { id: "events", label: "Events", link: "/news-events", icon: "calendar" },
  { id: "contact", label: "Contact Us", link: "/contact", icon: "phone" }
];

export const announcements = [
  {
    id: "ann-1",
    title: "School Timings for New Academic Session",
    date: "September 20, 2026",
    category: "Academic",
    status: "published",
    summary: "New academic session timings have been announced. Classes begin daily at 8:00 AM sharp with mandatory morning assembly.",
    content: "All parents and students are informed that the new academic session timings will be strictly observed. Morning assembly will commence at 8:00 AM. Gates will close at 8:05 AM. Students must arrive in proper clean school uniform with ID cards.",
    urgent: true
  },
  {
    id: "ann-2",
    title: "Annual Result Declaration Notice",
    date: "September 15, 2026",
    category: "Examinations",
    status: "published",
    summary: "Annual examination results for Pre-School to Grade 9 will be officially declared on Saturday. Report cards distributed during PTM.",
    content: "Parents are invited to collect the academic progress reports and discuss teacher evaluations during the scheduled Parent-Teacher Meeting from 9:00 AM to 1:00 PM.",
    urgent: false
  },
  {
    id: "ann-3",
    title: "Winter Vacation Schedule Announced",
    date: "December 10, 2026",
    category: "Holidays",
    status: "published",
    summary: "Winter vacations will commence as per Punjab Education Department notifications. Winter homework packs distributed beforehand.",
    content: "The school will remain closed for winter break according to official government directives. Winter vacation assignments must be submitted on the school reopening day.",
    urgent: false
  },
  {
    id: "ann-4",
    title: "Admissions Open for Playgroup to Grade 10",
    date: "August 28, 2026",
    category: "Admissions",
    status: "published",
    summary: "Admissions for the upcoming academic term are now open. Limited seats are available across all junior and senior sections.",
    content: "Registration forms and prospectus can be collected from the school admissions desk during working hours or submitted online through our portal.",
    urgent: true
  }
];

export const upcomingEvents = [
  {
    id: "evt-1",
    title: "Parent-Teacher Meeting (PTM)",
    date: "October 05, 2026",
    time: "09:00 AM - 01:00 PM",
    venue: "Main Campus Auditorium & Classrooms",
    status: "published",
    type: "upcoming",
    summary: "Detailed progress review and interactive feedback session between parents, class teachers, and subject specialists.",
    description: "An opportunity for parents to inspect their children's notebooks, monthly assessment tests, and discuss academic development directly with teachers."
  },
  {
    id: "evt-2",
    title: "Annual Day Celebration & Awards",
    date: "November 15, 2026",
    time: "10:00 AM - 02:00 PM",
    venue: "Campus Main Ground",
    status: "published",
    type: "upcoming",
    summary: "Grand cultural performances, speech competitions, drama presentations, and honouring position holders with shields.",
    description: "Our premier annual celebration celebrating student excellence in academics, sports, and co-curricular pursuits with esteemed guest speakers and community elders."
  },
  {
    id: "evt-3",
    title: "Inter-School Science Fair 2026",
    date: "December 01, 2026",
    time: "08:30 AM - 01:30 PM",
    venue: "Science & Computer Labs",
    status: "published",
    type: "upcoming",
    summary: "Students demonstrate working science models, robotics, renewable energy projects, and computer programming demonstrations.",
    description: "Encouraging scientific inquiry and hands-on experimentation. Open for public viewing by parents and local educational experts."
  },
  {
    id: "evt-4",
    title: "Annual Sports Gala & Relay Race",
    date: "February 12, 2026",
    time: "08:00 AM - 02:00 PM",
    venue: "Sports Ground Arifwala",
    status: "published",
    type: "past",
    summary: "Exciting athletics, sprint races, tug-of-war, badminton tournaments, and medal ceremonies for all house teams.",
    description: "Promoting physical fitness, sportsmanship, and teamwork among students from all age brackets."
  }
];

export const galleryItems = [
  {
    id: "gal-1",
    title: "Campus Academic Wing",
    category: "Campus",
    image: "/images/gallery-building.jpg",
    caption: "Modern multi-level academic wing and student study complex."
  },
  {
    id: "gal-2",
    title: "Dedicated Academic Faculty",
    category: "Faculty",
    image: "/images/gallery-faculty.jpg",
    caption: "Interactive whiteboard instruction and concept-focused mentoring."
  },
  {
    id: "gal-3",
    title: "Shield Presentation & Awards",
    category: "Events",
    image: "/images/gallery-ceremony.jpg",
    caption: "Institutional merit trophies and awards celebrating top student achievers."
  },
  {
    id: "gal-4",
    title: "Computer Lab & Practical Learning",
    category: "Students",
    image: "/images/gallery-students.jpg",
    caption: "Uniformed students gaining hands-on computing and digital literacy skills."
  },
  {
    id: "gal-5",
    title: "Sports Ground & Athletics",
    category: "Campus",
    image: "/images/gallery-courtyard.jpg",
    caption: "Expansive green sports ground supporting physical fitness and annual sports day."
  },
  {
    id: "gal-6",
    title: "STEM Exhibition & Student Showcase",
    category: "Activities",
    image: "/images/event-assembly.jpg",
    caption: "Students demonstrating practical science and technology models."
  }
];

export const schoolLifeCards = [
  {
    id: "life-1",
    title: "Modern Library & Study Hall",
    category: "Campus & Facilities",
    description: "Bright, well-organized study spaces and reference collections supporting focused academic growth.",
    image: "/images/about-campus.jpg",
    objectPosition: "center center"
  },
  {
    id: "life-2",
    title: "STEM Fair & Student Activities",
    category: "Co-Curricular",
    description: "Interactive science and robotics demonstrations encouraging curiosity, teamwork, and analytical skills.",
    image: "/images/event-assembly.jpg",
    objectPosition: "center 25%"
  },
  {
    id: "life-3",
    title: "Distinguished Honors & Awards",
    category: "Achievements",
    description: "Recognizing hard work, top academic scores in BISE Sahiwal, and character leadership.",
    image: "/images/gallery-ceremony.jpg",
    objectPosition: "center center"
  },
  {
    id: "life-4",
    title: "Dedicated Mentors & Faculty",
    category: "Academic Life",
    description: "Trained subject specialists committed to individual attention, student care, and conceptual clarity.",
    image: "/images/gallery-faculty.jpg",
    objectPosition: "center 25%"
  },
  {
    id: "life-5",
    title: "Sports Ground & Outdoor Campus",
    category: "Campus Environment",
    description: "Clean, well-maintained athletic field promoting physical fitness, teamwork, and healthy school life.",
    image: "/images/gallery-courtyard.jpg",
    objectPosition: "center center"
  }
];

export const academicPrograms = [
  {
    id: "prog-pre",
    name: "Pre-School / Montessori Wing",
    grades: "Playgroup, Nursery, Kindergarten (Prep)",
    ageGroup: "3 - 5 Years",
    description: "Activity-based, child-centered foundational learning focusing on phonics, motor skills, sensory development, and social etiquettes in a caring environment.",
    subjects: ["English Phonics & Writing", "Urdu Qayeda & Haroof", "Early Mathematics & Numbers", "General Knowledge & Nature", "Islamic Etiquettes & Duas", "Creative Arts & Rhymes"],
    features: ["Colorful activity room", "Montessori educational toys", "Focus on neat handwriting", "Gentle, caring teachers"]
  },
  {
    id: "prog-primary",
    name: "Primary Section",
    grades: "Grade 1 to Grade 5",
    ageGroup: "6 - 10 Years",
    description: "Building strong foundational literacy, mathematical reasoning, scientific curiosity, and moral character based on Oxford & Single National Curriculum standards.",
    subjects: ["English Language & Literature", "Urdu Language", "Mathematics", "General Science", "Social Studies", "Islamiyat & Nazra Quran", "Computer Basics"],
    features: ["Conceptual understanding", "Daily spoken English practice", "Continuous weekly assessments", "Personal hygiene & values"]
  },
  {
    id: "prog-middle",
    name: "Middle Section",
    grades: "Grade 6 to Grade 8",
    ageGroup: "11 - 13 Years",
    description: "Strengthening analytical thinking, independent study habits, scientific method, and preparation for rigorous board examinations.",
    subjects: ["English Grammar & Composition", "Urdu Adab", "Advanced Mathematics", "General Science (Physics/Chem/Bio Intro)", "History & Geography", "Computer Education", "Islamiyat & Quran Translation"],
    features: ["Science laboratory demonstrations", "Debate & speech competitions", "Computer practical classes", "Career guidance"]
  },
  {
    id: "prog-secondary",
    name: "Secondary / Matriculation Section",
    grades: "Grade 9 & Grade 10 (BISE Sahiwal Affiliated)",
    ageGroup: "14 - 16 Years",
    description: "Rigorous academic preparation for Board of Intermediate and Secondary Education (BISE) Sahiwal examinations with focus on top grades and conceptual mastery.",
    subjects: ["Physics", "Chemistry", "Biology / Computer Science", "Mathematics", "English", "Urdu", "Islamic Studies & Tarjuma-tul-Quran", "Pakistan Studies"],
    features: ["Dedicated board exam test sessions", "Past papers solving workshops", "Full-length mock exams", "Individual doubt clearance"]
  }
];

export const facultyMembers = [
  {
    id: "fac-1",
    name: "Muhammad Asif",
    designation: "Principal / Academic Director",
    department: "Administration & Leadership",
    qualification: "M.Sc, M.Ed (Educational Administration)",
    experience: "16+ Years Experience",
    bio: "Passionate educationist devoted to academic rigour, discipline, and moral training of youth in Arifwala.",
    email: "principal@alqalam.edu.pk"
  },
  {
    id: "fac-2",
    name: "Shahid Mahmood",
    designation: "Vice Principal & Head of Science",
    department: "Science Department",
    qualification: "M.Sc Physics, B.Ed",
    experience: "12+ Years Experience",
    bio: "Expert in secondary physics and conceptual science learning with consistent top board results.",
    email: "science@alqalam.edu.pk"
  },
  {
    id: "fac-3",
    name: "Tariq Javed",
    designation: "Senior Mathematics Specialist",
    department: "Mathematics",
    qualification: "M.Sc Mathematics",
    experience: "10+ Years Experience",
    bio: "Makes algebra, geometry, and arithmetic intuitive and enjoyable for middle and matric students.",
    email: "math@alqalam.edu.pk"
  },
  {
    id: "fac-4",
    name: "Farhan Ali",
    designation: "Head of English Language & Literature",
    department: "English",
    qualification: "M.A English Linguistics, B.Ed",
    experience: "9+ Years Experience",
    bio: "Focuses on grammar fundamentals, expressive writing, and spoken English confidence.",
    email: "english@alqalam.edu.pk"
  },
  {
    id: "fac-5",
    name: "Rana Imran",
    designation: "Head of Computer Science & IT",
    department: "Computer Studies",
    qualification: "BS Computer Science, DIT",
    experience: "7+ Years Experience",
    bio: "Instructs students in computer fundamentals, office tools, and introductory coding concepts.",
    email: "cs@alqalam.edu.pk"
  },
  {
    id: "fac-6",
    name: "Qari Abdul Rehman",
    designation: "Department Head of Islamic Studies & Tajweed",
    department: "Islamiyat & Quran",
    qualification: "M.A Islamic Studies, Wafaq-ul-Madaris Shahada",
    experience: "14+ Years Experience",
    bio: "Teaches Nazra Quran with proper Tajweed, Tarjuma, and moral values essential for everyday life.",
    email: "islamiyat@alqalam.edu.pk"
  },
  {
    id: "fac-7",
    name: "Farzana Kausar",
    designation: "Senior Primary Coordinator",
    department: "Primary Section",
    qualification: "M.A, B.Ed",
    experience: "11+ Years Experience",
    bio: "Specializes in early childhood education, activity-based pedagogies, and handwriting excellence.",
    email: "primary@alqalam.edu.pk"
  },
  {
    id: "fac-8",
    name: "Sadia Parveen",
    designation: "Chemistry & Biology Specialist",
    department: "Science Department",
    qualification: "M.Sc Chemistry",
    experience: "8+ Years Experience",
    bio: "Guides secondary students through biology practicals, chemistry equations, and experimental setups.",
    email: "chemistry@alqalam.edu.pk"
  }
];

export const admissionInfo = {
  session: "Academic Year 2026 - 2027",
  statusText: "Admissions Open for Selected Classes",
  officeHours: "Monday to Saturday from 8:00 AM to 2:00 PM",
  steps: [
    {
      step: 1,
      title: "Obtain Application Form",
      description: "Collect the admission form & prospectus from the school admin desk or fill out the online admission enquiry form on this portal."
    },
    {
      step: 2,
      title: "Document Submission",
      description: "Submit the completed form along with candidate's B-Form, previous school leaving certificate (SLC), and recent passport-sized photos."
    },
    {
      step: 3,
      title: "Assessment & Interview",
      description: "An informal age-appropriate baseline assessment (English, Urdu, Math) for class placement and parent interaction."
    },
    {
      step: 4,
      title: "Confirmation & Fee Deposit",
      description: "Upon receiving admission confirmation, deposit the required registration fee at the school accounts counter to reserve the seat."
    }
  ],
  requiredDocuments: [
    "Copy of Student's Birth Certificate or NADRA B-Form",
    "4 recent passport-sized colored photographs (blue background)",
    "Copy of Father / Guardian Computerized National Identity Card (CNIC)",
    "Original School Leaving Certificate (SLC) from previous recognized institution (Grade 1 upwards)",
    "Previous class report card or academic transcript",
    "Vaccination / medical fitness record card"
  ],
  eligibilityCriteria: [
    { level: "Playgroup", minAge: "3 Years", maxAge: "3.5 Years", remarks: "Toilet trained and responsive to simple instructions" },
    { level: "Nursery", minAge: "3.5 Years", maxAge: "4.5 Years", remarks: "Basic verbal interaction and identification skills" },
    { level: "Prep (KG)", minAge: "4.5 Years", maxAge: "5.5 Years", remarks: "Alphabet recognition and basic pencil grasp" },
    { level: "Grade 1", minAge: "5.5 Years", maxAge: "6.5 Years", remarks: "Simple reading and writing readiness" },
    { level: "Grade 2 to 8", minAge: "As per age criteria", maxAge: "Applicable range", remarks: "Passing marks in entrance assessment test" },
    { level: "Matric (9th)", minAge: "13.5+ Years", maxAge: "Applicable range", remarks: "8th Class passed with good academic record" }
  ],
  faqs: [
    {
      question: "What curriculum does Al-Qalam Grammar School follow?",
      answer: "We follow the modern standardized curriculum incorporating Punjab Curriculum & Textbook Board (PCTB) and Oxford syllabus guidelines, affiliated with the Board of Intermediate & Secondary Education (BISE) Sahiwal."
    },
    {
      question: "Are admissions open throughout the academic year?",
      answer: "Main admissions take place in Spring and Autumn sessions. However, transfer students from other recognized schools may be accommodated subject to vacancy and assessment."
    },
    {
      question: "Is financial assistance or merit scholarship available?",
      answer: "Yes, Al-Qalam Grammar School offers merit-based fee concessions for top-ranking students and special consideration for orphans and deserving families."
    },
    {
      question: "What are the school timings for students?",
      answer: "During summer, school timings are 7:30 AM to 1:30 PM. During winter, timings are 8:00 AM to 2:00 PM. Friday dismissal is at 12:00 PM."
    },
    {
      question: "Does the school provide transport facilities?",
      answer: "The school administration coordinates dedicated private van routes across prominent residential areas of Arifwala and nearby surroundings."
    }
  ]
};

export const testimonials = [
  {
    id: 1,
    quote: "Al-Qalam Grammar School has provided an exceptional learning foundation for both my children. The focus on discipline, manners, and academic performance is truly commendable.",
    author: "Muhammad Rizwan",
    relation: "Parent of Grade 7 Student",
    rating: 5
  },
  {
    id: 2,
    quote: "The teachers here are genuinely invested in every student's future. The regular feedback through parent-teacher meetings keeps us confident in our child's steady progress.",
    author: "Dr. Tariq Mehmood",
    relation: "Parent of Grade 4 Student",
    rating: 5
  },
  {
    id: 3,
    quote: "I completed my matriculation from Al-Qalam Grammar School and scored in the top tier in BISE Sahiwal. The conceptual teaching in science and math set me up for success in pre-medical college.",
    author: "Hamza Shafiq",
    relation: "Alumnus (Batch 2023)",
    rating: 5
  }
];
