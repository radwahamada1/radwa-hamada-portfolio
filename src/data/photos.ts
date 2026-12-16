/**
 * Event photos, keyed by field-note id. Each event's gallery effect is chosen with Radwa first.
 * To add one: put the file in /public/photos/<event>/ and list it here with real alt text.
 */
export interface EventPhoto {
  src: string; alt: string; caption?: string;
  /** one-word story step, for the story-in-arrows effect */
  step?: string;
  /** scatter layout, in % of the board: left, top, width, rotation (deg) */
  x?: number; y?: number; w?: number; r?: number;
  /** intrinsic size, so the browser reserves space */
  width?: number; height?: number;
}

export type GalleryEffect = 'scatter' | 'flip' | 'develop' | 'casefile' | 'story';

export const eventGallery: Record<string, { effect: GalleryEffect; photos: EventPhoto[] }> = {
  'gdsc-global': {
    effect: 'scatter',
    photos: [
      { src: '/photos/gdsc-global/dsc-mena-2024.webp', alt: 'Radwa smiling in front of the DSC MENA 2024 “The Age of AI” wall', caption: 'DSC MENA 2024', x: 3, y: 7, w: 23, r: -6, width: 960, height: 1280 },
      { src: '/photos/gdsc-global/highlights.webp', alt: 'Slide: GDSC Egyptian E-Learning University Beni Suef season highlights', caption: 'our season', x: 29, y: 2, w: 41, r: 3.5, width: 1440, height: 810 },
      { src: '/photos/gdsc-global/agenda.webp', alt: 'Slide: ceremony agenda introducing the recognized GDSC chapter leads', caption: 'the ceremony', x: 25, y: 51, w: 33, r: -4, width: 1440, height: 810 },
      { src: '/photos/gdsc-global/experience.webp', alt: 'Slide: my GDSC EELU Beni Suef experience and what I learned as a lead', caption: 'what I learned', x: 59, y: 44, w: 38, r: 4.5, width: 1440, height: 810 },
    ],
  },
  'gdsc-eelu': {
    effect: 'story',
    photos: [
      { src: '/photos/gdsc-eelu/lead-card.webp', alt: 'Google Developer Student Clubs card congratulating Radwa on becoming a GDSC Lead for 2023–2024', caption: 'you’re a lead ✶', step: 'accepted', width: 1016, height: 1100 },
      { src: '/photos/gdsc-eelu/welcome-kit.webp', alt: 'GDSC welcome kit: backpack, laptop sleeve, T-shirt, stickers and the welcome card in a box', caption: 'the welcome kit', step: 'equipped', width: 1100, height: 825 },
      { src: '/photos/gdsc-eelu/team.webp', alt: 'The GDSC EELU Beni Suef team posing together outdoors under fairy lights', caption: 'the team ✶', step: 'built', width: 1080, height: 1080 },
    ],
  },
  'google-mentor': {
    effect: 'casefile',
    photos: [
      { src: '/photos/google-mentor/poster.webp', alt: 'GDSC EELU Beni Suef poster, styled as a case file, announcing Radwa as Google Initiative Boost Mentor', caption: 'the announcement', width: 1080, height: 1080 },
      { src: '/photos/google-mentor/email.webp', alt: 'Acceptance email: selected as a Tech Mentor for the MENA Tech Skills Boost Initiative', caption: 'the acceptance email', width: 720, height: 488 },
    ],
  },
  'ecpc': {
    effect: 'develop',
    photos: [
      { src: '/photos/ecpc/ecpc.webp', alt: 'Radwa smiling at ECPC 2024, wearing the contest shirt and lanyard', caption: 'ECPC 2024 ✶', width: 960, height: 1280 },
      { src: '/photos/ecpc/group.webp', alt: 'A large group of ECPC 2024 participants in black contest shirts posing on a lawn at night, holding phone lights and balloons', caption: 'the ECPC crowd ✶', width: 1280, height: 960 },
    ],
  },
  'huawei': {
    effect: 'flip',
    photos: [
      { src: '/photos/huawei/trophy.webp', alt: 'Radwa holding the trophy in front of the ICT Competition Winners wall', caption: 'ICT Competition winners', width: 960, height: 1280 },
      { src: '/photos/huawei/portrait.webp', alt: 'Radwa smiling outdoors in a cream jacket and brown scarf', caption: '2× Platinum ✶', width: 941, height: 1672 },
    ],
  },
};

/** First photo per event (used by the path-graph pop-out). */
export const eventPhotos: Record<string, EventPhoto[]> = Object.fromEntries(
  Object.entries(eventGallery).map(([k, v]) => [k, v.photos]),
);
