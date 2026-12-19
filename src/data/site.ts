/**
 * Every fact and every switchable decision lives here, so changing one is a one-line edit.
 * Facts come only from Radwa's resumes and the project READMEs.
 */

export const person = {
  first: 'Radwa',
  last: 'Hamada',
  role: 'Machine Learning & AI Engineer',
  city: 'Cairo, Egypt',
  /** Public contact. */
  email: 'radwahamada71@gmail.com',
  /** Shown as typed; the tel: link uses the digits only. */
  phone: '(+20) 115 630 5119',
  phoneHref: 'tel:+201156305119',
};

export const settings = {
  /** Night notebook toggle. Approved implicitly; flip to false to remove it everywhere. */
  nightToggle: true,
  /** Portrait for the hero polaroid (P1). null = placeholder until the photo arrives. */
  portrait: '/photos/portrait.webp' as string | null,
  portraitCaption: 'me, Cairo ✶',
  /** How the Google MENA role is titled. */
  googleRoleTitle: 'Tech Mentor',
  /** CV file in /public, e.g. '/Radwa_Hamada_CV.pdf'. null = no PDF yet, so the download buttons stay hidden. */
  resumePdf: '/Radwa_Hamada_CV.pdf' as string | null,
  /**
   * Contact form delivery (Web3Forms). The access key is read from PUBLIC_WEB3FORMS_KEY in .env.
   * Without a key, Quptan hands the visitor a ready-made email instead of sending it herself.
   */
  formEndpoint: 'https://api.web3forms.com/submit',
};

/** Headline facts for the hero. Each one is in the resume. */
export const heroFacts = [
  { value: '#1', label: 'MENA, GDSC 2024', note: 'gdsc-global' },
  { value: '2×', label: 'Huawei Platinum', note: 'huawei' },
];

/**
 * The five chapters, in reading order. Drives the notebook tabs, the phone bar, page turns and the terminal.
 * Each chapter answers the next question a visitor has (round 9 · story structure).
 */
export const sections = [
  { id: 'index', mark: '1', label: 'hi', question: 'who is she?' },
  { id: 'road', mark: '2', label: 'my path', question: 'can she lead and win?' },
  { id: 'experiments', mark: '3', label: 'what I build', question: 'what has she built?' },
  { id: 'skills', mark: '4', label: 'toolbox', question: 'what does she use?' },
  { id: 'say-hi', mark: '5', label: "let's talk", question: 'how do I reach her?' },
] as const;

/** Hero physics. The equation printed in the hero is generated from these numbers. */
export const physics = {
  /** spring stiffness, s⁻² */
  k: 64.8,
  /** damping, s⁻¹ */
  c: 8.4,
  /** fixed integration step, s */
  dt: 1 / 60,
};

/** Radwa's fun fact, word for word, shown on a sticky in “say hi”. */
export const funFact = 'If I’m not coding, solving problems, or building communities, you’ll probably find me at the gym coaching people and counting reps instead of lines of code 😂';

/** Radwa's own one-line brief, shown on the hero sticky note. */
export const brief = 'AI Engineer, creative problem solver, and passionate leader driven by curiosity and impact.';

/**
 * Social profiles for "say hi". A link appears only when its url is filled in.
 * Use full profile URLs, e.g. 'https://github.com/username'.
 */
export const socials: { id: 'github' | 'linkedin' | 'x' | 'huggingface' | 'kaggle' | 'agensi' | 'medium'; label: string; url: string | null }[] = [
  { id: 'github', label: 'GitHub', url: 'https://github.com/radwahamada1' },
  { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/radwa-hamada-197755248/' },
  { id: 'kaggle', label: 'Kaggle', url: 'https://www.kaggle.com/radwahamada' },
  { id: 'agensi', label: 'Agensi', url: 'https://www.agensi.io/creators/radwa-hamada' },
  { id: 'huggingface', label: 'Hugging Face', url: null },
  { id: 'x', label: 'X', url: null },
  { id: 'medium', label: 'Medium', url: null },
];
