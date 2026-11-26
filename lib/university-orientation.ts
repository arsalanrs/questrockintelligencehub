export type OrientationStoreLink = {
  label: string;
  href: string;
};

export type OrientationTool = {
  id: string;
  name: string;
  tag: string;
  blurb: string;
  platforms: string;
  desktop?: OrientationStoreLink;
  ios?: OrientationStoreLink;
  android?: OrientationStoreLink;
  web?: OrientationStoreLink;
  guide?: OrientationStoreLink;
  checkLabel: string;
  phoneOnly?: boolean;
};

export const orientationTools: OrientationTool[] = [
  {
    id: 'zoom',
    name: 'Zoom',
    tag: 'Phone & meetings',
    blurb:
      'Install Zoom on your computer and phone. We will connect your QuestRock account next.',
    platforms: 'Windows or Mac',
    desktop: { label: 'Download for desktop', href: 'https://zoom.us/download' },
    ios: { label: 'Apple App Store', href: 'https://apps.apple.com/app/zoom-workplace/id546505307' },
    android: {
      label: 'Google Play',
      href: 'https://play.google.com/store/apps/details?id=us.zoom.videomeetings',
    },
    guide: {
      label: 'Setup guide',
      href: 'https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060761',
    },
    checkLabel: "I've installed Zoom on my computer and phone",
  },
  {
    id: 'outlook',
    name: 'Outlook',
    tag: 'Email & calendar',
    blurb: 'This is your QuestRock inbox. Install it on your computer and phone, then sign in.',
    platforms: 'Windows, Mac, iPhone, Android',
    desktop: {
      label: 'Download Outlook',
      href: 'https://www.microsoft.com/en-us/microsoft-365/outlook/email-and-calendar-software-microsoft-outlook',
    },
    web: { label: 'Open Outlook on the web', href: 'https://outlook.office.com/' },
    ios: { label: 'Apple App Store', href: 'https://apps.apple.com/app/microsoft-outlook/id951937596' },
    android: {
      label: 'Google Play',
      href: 'https://play.google.com/store/apps/details?id=com.microsoft.office.outlook',
    },
    checkLabel: "I've installed Outlook and can open my QuestRock email",
  },
  {
    id: 'onedrive',
    name: 'OneDrive',
    tag: 'Files',
    blurb: 'Shared files live here. Install OneDrive so you are not emailing yourself documents.',
    platforms: 'Windows, Mac, iPhone, Android',
    desktop: {
      label: 'Download OneDrive',
      href: 'https://www.microsoft.com/en-us/microsoft-365/onedrive/download',
    },
    web: { label: 'Open OneDrive', href: 'https://onedrive.live.com/' },
    ios: { label: 'Apple App Store', href: 'https://apps.apple.com/app/microsoft-onedrive/id477537958' },
    android: {
      label: 'Google Play',
      href: 'https://play.google.com/store/apps/details?id=com.microsoft.skydrive',
    },
    checkLabel: "I've installed OneDrive and signed in",
  },
  {
    id: 'microsoft-365',
    name: 'Microsoft 365',
    tag: 'Office',
    blurb: 'Word, Excel, PowerPoint, and the rest of the suite. Sign in with your QuestRock email.',
    platforms: 'Windows or Mac',
    desktop: {
      label: 'Install Microsoft 365',
      href: 'https://www.microsoft.com/en-us/microsoft-365/download',
    },
    web: { label: 'Open Microsoft 365', href: 'https://www.office.com/' },
    ios: { label: 'Apple App Store', href: 'https://apps.apple.com/app/microsoft-365-office/id541164041' },
    android: {
      label: 'Google Play',
      href: 'https://play.google.com/store/apps/details?id=com.microsoft.office.officehubrow',
    },
    checkLabel: "I've signed in to Microsoft 365",
  },
  {
    id: 'acuity',
    name: 'Acuity',
    tag: 'Scheduling',
    blurb: 'Open Acuity and sign in so you can see the calendar you will use with clients.',
    platforms: 'Browser',
    web: { label: 'Open Acuity', href: 'https://secure.acuityscheduling.com/login.php' },
    checkLabel: "I've opened Acuity and signed in",
  },
  {
    id: 'shape',
    name: 'Shape',
    tag: 'CRM',
    blurb: 'Your people live here. Open it, sign in, come back and check it off. Shape stays.',
    platforms: 'Browser',
    web: { label: 'Open Shape', href: 'https://secure.setshape.com/login' },
    checkLabel: "I've opened Shape and signed in",
  },
  {
    id: 'lendingpad',
    name: 'LendingPad',
    tag: 'Loan file',
    blurb: 'This is the loan file. Sign in once so you are not hunting for it on a live deal.',
    platforms: 'Browser',
    web: { label: 'Open LendingPad', href: 'https://prod.lendingpad.com/questrock-llc/login' },
    checkLabel: "I've opened LendingPad and signed in",
  },
  {
    id: 'adp',
    name: 'ADP',
    tag: 'Payroll',
    blurb: 'Pay stubs and tax forms. Install the desktop site bookmark and the ADP mobile app.',
    platforms: 'Browser, iPhone, Android',
    web: { label: 'Open ADP Workforce Now', href: 'https://workforcenow.adp.com/' },
    ios: { label: 'Apple App Store', href: 'https://apps.apple.com/app/adp-mobile-solutions/id351080152' },
    android: {
      label: 'Google Play',
      href: 'https://play.google.com/store/apps/details?id=com.adp.mobile.activity',
    },
    checkLabel: "I've opened ADP on desktop and installed the mobile app",
  },
  {
    id: 'kisi',
    name: 'KISI',
    tag: 'Building access',
    blurb: 'Phone app only. This is how you unlock the office.',
    platforms: 'iPhone or Android',
    phoneOnly: true,
    ios: { label: 'Apple App Store', href: 'https://apps.apple.com/app/kisi/id930951079' },
    android: {
      label: 'Google Play',
      href: 'https://play.google.com/store/apps/details?id=com.getkisi.kisi',
    },
    checkLabel: "I've installed KISI on my phone",
  },
  {
    id: 'blinq',
    name: 'Blinq',
    tag: 'Business card',
    blurb: 'Phone app only. This is your digital business card. We will finish the profile on Day 1.',
    platforms: 'iPhone or Android',
    phoneOnly: true,
    ios: {
      label: 'Apple App Store',
      href: 'https://apps.apple.com/app/blinq-digital-business-card/id1552412413',
    },
    android: {
      label: 'Google Play',
      href: 'https://play.google.com/store/apps/details?id=me.blinq',
    },
    checkLabel: "I've installed Blinq on my phone",
  },
];

export type OrientationTeamMember = {
  id: string;
  firstName: string;
  lastName: string;
  title: string;
  credential: string;
  believeKicker: string;
  believe: string;
  doKicker: string;
  doIntro: string;
  doItems: string[];
  pull: string;
  about: string[];
};

export const orientationTeam: OrientationTeamMember[] = [
  {
    id: 'bill-medley',
    firstName: 'Bill',
    lastName: 'Medley',
    title: 'Managing Partner',
    credential: 'NMLS# 33054',
    believeKicker: 'The vision behind QuestRock.',
    believe:
      'I believe the mortgage experience should be built on relationships, not transactions. Our clients deserve honest guidance, creative solutions, and a team that truly cares about their success. At QuestRock, we combine expertise, innovation, and technology to deliver a seamless process that empowers people to build wealth and create opportunity. My vision is to lead with integrity, inspire leadership, and build a culture where our team and our clients win—together.',
    doKicker: 'How I help our clients and team win.',
    doIntro:
      'I lead the strategic direction and growth of QuestRock by building systems, empowering leaders, and creating innovative lending solutions that help clients achieve their financial goals. With more than 25 years of experience, I focus on driving results through:',
    doItems: [
      'Strategic leadership and company growth',
      'Delivering exceptional client experiences',
      'Structuring innovative lending solutions',
      'Scaling operations with technology and efficiency',
      'Building and mentoring high-performing teams',
      'Driving a culture of accountability and excellence',
    ],
    pull:
      'As Founder and former CEO of BayRock Mortgage Corporation, I led the company to surpass $1.8 BILLION in annual wholesale and retail loan originations.',
    about: [
      'Over 25 years of experience in the mortgage and financial services industry',
      'Founder of QuestRock',
      'Former CEO of BayRock Mortgage Corporation',
      'Former Senior Managing Director at Magnolia Bank and Great Plains National Bank',
      'Passionate about leadership, innovation, and developing people',
      'Proud husband to Rachel and father to three amazing daughters',
      'Enjoys fitness, travel, and spending time with family',
    ],
  },
  {
    id: 'ray-conway',
    firstName: 'Ray',
    lastName: 'Conway',
    title: 'Partner & Senior Vice President',
    credential: 'NMLS# 33054',
    believeKicker: 'The vision behind QuestRock.',
    believe:
      'I believe homeownership is one of the greatest financial decisions a person can make, and everyone deserves a partner who will guide them with honesty, expertise, and care. At QuestRock, we lead with integrity, put our clients first, and build lasting relationships that create opportunities and change lives. My vision is to continue raising the standard in mortgage lending by empowering people, strengthening communities, and helping more families build their future.',
    doKicker: 'How I help our clients and team win.',
    doIntro:
      'I lead strategic initiatives and drive growth at QuestRock by building high-performing teams, developing innovative lending solutions, and creating an exceptional experience for every client. With years of experience in loan origination, sales strategy, and team leadership, I focus on delivering results through:',
    doItems: [
      'Strategic leadership and company growth',
      'Delivering exceptional client experiences',
      'Structuring innovative lending solutions',
      'Driving annual revenue growth',
      'Market analysis and loan strategy',
      'Building a culture of accountability and excellence',
      'Developing and mentoring top producers',
      'Strengthening long-term relationships',
    ],
    pull:
      "My results-driven approach has contributed to high levels of annual revenue growth, top sales performance, and long-term client relationships. I'm proud to have been recognized for sales leadership, team building, and employee satisfaction.",
    about: [
      'Over 20 years of experience in the mortgage and financial services industry',
      'Partner & Senior Vice President at QuestRock LLC',
      'Specializes in loan origination, sales strategy, and team leadership',
      'Passionate about helping clients achieve financial success through homeownership',
      'Married to Jennifer, the love of my life',
      'Proud dad to four amazing children: Ray, Adeline, Anniston, and Ellie',
      'Values faith, family, strong relationships, and making a positive impact',
    ],
  },
  {
    id: 'nikk-smith',
    firstName: 'Nikk',
    lastName: 'Smith',
    title: 'Assistant Vice President & Mortgage Advisor',
    credential: 'NMLS# 1657591',
    believeKicker: 'The vision behind QuestRock.',
    believe:
      'I believe every client deserves a smooth, stress-free experience and the confidence that their loan is in the right hands. My mission is to guide, support, and advocate for our clients every step of the way, ensuring their home financing journey is as seamless and positive as possible.',
    doKicker: 'How I help our clients and team win.',
    doIntro:
      'I combine industry expertise, innovative tools, and a client-first approach to deliver exceptional experiences and smart lending solutions. With a deep understanding of the mortgage landscape, I focus on results that make a real impact.',
    doItems: [
      'Guide clients through a smooth and efficient lending process',
      'Leverage cutting-edge tools to simplify and accelerate results',
      'Provide innovative solutions for a wide range of borrower needs',
      'Build strong relationships through trust and communication',
      'Stay ahead of industry trends and technology',
      'Drive growth through collaboration and teamwork',
      'Mentor and develop aspiring mortgage professionals',
    ],
    pull:
      "My commitment to excellence, innovation, and client success helps ensure that every loan is more than a transaction—it's a step toward long-term financial freedom and a brighter future.",
    about: [
      'Years of experience in mortgage and financial services',
      'Assistant Vice President & Mortgage Advisor at QuestRock',
      'Passionate about helping clients achieve their dreams through homeownership',
      'Committed to simplifying the mortgage experience with integrity and care',
      'Believer in collaboration, teamwork, and continuous growth',
      'Enjoys playing golf and making music',
      'Engaged in creative projects that inspire innovation and new ideas',
      'Dedicated to personal growth and community involvement',
    ],
  },
  {
    id: 'kerry-rockey',
    firstName: 'Kerry',
    lastName: 'Rockey',
    title: 'Processing Manager',
    credential: '30+ years of experience',
    believeKicker: 'The heart behind how I serve.',
    believe:
      'I believe every client deserves a smooth, stress-free experience and the confidence that their loan is in the right hands. My mission is to guide, support, and advocate for our clients every step of the way, ensuring their home financing journey is as seamless and positive as possible.',
    doKicker: 'How I help our clients and team win.',
    doIntro:
      'I lead and oversee the loan processing team, ensuring accuracy, efficiency, and clear communication from application to closing. With a deep understanding of the mortgage process, I focus on solving problems, building relationships, and delivering exceptional service.',
    doItems: [
      'Oversee and manage the loan processing workflow from application to closing',
      'Solve problems and proactively address issues before they arise',
      'Ensure accuracy, compliance, and timely documentation',
      'Provide clear communication and support to clients and loan officers',
      'Collaborate with investors, lenders, and partners to keep loans on track',
      'Deliver a smooth, stress-free experience for every borrower',
    ],
    pull:
      'With over 30 years of experience in the mortgage industry, I bring unmatched knowledge, attention to detail, and a passion for helping people achieve the dream of homeownership.',
    about: [
      'Over 30 years of experience in the mortgage industry',
      'Expert in loan processing and operations from start to finish',
      'Experience in nearly every role within mortgage operations',
      'Passionate about providing a smooth and stress-free experience',
      'Skilled at building relationships with clients, loan officers, and partners',
      'Dedicated wife and mother',
      'Married for 24 years and proud mom of two wonderful children',
      'Loves her dog, cat, and spending time with family',
    ],
  },
  {
    id: 'steve-metz',
    firstName: 'Steve',
    lastName: 'Metz',
    title: 'Closing Manager',
    credential: '20+ years of experience',
    believeKicker: 'The foundation behind how I work.',
    believe:
      'I believe a great closing experience is built on precision, communication, and trust. Every detail matters, and every relationship counts. My mission is to ensure a smooth, transparent, and stress-free process for our clients, partners, and team—delivering results that reflect the integrity and excellence of QuestRock.',
    doKicker: 'How I help our clients and team win.',
    doIntro:
      'I oversee and manage the entire loan closing process from approval to funding, ensuring accuracy, efficiency, and exceptional service at every step. My goal is to anticipate challenges, solve problems before they arise, and create seamless transactions that exceed expectations.',
    doItems: [
      'Oversee the loan closing process with accuracy and efficiency',
      'Anticipate and resolve potential issues proactively',
      'Build strong relationships with investors, partners, and service providers',
      'Lead with attention to detail and a solutions-first mindset',
      'Ensure compliance, quality control, and documentation accuracy',
      'Deliver a smooth, stress-free experience for borrowers',
    ],
    pull:
      'With over 20 years of experience in mortgage operations, I help ensure every transaction is completed with excellence, precision, and care—the way it should be.',
    about: [
      'Over 20 years of experience in mortgage operations',
      'Closing Manager at QuestRock',
      'Expert in loan closing, compliance, and investor relations',
      'Known for attention to detail, problem-solving, and execution',
      'Passionate about building strong relationships and open communication',
      'Enjoys swimming, hiking, reading, and creating music',
      'Musician who loves creating and playing music in his free time',
      'Believes in connection, integrity, and making a positive impact',
    ],
  },
];

export const ORIENTATION_SECTIONS = {
  tools: 'section-tools',
  team: 'section-team',
  equipment: 'section-equipment',
  confirm: 'section-confirm',
} as const;

export const LEGACY_ORIENTATION_IDS = ['hub', 'shape', 'lendingpad', 'email', 'deal-desk'] as const;

export function toolProgressId(toolId: string) {
  return `tool-${toolId}`;
}

export const orientationToggleIds = [
  ...orientationTools.map((tool) => toolProgressId(tool.id)),
  ORIENTATION_SECTIONS.tools,
  ORIENTATION_SECTIONS.team,
  ORIENTATION_SECTIONS.equipment,
  ORIENTATION_SECTIONS.confirm,
  ...LEGACY_ORIENTATION_IDS,
] as const;

export function isOrientationToggleId(id: string): boolean {
  return (orientationToggleIds as readonly string[]).includes(id);
}

export function toolsComplete(orientation: string[]): boolean {
  return orientationTools.every((tool) => orientation.includes(toolProgressId(tool.id)));
}
