import { FITBIT } from '../../../constants/fitbitMedia'
import type { CaseScreen, Project } from './data'

/**
 * The rep counter side project, which began as a wider Fitbit redesign.
 *
 * In its own file because the screens carry their design notes with them. It
 * is a personal project: nothing here shipped, so nothing here claims a result.
 * The phone app it started from became Google Health in May 2026, so those
 * screens sit on one dated card at the end.
 */

const PHONE = 780 / 1688
const WATCH = 1

const dashboard: CaseScreen = {
  name: 'Dashboard',
  src: FITBIT.dashboard,
  ratio: PHONE,
  alt: 'Dashboard with a readiness score of 88, daily steps, heart rate, sleep and weekly trends',
  notes: [
    'Readiness comes first. One number answers “should I push today?” and the line under it turns the score into advice.',
    'Steps, heart rate and sleep share one card layout: label, trend, big number, progress.',
    'Four tabs replace the scattered menus: Dashboard, Coach, Diet, Settings.',
  ],
}

const coachHub: CaseScreen = {
  name: 'Coach Hub',
  src: FITBIT.coachHub,
  ratio: PHONE,
  alt: 'Coach Hub with search, filters, a featured workout, training plans and trainers to follow',
  notes: [
    'Search sits at the top. Before, the only option was to scroll and hope.',
    'Duration, intensity and trainer filters are one tap away.',
    'Plans show how far along you are, so you resume instead of searching again.',
  ],
}

const watchCounting: CaseScreen = {
  name: 'Counting a set',
  src: FITBIT.watchCounting,
  live: 'count',
  ratio: WATCH,
  alt: 'Watch face counting rep 3 of 5, with a ring filling around the edge and a heart rate of 132',
  notes: [
    'The ring fills with each rep. The count is the only thing to read mid-set.',
    '“Auto” says the reps are being detected from the wrist.',
  ],
}

const legDay: CaseScreen = {
  name: 'Leg day',
  src: FITBIT.watchLegDay,
  live: 'choose',
  ratio: WATCH,
  alt: 'Watch face for leg press: the wrist signal is flat, with a choice of Pace me or I’ll count',
  notes: [
    'The watch says when it can’t count, before the set rather than after it.',
    'Pace me turns the count around: the watch buzzes, you lift, and the buzzes are the reps.',
    'I’ll count is there for anyone who’d rather keep their own tempo.',
    'I dropped an earlier idea, counting from a phone in your pocket. It needs a phone, a pocket and the right clothes.',
  ],
}

export const FITBIT_PROJECT: Project = {
  slug: 'fitbit',
  company: 'Rep counter',
  when: 'Side project',
  role: 'Product designer',
  tint: 'fitbit',
  headline: 'I designed a watch that counts your reps, and says so when it can’t.',
  shortTitle: 'A watch that counts your reps',
  tags: ['Side project', 'Wear OS', 'Interaction design', 'Prototype'],
  screenshot: {
    src: FITBIT.cover,
    alt: 'Three watches: choosing how to count a leg press, counting a set, and a new PR badge',
  },
  short: {
    problem: 'My watch knew my heart rate, but I still reached for my phone after every set to write down what I’d lifted.',
    did: 'Designed a rep counter for the wrist, from picking a session to earning a PR, including leg day and what happens when the count goes wrong.',
    changed: 'Nothing shipped. It is a personal project, not affiliated with Fitbit or Google.',
  },
  caseStudy: {
    // The gap; getting started and counting; leg day and review; what goes wrong
    scenes: [1, 2, 2, 1],
    layout: 'story',
    product: 'A concept for counting strength training reps on a Wear OS watch.',
    details: [
      { value: 'Wear OS', label: 'surface' },
      { value: 'Personal project, just me', label: 'team' },
    ],
    story: [],
    impact: [
      { figure: '3', title: 'Ways to count', body: 'By the watch, to a pace, or by you' },
      { figure: '4', title: 'Things that go wrong', body: 'Each with one way out that keeps the set' },
    ],
    headline: 'You lift. The watch counts, and says so when it can’t.',
    cover: {
      note: 'A side project for Wear OS. Not affiliated with Fitbit or Google. The watch works, so try it.',
      screens: [watchCounting, legDay],
    },
    slides: [
      {
        label: 'The gap',
        theme: 'Problem',
        title: 'Every set ended with my phone in my hand',
        body: 'Counting, remembering and typing all land in the one minute you’re meant to be resting.',
        visual: {
          kind: 'compare',
          columns: ['By hand', 'On the wrist'],
          rows: [
            { label: 'Before', before: 'Look up last time', after: 'Already filled in' },
            { label: 'During', before: 'Count in your head', after: 'The ring fills' },
            { label: 'After', before: 'Unlock, find it, type', after: 'Check, tap once' },
            { label: 'Resting', before: 'Set a timer', after: 'Tap Start rest' },
          ],
          outcome: { label: 'Your job', before: 'Lift and log', after: 'Lift' },
          legend: 'What the watch takes over',
        },
      },
      {
        label: 'Set up',
        theme: 'Design',
        title: 'Three taps from locker to first rep',
        body: 'Pick a session, pick an exercise, check the weight.',
        screens: [
          {
            name: 'Before the first set',
            src: FITBIT.watchPicker,
            live: 'picker',
            ratio: WATCH,
            alt: 'Watch face offering today’s session, Strength A, or a new session',
            tour: {
              steps: [
                {
                  face: 'picker',
                  title: 'Session',
                  direction: 'Tap Strength A, or build your own with New session.',
                },
                {
                  face: 'list',
                  title: 'Exercise',
                  direction: 'Scroll the list, then tap the one you’re starting with.',
                },
                {
                  face: 'weight',
                  title: 'Weight and reps',
                  direction: 'Scroll or use the arrows to change a number, then tap Start set.',
                },
              ],
            },
            notes: [
              'Today’s planned session is one tap to start.',
              'Each exercise carries its sets, reps and weight, so there is nothing to open.',
              'Last session’s numbers are filled in already. The crown nudges either one.',
            ],
          },
        ],
      },
      {
        label: 'Count',
        title: 'One set, from first rep to rest',
        body: 'The watch counts from the motion of your wrist, and you can always correct it.',
        screens: [
          {
            ...watchCounting,
            name: 'One full set',
            tour: {
              steps: [
                {
                  face: 'count',
                  title: 'Counting',
                  direction: 'Reps count themselves. Tap the watch to finish early.',
                },
                {
                  face: 'complete',
                  title: 'Set complete',
                  direction: 'It buzzes when you’re done. Fix the count with − and +, then tap Looks right.',
                },
                {
                  face: 'recap',
                  title: 'Set summary',
                  direction: 'Reps against your target, and the weight you moved. Tap Next.',
                },
                {
                  face: 'vitals',
                  title: 'Pulse and breathing',
                  direction: 'A quick look at how hard that was. Tap Start rest when you’re ready.',
                },
                {
                  face: 'rest',
                  title: 'Rest',
                  direction: 'The ring empties as you recover. Tap Skip rest for the next set.',
                },
              ],
            },
            notes: [
              'Mid-set, the count is the only thing to read. The ring fills with each rep.',
              'A buzz and a tick confirm the set before you look down, then you can correct it.',
              'The summary answers the first question after a set: did I hit my reps?',
              'Pulse and breathing appear while they still mean something.',
              'Rest starts when you say so, not the moment the set ends.',
            ],
          },
        ],
      },
      {
        label: 'Leg day',
        title: 'Your wrist doesn’t do leg press',
        body: 'Even Garmin’s manual warns that leg exercises may not be counted. So the watch tells you, and offers two other ways.',
        screens: [
          {
            ...legDay,
            live: 'squat',
            tour: {
              steps: [
                {
                  face: 'squat',
                  title: 'Squat: the watch counts',
                  direction: 'Your wrist travels with the bar, so nothing changes. Tap Start set.',
                },
                {
                  face: 'choose',
                  title: 'Leg press: your wrist stays still',
                  direction: 'The watch can’t feel the reps, so it asks. Tap either one.',
                },
                {
                  face: 'pace',
                  title: 'Pace me',
                  direction: 'One buzz, one rep. Tap the watch if you stop early.',
                },
                {
                  face: 'timed',
                  title: 'I’ll count',
                  direction: 'It times the set. Tap Done, then check the number.',
                },
              ],
            },
          },
        ],
      },
      {
        label: 'Review',
        title: 'A PR should feel like something',
        body: 'See every set you did, then stop for the one worth celebrating.',
        screens: [
          {
            name: 'After the last set',
            src: FITBIT.watchLog,
            live: 'log',
            ratio: WATCH,
            alt: 'Watch face listing four bench press sets, with a PR flagged on set 3',
            tour: {
              steps: [
                {
                  face: 'log',
                  title: 'Your sets',
                  direction: 'Scroll the list to find the set marked PR, then tap Finish.',
                },
                {
                  face: 'summary',
                  title: 'Summary',
                  direction: 'Two numbers and one button. Tap 1 new PR.',
                },
                {
                  face: 'pr',
                  title: 'New PR',
                  direction: 'You earned a badge. Tap it to spin it again.',
                },
              ],
            },
            notes: [
              'The newest set is highlighted. A PR is flagged on the set that earned it.',
              'The summary keeps to sets and average heart rate.',
              'The PR is the closing moment, so it gets the only big celebration.',
            ],
          },
        ],
      },
      {
        label: 'Edge cases',
        title: 'When it goes wrong, you don’t lose the set',
        body: 'Straps slip, reps get cut short and phones get left in lockers.',
        screens: [
          {
            name: 'When it goes wrong',
            src: FITBIT.watchWristLost,
            live: 'lost',
            ratio: WATCH,
            alt: 'Watch face in amber with the count paused at 3 and a Confirm 3 button',
            tour: {
              problems: true,
              steps: [
                {
                  face: 'lost',
                  title: 'The strap slips',
                  direction: 'The count freezes instead of resetting. Tap Confirm 3 to carry on.',
                },
                {
                  face: 'unsure',
                  title: 'A rep is cut short',
                  direction: 'The watch asks instead of guessing. Tap 4 or 5.',
                },
                {
                  face: 'offline',
                  title: 'The phone is out of range',
                  direction: 'Sets stay on the watch and sync later. Tap Keep going.',
                },
                {
                  face: 'battery',
                  title: 'The battery is nearly flat',
                  direction: 'Heart rate goes before the count does. Tap Save power.',
                },
              ],
            },
            notes: [
              'Amber means something needs you. Nothing here is red, because nothing is lost.',
              'Each problem has one clear way out, big enough to hit mid-workout.',
              'The rep count is protected first. Heart rate and syncing can wait.',
            ],
          },
        ],
      },
      {
        label: 'What I’d test',
        theme: 'Reflection',
        title: 'What I’d want to know before building it',
        body: 'This is a prototype built on guesses. These are the ones that could sink it.',
        visual: {
          kind: 'matrix',
          columns: ['The guess', 'How I’d test it', 'If I’m wrong'],
          rows: [
            {
              cells: [
                'One rep out is fine if it’s easy to fix',
                'Miscount on purpose and see who gives up',
                'Confirm every set',
              ],
            },
            {
              cells: [
                'People can lift to a buzz',
                'Compare paced and free sets, close to failure',
                'I’ll count becomes the default',
              ],
            },
            {
              cells: [
                'People stop counting in their heads',
                'Ask for their own number after each set',
                'It hasn’t saved any effort',
              ],
            },
          ],
        },
      },
      {
        label: 'Earlier work',
        title: 'It started as a redesign of the whole app',
        body: 'These screens are out of date. They redesign the Fitbit phone app, which became Google Health in May 2026 with new tabs and its own coach.',
        screens: [
          dashboard,
          coachHub,
          {
            name: 'Diet',
            src: FITBIT.diet,
            ratio: PHONE,
            alt: 'Diet screen with 1,300 of 2,500 kcal eaten, macros and four meals',
            notes: [
              'Eaten and remaining share one bar: solid is eaten, hatched is what’s left.',
              'Macro colours never change: protein purple, carbs teal, fats amber.',
              'The unlogged meal gets the filled button, so the next step is obvious.',
            ],
          },
          {
            name: 'Settings',
            src: FITBIT.settings,
            ratio: PHONE,
            alt: 'Settings with strength defaults: 4 by 5 sets, auto-detect reps on, two minute rest',
            notes: ['Set your sets, reps and rest once. The watch uses them for every session.'],
          },
        ],
      },
    ],
  },
}
