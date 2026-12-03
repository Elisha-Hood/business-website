/* The two real projects, shared by all three concepts. Facts come from the case-study pages; nothing is added here. */
window.PROJECTS = {
  if: {
    name: 'Impressive Finishes',
    kind: 'Redesign',
    url: 'impressivefinishes.com',
    story: '../../impressive-finishes.html',
    beforeLabel: 'Old site',
    afterLabel: 'New site',
    before: { d: '../../assets/work/if-before-desktop-1440x900.webp', m: '../../assets/work/if-before-mobile-390x844@2x.webp' },
    after: { d: '../../assets/work/if-live-home-desktop-1600.webp', m: '../../assets/work/if-live-home-mobile-390x844@2x.webp' },
    about: 'A family painting company in North Metro Atlanta, in business since 1990, with a website that undersold them.',
    changes: [
      { x: 73, before: 'No phone number on the first screen', after: 'Phone number and “Free Estimate” in the header' },
      { x: 30, before: 'Headline in a see-through panel over a photo', after: 'Says what they do, where, and since when' },
      { x: 46, before: '“Fully Liscensed & Insured,” misspelled, mid-paragraph', after: 'Credentials in a strip you can scan' },
    ],
  },
  pg: {
    name: 'ProGlide Academy',
    kind: 'New build',
    url: 'ProGlide Academy',
    story: '../../proglide-academy.html',
    beforeLabel: 'Sketch',
    afterLabel: 'Built',
    before: { d: '../../assets/work/pg-plan-desktop.svg', m: '../../assets/work/pg-plan-mobile.svg' },
    after: { d: '../../assets/work/pg-desktop-1440x900.webp', m: '../../assets/work/pg-mobile-390x844@2x.webp' },
    about: 'An FAA Part 107 course taught by a working commercial drone pilot, with no website at all. The sketch is an illustration of the layout, made for this page.',
    changes: [
      { x: 66, before: 'Open on the instructor’s own footage', after: 'His showreel plays behind a viewfinder overlay' },
      { x: 22, before: 'One line a student will remember', after: '“Earn your wings. Fly for a living.”' },
      { x: 11, before: 'Details that fit the subject', after: 'Flight readouts and a scroll altimeter to 400 ft' },
    ],
  },
};
