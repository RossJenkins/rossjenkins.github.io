// All site content lives here. Edit this file; the components just render it.

export type Link = { label: string; href: string }

export type Role = {
  title: string
  company: string
  companyUrl?: string
  dates: string
  current?: boolean
  highlights: string[]
  links?: Link[]
}

export const profile = {
  name: 'Ross Jenkins',
  greeting: 'Hi, I\'m Ross 👋',
  // Filename of a square photo in /public. Set to '' to show the placeholder instead.
  avatar: 'me.jpg',
  // Slug of a pixel-art version in src/covers.ts (generated from the photo by
  // scripts/build-covers.mjs). Set to '' to show the photo itself.
  avatarArt: 'me',
  role: 'Design system engineer, based in Belfast',
  summary:
    'I\'m an engineer with 7+ years of product and design system experience who loves to work end to end. I can collaborate to shape a UX, build it, ship it and iterate. I care about visual craft, accessibility, and building components that help my teammates ship consistent, polished interfaces.',
};

export const about = [
  'Here\'s a little more about what I like to get up to outside of work!',
  'I played rugby from I was a kid right up until the end of last season, I\'m an Ulsterman and I make sure to get to the Six Nations every year. CrossFit has since stepped in to fill a gap, making sure I still get some training in.',
  'I\'m big on coffee. Filter is my go-to, but I\'ve got an espresso setup at home too of course - latte art is very much a work in progress. I love drinking locally roasted coffee, as well as seeking out great specialty roasters from around Europe.',
  'Food is probably my biggest passion. I love to cook, and I\'m always on the hunt for new restaurants, both at home and away. When I travel, I\'ll plan my whole itinerary around what my wife & I are excited to eat, and I\'m always happy to share recommendations. Recent trips include honeymooning through Italy, skiing in Avoriaz and exploring Japan, and next up is San Sebastián in May.',
  'When I\'m winding down, you\'ll probably find me playing GTA at the moment, along with everyone else.',
];

export const experience = [
  {
    title: 'Lead Design System Engineer',
    company: 'Whitespace',
    companyUrl: 'https://white.space',
    dates: 'Sept 2026 – Present',
    current: true,
    highlights: [
      'Building out Whitespace\'s design system implementation for its Collective platform, including toolchains for token management and agentic development. Enabling product engineers, solutions engineers and customers to build applications on the platform that are consistent and accessible.',
      'Took ownership of the frontend monorepo and cut build times from ~30 mins to ~10 mins, while adding automated accessibility and visual regression testing.',
    ],
  },
  {
    title: 'Development Team Lead',
    company: 'Gearset',
    companyUrl: 'https://gearset.com',
    dates: 'Feb 2025 – Aug 2026',
    highlights: [
      'Led a team of 5 engineers, working with product and engineering management to set our roadmap and deliver workflow improvements for large, strategic customers, including Gitflow support in Pipelines.',
      'Turned user feedback into a Markdown editor for deployment steps in Pipelines, built from design system primitives, then iterated with in-editor help and native file uploads.',
      'Developed the React component library implementing Gearset\'s design system, adopted across an ~90 person engineering organisation.',
      'Migrated Gearset from a legacy client-side router to React Router v7 across ~200 application routes.',
      'Scaled the team through the internship programme and coaching: 3 promotions and 9 interns hired, several returning as graduates.',
      'Represented Gearset at Dreamforce, talking to existing and prospective customers.',
    ],
  },
  {
    title: 'Software Engineer',
    company: 'Gearset',
    companyUrl: 'https://gearset.com',
    dates: 'Aug 2022 – Feb 2025',
    highlights: [
      'Integrated SAML SSO into the product with a focus on intuitive, accessible configuration, unblocking a critical security requirement for enterprise customers.',
      'Delivered a bespoke merge conflict resolution product so users can resolve conflicts without leaving Gearset.',
      'Mentored new engineers from their first commit onwards.',
    ],
    links: [{ label: 'Talk: the Redux Redux (NIDC)', href: 'https://www.youtube.com/watch?v=OIC7m-X77Hw' }],
  },
  {
    title: 'Software Engineer II',
    company: 'Instil',
    companyUrl: 'https://instil.co',
    dates: 'Jan 2020 – Aug 2022',
    highlights: [
      'Implemented the design system for a client\'s car insurance platform and built its quotation flow, with a clear, accessible information architecture across a multi-stage form.',
      'Added Apple Pay and Google Pay to the checkout flow for a modern experience across web and mobile.',
      'Contributed several articles to Instil\'s blog, including guides to React Hooks and to the const assertion in TypeScript.'
    ],
    links: [{ label: 'Using const assertions for fun and profit', href: 'https://instil.co/blog/using-typescript-const-assertions-for-fun-and-profit' }],
  },
  {
    title: 'Graduate Software Engineer',
    company: 'AquaQ Analytics',
    companyUrl: 'https://dataintellect.com',
    dates: 'Jul 2019 – Jan 2020',
    highlights: [
      'Learnt the ropes of React and Redux, and gained Java certification.', 
      'Automated KYC rule compliance checks for an investment banking client.'
    ],
  },
  {
    title: 'Intern Software Engineer',
    company: 'JPMorgan Chase & Co.',
    companyUrl: 'https://www.jpmorganchase.com',
    dates: 'Jun 2018 – Aug 2018',
    highlights: ['Introduced to the software development lifecycle of a large-scale organisation, contrinuted to a migration from an on-premise mainframe to JPMC\'s private-cloud.'],
  },
] as const satisfies Role[];

// "Now" players under About me. Each player is one slide in the carousel and steps through its
// items. `meter.value` is 0–1 and fills the bar; `left`/`right` are the labels either side of it.
export type NowItem = {
  title: string
  subtitle: string
  detail?: string
  /** Slug of a pixelated cover in src/covers.ts (see scripts/build-covers.mjs). Omit for a generated pattern. */
  cover?: string
  /** Short tags shown on the player's bottom row, e.g. tasting notes for a coffee. */
  notes?: string[]
  /** Omit to hide the meter for that item. */
  meter?: { value: number; left?: string; right?: string }
  /**
   * Track length as 'm:ss'. When set, the meter becomes a live playhead: it starts somewhere
   * random on page load, ticks up each second, and moves to the next item when it ends.
   */
  duration?: string
}

export type NowPlayer = {
  id: string
  /** Shown in the panel's border and the status-bar tab. */
  label: string
  icon: string
  meterLabel: string
  items: NowItem[]
}

export const now: NowPlayer[] = [
  {
    id: 'playing',
    label: 'playing',
    icon: '🎮',
    meterLabel: 'progress',
    items: [
      { title: 'GTA VI', cover: 'gta-vi', subtitle: 'Rockstar North', meter: { value: 0.7, right: '70%' } },
      { title: 'Spider-Man: Remastered', cover: 'spider-man-remastered', subtitle: 'Insomniac Games', meter: { value: 0.6, right: '60%' } },
      { title: 'Hades', cover: 'hades', subtitle: 'Supergiant Games', meter: { value: 0.8, right: '80%' } },
    ],
  },
  {
    id: 'listening',
    label: 'listening',
    icon: '🎧',
    meterLabel: '',
    items: [
      { title: 'Mimesis', cover: 'mimesis', subtitle: 'Fontaines D.C.', detail: 'Dopamine Chamber · 2026', duration: '3:51' },
      { title: 'Acquiesce', cover: 'acquiesce', subtitle: 'Oasis', detail: "(What's the Story) Morning Glory? · 1995", duration: '4:27' },
      { title: 'Comes and Goes', cover: 'comes-and-goes', subtitle: 'KETTAMA', detail: 'Comes and Goes · 2026', duration: '4:22' },
    ],
  },
  {
    id: 'drinking',
    label: 'drinking',
    icon: '☕️',
    meterLabel: 'roast',
    items: [
      {
        title: 'Nyamyumba',
        subtitle: 'Halbstark',
        detail: 'Rwanda · Washed',
        // Placeholder notes typical of a light-medium washed Rwandan; swap for the bag's own.
        notes: ['redcurrant', 'black tea', 'orange'],
      },
    ],
  },
];

// Rendered as a TypeScript discriminated union. `kind` is the discriminant; `type` is the
// interface name shown in the code block. Rule of thumb: frontend/backend are what ships in the
// product; testing/tooling are what you build, test and design with.
export const skills: { kind: string; type: string; items: string[] }[] = [
  {
    kind: 'frontend',
    type: 'Frontend',
    items: ['TypeScript', 'React', 'Vue', 'Next.js', 'React Router', 'Redux Toolkit', 'Radix UI', 'Tailwind CSS', 'CSS Modules', 'SCSS'],
  },
  { kind: 'backend', type: 'Backend', items: ['C#', '.NET', 'Node.js', 'GraphQL', 'PostgreSQL', 'AWS'] },
  { kind: 'testing', type: 'Testing', items: ['Vitest', 'Jest', 'React Testing Library', 'Playwright', 'Cypress'] },
  { kind: 'tooling', type: 'Tooling', items: ['Storybook', 'Terrazzo', 'Figma', 'Claude Code', 'Docker', 'Webpack', 'Vite'] },
];

export const education = {
  degree: 'BSc (Hons) Computer Science',
  school: 'The University of Edinburgh',
  schoolUrl: 'https://www.ed.ac.uk',
  dates: 'Sept 2015 – July 2019',
  highlights: [
    'Completed courses on a range of Computer Science fundamentals, from algorithms and data structures to computer security and database design.',
    'Got my first taste of building out a UI during a 3rd Year project to build a location-based game on Android called Songle, where you would walk around campus picking up lyrics of a song to guess the title of.',
    'Achieved a first in my final-year dissertation, where I discussed algorithmic bias and methods for mitigating it.'
  ],
  // Set `url` to link your dissertation; until then the title shows as plain text.
  dissertation: { title: 'Tackling Algorithmic Bias', url: 'honours-project.pdf' },
};

export const links = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/rossjenkinsdev/' },
  { label: 'GitHub', href: 'https://github.com/rossjenkins' },
] as const satisfies Link[];
