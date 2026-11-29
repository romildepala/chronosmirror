// Romil's "Good reads" list.
// To add something, copy one line and change the title, author and link.
// Items without a link are kept here but not shown on the site until they have one.

export interface GoodRead {
  title: string;
  author?: string;
  url?: string;
}

export const goodReads: GoodRead[] = [
  { title: "The days are long but the decades are short", author: "Sam Altman", url: "https://blog.samaltman.com/the-days-are-long-but-the-decades-are-short" },
  { title: "The Three Life Commandments of Magnus 2.0", url: "https://medium.com/@magnuskolsson/the-three-life-commandments-of-magnus-2-0-9c681417eb08" },
  { title: "Connect the dots backwards", author: "Steve Jobs", url: "https://www.youtube.com/watch?v=UF8uR6Z6KLc" },
  { title: "Earnest", author: "Paul Graham", url: "https://www.paulgraham.com/earnest.html" },
  { title: "How to Convince Investors", author: "Paul Graham", url: "https://paulgraham.com/convince.html" },
  { title: "Peter Thiel's foreword to The Sovereign Individual", url: "https://mirror.xyz/iamserdar.eth/6B9c_Y7v2Dce-EcDeXzst-_xlxwoc0ncxrfl5QakhOE" },
  { title: "A friend's email on leaving McKinsey" },
  { title: "A friend's email: don't leave Oxford" },
  { title: "Climbing the Wrong Hill", author: "Chris Dixon", url: "https://cdixon.org/2009/09/19/climbing-the-wrong-hill" },
  { title: "Thoughts on Time", author: "Romil Depala", url: "https://daydreams.substack.com/p/thoughts-on-time-part-i-allocation?r=b4fwn" },
  { title: "Staring into the Abyss", author: "Ben Kuhn", url: "https://www.benkuhn.net/abyss/" },
  { title: "Guide to Personal Productivity", author: "Marc Andreessen", url: "https://pmarchive.com/guide_to_personal_productivity.html" },
];
