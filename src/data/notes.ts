/**
 * Notes for three sections: work experience, volunteering, and achievements & awards.
 * Word for word from the resumes. `feature: true` gets a full page; the rest sit in a compact list.
 */
import { settings } from './site';

export type NoteCategory = 'work' | 'volunteering' | 'achievement';

export interface FieldNote {
  id: string; category: NoteCategory; title: string; when: string; feature?: boolean;
  headline?: string; body: string; proof?: string;
  /** reference links shown under the note */
  links?: { label: string; url: string }[];
  /** small figures shown under the note, from Radwa's own slides */
  facts?: { value: string; label: string }[];
  /** handwritten line beside a single photo */
  photoNote?: string;
}

/** the details page of one milestone */
export const notePage = (id: string) => `/path/${id}/`;

const chapterPage = { label: 'GDSC EELU Beni Suef on Facebook', url: 'https://www.facebook.com/people/Google-DSC-EELU-Beni-Suef/61550793347518/' };

export const fieldNotes: FieldNote[] = [
  {
    id: 'gdsc-global', category: 'achievement', feature: true,
    title: 'GDSC Global Graduation Representative', when: '2024',
    headline: '#1 in MENA',
    body: 'Ranked 1st across the MENA region among hundreds of regional student leaders. The first representative from Egypt and MENA selected for the GDSC Global Graduation Ceremony by a Google Program Manager, alongside only 9 other leaders chosen from thousands worldwide.',
    links: [chapterPage],
  },
  {
    id: 'huawei', category: 'achievement', feature: true,
    title: 'Huawei ICT Competition · Platinum, twice', when: '2022–23 · 2024–25',
    headline: '2× Platinum',
    body: 'Cloud Track (2022–23): through three competitive stages among thousands of participants to become one of 12 national finalists in Egypt, across Cloud Computing, Cloud Storage, Big Data and AI. Computing Track (2024–25): one of 9 people selected nationally to represent Egypt at the Pan-African level, working with openEuler, openGauss and Kunpeng architectures.',
  },
  {
    id: 'gdsc-eelu', category: 'volunteering', feature: true,
    title: 'Founder & Leader · GDSC EELU Beni Suef', when: 'Aug 2023 – Sep 2024',
    headline: '0 → 1,400+',
    body: 'Founded the chapter and scaled it to the #1 GDSC chapter in the MENA region in a single season, growing it to more than 1,400 members.',
    facts: [
      { value: '73', label: 'core team members I led' },
      { value: '450+', label: 'events hosted as organizer and speaker' },
      { value: '1,200+', label: 'attendees at DevFest On Campus, the first programming event in Beni Suef (nearly 2,000 registrations)' },
      { value: '#1', label: 'in Google’s initiative in MENA, with 700+ people registered' },
    ],
    links: [chapterPage],
  },
  {
    id: 'google-mentor', category: 'work', feature: true,
    headline: 'Selected by Google',
    title: `Google MENA Tech Skills Boost · ${settings.googleRoleTitle}`, when: 'Mar – Jun 2024',
    body: 'Selected by Google as a Regional Tech Mentor for AI and Google Cloud across the MENA region, giving one-on-one technical guidance to student developers on AI tools, APIs and cloud development.',
  },
  {
    id: 'gdg-wtm', category: 'volunteering',
    title: 'Leader · Google GDG / WTM Beni Suef', when: 'Sep 2024 – Dec 2025',
    body: 'Led the Google Developer Groups and Women Techmakers community in Beni Suef.',
  },
  {
    id: 'ndtc', category: 'volunteering',
    title: 'Ambassador · National Digital Transformation Center', when: 'Apr 2024 – Dec 2025',
    body: 'Ambassador for the National Digital Transformation Center.',
  },
  {
    id: 'ecpc', category: 'achievement',
    title: 'ECPC · 4th place, EELU University', when: '2024',
    body: 'Egyptian Collegiate Programming Contest: ranked 4th at the university level among 100+ teams.',
    photoNote: '4th of 100+ teams at the university level ✶',
  },
];
