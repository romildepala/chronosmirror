// Romil's "Good Reads" list.
// To add a new essay, book or video, copy one line and change the title and link.
// Leave "url" out for an item that has no link yet.

export interface GoodRead {
  title: string;
  url?: string;
}

export const goodReads: GoodRead[] = [
  { title: "The days are long but the decades are short - Sam Altman", url: "https://blog.samaltman.com/the-days-are-long-but-the-decades-are-short" },
  { title: "The Three Life Commandments of Magnus 2.0", url: "https://medium.com/@magnuskolsson/the-three-life-commandments-of-magnus-2-0-9c681417eb08" },
  { title: "Connect the dots backwards - Steve Jobs", url: "https://www.youtube.com/watch?v=UF8uR6Z6KLc" },
  { title: "Earnest - Paul Graham", url: "https://www.paulgraham.com/earnest.html" },
  { title: "How to Convince Investors - Paul Graham", url: "https://paulgraham.com/convince.html" },
  { title: "Peter Thiel's forward on the Sovereign Individual", url: "https://mirror.xyz/iamserdar.eth/6B9c_Y7v2Dce-EcDeXzst-_xlxwoc0ncxrfl5QakhOE" },
  { title: "[Friends McKinsey leaving email]" },
  { title: "[Friends don't leave Oxford email]" },
  { title: "Climbing the Wrong Hill - Chris Dixon", url: "https://cdixon.org/2009/09/19/climbing-the-wrong-hill" },
  { title: "Romil Depala: Thoughts on Time", url: "https://daydreams.substack.com/p/thoughts-on-time-part-i-allocation?r=b4fwn" },
  { title: "Staring into the Abyss - Ben Kuhn", url: "https://www.benkuhn.net/abyss/" },
  { title: "Guide to Productivity - Marc Andreesen", url: "https://pmarchive.com/guide_to_personal_productivity.html" },
];
