/** Opinion columns by the community in outside publications, newest first, listed on /news. Titles are the publication's. */
export type Column = {
  title: string;
  author: string;
  /** Who the author is, as the column itself gives it. */
  role: string;
  /** Our own words: what the column argues. */
  summary: string;
  /** ISO date it was published. */
  date: string;
  href: string;
};

export const columns: Column[] = [
  {
    title: "מחשוב קוונטי לא כאן, אבל התוקפים כבר מוכנים: כך תיערכו",
    author: "Prof. Yehuda Lindell",
    role: "Bar-Ilan University, Coinbase, advisor to Q.security",
    summary: "How an organization can start moving to post-quantum encryption: rank the business risks first, then migrate in stages.",
    date: "2026-12-20",
    href: "https://www.geektime.co.il/post-quantum-cryptography-risk-based-migration/",
  },
  {
    title: "המחשב הקוונטי הבא לא צריך עוד קיוביטים, הוא צריך פחות כבלים",
    author: "Alon Cohen",
    role: "Co-founder and CEO, QuamCore",
    summary: "Why cabling limits the size of superconducting quantum computers, and what it takes to move the control electronics into the fridge.",
    date: "2026-12-02",
    href: "https://www.geektime.co.il/quamcore-quantum-computer-inside-fridge-cables/",
  },
  {
    title: "מישהו צריך להגיד את זה: ההצפנה שאמורה להגן על המידע בעולם מפריצה של מחשב קוונטי היא הימור",
    author: "Dr. Ira Wolfson",
    role: "Quantum security expert, Quantum X Labs, and lecturer, Braude College of Engineering",
    summary: "Post-quantum encryption rests on math problems nobody has proven hard, so organizations should migrate now and stay ready to replace it.",
    date: "2026-10-26",
    href: "https://www.geektime.co.il/post-quantum-encryption-risks/",
  },
  {
    title: "בלי ששמנו לב, ישראל הפכה למעצמת מחשוב קוונטי",
    author: "Tami Shachar",
    role: "CEO, Qubit-IL",
    summary: "Where Israeli companies lead in quantum, how quantum and AI help each other, and why local demand and talent need to catch up.",
    date: "2026-10-20",
    href: "https://www.geektime.co.il/israel-quantum-computing-ai-revolution/",
  },
];
