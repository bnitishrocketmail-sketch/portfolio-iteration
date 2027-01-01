import type { Case } from './types';

const A = '/cases/yesmadam'; /* public/cases/yesmadam: screens, the journey map and the decisions' details, exported from his Figma file */

/* The first qualifying assignment's page, and the sample of their format (p490; 1 Jan 2027, Nitish: "create a format of
   presenting them. The same format is going to be used for other projects as well. In the assignment section"). The
   skeleton he was shown, in this order: the header's facts (the company is the card's client; role applied for, when, time given), the brief, how
   he read the problem, who it is for, the flow, key decisions, what he would measure, what comes next. Every word is
   from his own case page in Figma (file crKisnAJqojPaBdeRN7yOQ, "Final Presentation"), set in 04's type and blocks.
   Left out on purpose: the names and family details of the parents he interviewed (his page names them; a public page
   should not without his say), and any result of the hiring round (his rule for all of these). Not in yet: his "Outside
   the app" notifications, the feature map, the secondary-research screens, a link to the Figma file. */
export const yesmadam: Case = {
  id: 'yesmadam-babysitter',
  title: 'Babysitter at home',
  sub: 'A simple, trustworthy way for parents to discover, evaluate and book a babysitter in the YesMadam app.',
  chips: ['Qualifying assignment', 'Booking flow', 'Trust'],
  facts: [
    { k: 'Role applied for', v: 'Senior Product Designer' },
    { k: 'When', v: 'December 2026' },
    { k: 'Time given', v: '3 days' },
  ],
  hero: { k: 'phones', close: true, of: [
    { k: 'media', shape: 'phone', label: 'What do you need: the need, the child’s age and the time on one screen', cap: 'What do you need', src: `${A}/s04.webp` },
    { k: 'media', shape: 'phone', label: 'Review and pay: the first hour free, and a parent can be home at the start', cap: 'Review and pay', src: `${A}/s09.webp` },
    { k: 'media', shape: 'phone', label: 'During the sit: what is done and what is still to come', cap: 'During the sit', src: `${A}/s11.webp` },
  ] },
  sections: [
    {
      id: 'brief', title: 'The brief',
      blocks: [
        { k: 'p', t: ['Design a simple, trustworthy way for parents to ', { b: 'discover, evaluate and book a babysitter' }, ' in the YesMadam app. The brief named one gap: new users convert far less than repeat users.'] },
      ],
    },
    {
      id: 'problem', title: 'How I read the problem',
      blocks: [
        { k: 'p', t: ['Parents need someone they can trust with their child, often at short notice. A first-time parent can’t judge a stranger fast enough, so they fall back on family, move their work or go without.'] },
        { k: 'legend', items: ['Lack of trust', 'Unclear information', 'Deciding quickly', 'New users convert far less'] },
        { k: 'p', t: [{ b: 'How might we' }, ' help a first-time parent feel sure about who is coming, in the time it takes to book, and make the second booking effortless?'] },
        { k: 'h', t: 'Primary research' },
        { k: 'p', t: ['One interview and three calls with parents in Delhi NCR, before any screen was drawn.'] },
        { k: 'ul', items: [
          ['The child has to accept the sitter, not just the parent'],
          ['Food leads the handover and the reassurance'],
          ['Family background and a known reference come before any certificate'],
          ['Parents judge by watching in the first days'],
          ['For families who hire, reliability is the real pain'],
        ] },
        { k: 'p', t: [{ b: 'What surprised us:' }, ' nobody we spoke to had ever used an app or an agency for childcare.'] },
        { k: 'h', t: 'Secondary research' },
        { k: 'p', t: ['Eight products, reviewed screen by screen, for what to confirm, adapt and leave out.'] },
        { k: 'cols', of: [
          { h: 'Confirmed what we had', p: [], ul: [['Three needs on one screen'], ['A video call before choosing'], ['Verification on every card'], ['A child profile, filled once'], ['Try first, then a plan']] },
          { h: 'Adapted', p: [], ul: [['A launch sheet for a new service'], ['My Bookings: Upcoming and Previous'], ['Verification as picture cards'], ['“YM” badge, after Urban Company’s “UC”']] },
          { h: 'Left out', p: [], ul: [['Countdown timers on offers'], ['WhatsApp as the main channel'], ['A caregiver the parent can’t choose'], ['Fixed 3, 6 or 9-hour slots']] },
        ] },
      ],
    },
    {
      id: 'who', title: 'Who it is for',
      blocks: [
        { k: 'p', t: ['A real household from one of the calls, not an invented persona.'] },
        { k: 'cols', of: [
          { h: 'Basics', p: [], ul: [['Working parents in Noida'], ['Daughter of about two'], ['No grandparent nearby']] },
          { h: 'Situations', p: [], ul: [['Right now: daycare shut, a meeting in two hours'], ['Planned: a few hours for an appointment'], ['Regular: three afternoons a week']] },
          { h: 'Worries', p: [], ul: [['A stranger alone with her child'], ['Will the child accept her?'], ['Will she turn up?']] },
          { h: 'Today', p: [], ul: [['Hires through the society guard'], ['Five or six nannies in a year'], ['Never used an app for this']] },
        ] },
      ],
    },
    {
      id: 'flow', title: 'The flow',
      blocks: [
        { k: 'p', t: ['One flow for a first-time parent. A repeat parent joins it at the fifth stage.'] },
        { k: 'figure', width: 'wide', of: { k: 'media', shape: 'image', ratio: '2400 / 1880', label: 'The user journey map: the parent’s question, feeling and what helps at each stage, from discover to book again', cap: 'User journey map', src: `${A}/journey.webp` } },
        { k: 'flow', steps: [
          { title: 'Discover', text: [{ k: 'p', t: ['A new service has to be noticed by someone who came for a facial.'] }], media: [
            { k: 'media', shape: 'phone', label: 'App open, new user: the launch sheet', cap: 'Launch sheet: shown once, on a new user’s first open', src: `${A}/s01.webp` },
            { k: 'media', shape: 'phone', label: 'Home: the babysitter slot', cap: 'A permanent slot: stays on Home after the sheet', src: `${A}/s02.webp` },
          ] },
          { title: 'Evaluate', text: [{ k: 'p', t: ['Enough to say yes to a stranger, without a wall of text.'] }], media: [
            { k: 'media', shape: 'phone', label: 'What do you need', cap: 'The need, age and time on one screen', src: `${A}/s04.webp` },
            { k: 'media', shape: 'phone', label: 'The video call sheet', cap: 'Video call: now or later, with questions to ask', src: `${A}/s07.webp` },
          ] },
          { title: 'Book and hand over', text: [{ k: 'p', t: ['Lower the cost of trying, and tell the sitter what matters.'] }], media: [
            { k: 'media', shape: 'phone', label: 'Booking: review and pay', cap: 'First hour free. A parent can be home at the start', src: `${A}/s09.webp` },
          ] },
          { title: 'The sit', text: [{ k: 'p', t: ['Updates about the child, never the sitter’s chores.'] }], media: [
            { k: 'media', shape: 'phone', label: 'During the sit', cap: 'What is done, and what is still to come', src: `${A}/s11.webp` },
          ] },
          { title: 'Book again', text: [{ k: 'p', t: ['The repeat parent’s path. It rejoins the flow at the sit.'] }], media: [
            { k: 'media', shape: 'phone', label: 'Book again: confirm in one tap', cap: 'Same sitter, hours and care notes', src: `${A}/s16.webp` },
          ] },
        ] },
      ],
    },
    {
      id: 'decisions', title: 'Key decisions',
      blocks: [
        { k: 'p', t: ['Six choices that shaped the flow, and why.'] },
        { k: 'successes', of: [
          ['One booking flow for every need', 'Right now, planned and regular share the same steps.', 'The three needs as one choice at the top of the booking flow'],
          ['First hour free on a first booking', 'It removes the cost of trying. Once per family.', 'The receipt: first hour free on a first booking'],
          ['Being home at the start is a tip', 'The child settles faster. The parent decides.', 'A switch: a parent will be home at the start'],
          ['Tips look the same everywhere', 'One yellow format: why these three, questions to ask, being home.', 'A tip in its yellow format: why these three sitters'],
          ['Updates are about the child', 'A photo and what is done, never the sitter’s chores.', 'An update: ate lunch, with a photo'],
          ['A repeat parent skips ahead', 'Confirm in one tap. A backup if she is busy.', 'The repeat booking’s bar: the price and Confirm'],
        ].map(([h, why, label], i) => ({ top: true, chip: `0${i + 1}`, h, p: [why], m: { k: 'media' as const, shape: 'image' as const, ratio: '496 / 123', label, src: `${A}/decision-${i + 1}.webp` } })) },
      ],
    },
    {
      id: 'measure', title: 'What I would measure',
      blocks: [
        { k: 'p', t: ['The brief’s gap: new users convert far less than repeat users.'] },
        { k: 'cols', of: [
          { h: 'First-booking conversion', p: ['New users against repeat users, before and after launch.'] },
          { h: 'Drop-off before paying', p: ['Where new users leave: shortlist, profile or payment.'] },
          { h: 'Second booking in 30 days', p: ['How many free first hours turn into a paid second sit.'] },
          { h: 'Video calls per first booking', p: ['Whether a call lifts conversion enough to keep.'] },
        ] },
        { k: 'p', t: [{ b: 'The cost to watch:' }, ' one free hour of sitter pay for every new family.'] },
      ],
    },
    {
      id: 'next', title: 'What comes next',
      blocks: [
        { k: 'p', t: ['Kept out of version 1 on purpose.'] },
        { k: 'cols', of: [
          { h: 'Three kinds of care', p: ['Babysitter, Japa nanny and a Governess, offered from the same entry. A Governess engages and speaks English. She is not a tutor.'] },
          { h: 'A plan for regular hours', p: ['Offered after a good first sit, like the 3-visit packs at Snabbit, Pronto and InstaHelp.'] },
          { h: 'An AI helper', p: ['Suggests the questions to ask and child-card notes by age, and turns the sitter’s voice note into the update.'] },
          { h: 'Version 2: AI-assisted booking', p: ['Describe the need in one line. The flow fills itself in.'] },
        ] },
      ],
    },
  ],
};
