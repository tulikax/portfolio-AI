import { SUBSTACK_URL } from '../../../constants/currently'
import assetFirst from '../../../assets/DoorFeed/comp-sets/asset-first.webp'
import openPrompt from '../../../assets/DoorFeed/comp-sets/open-prompt.webp'
import assistantBesideEvidence from '../../../assets/DoorFeed/comp-sets/assistant-beside-evidence.webp'
import { DELOITTE, MID_PLATFORM, OLD_PLATFORM, SIGTECH, posterAt } from '../../../constants/media'
import { CV_PUBLIC_PATH } from '../../../constants/site'
import type { WatchFace } from './case/watch/watchState'
import type { Tour } from './case/watch/WatchTour'
import { FITBIT_PROJECT } from './fitbit'

/**
 * Content for the Pocket stack and Bento board layouts, and for the bento
 * case study pages they link to.
 *
 * Separate from `content.ts` (the quiet layout) and from `data/caseStudies.ts`
 * (the dark site) because the copy is written differently again — outcome-first
 * headlines, a three-part short version, and a Problem/Solution/Result story.
 *
 * ⚠️ Tulika: Brushh is new here — it is in neither of the other two content
 * files, and it is the only project still without a screenshot. Deloitte keeps
 * the existing `deloitte-nlg` slug so its link resolves alongside the quiet
 * layout's case study.
 */

export type CaseStudy = {
  /** One scrolling page around a live watch, in place of the card deck */
  layout?: 'story'
  /**
   * One scrolling page of scenes, in place of the card deck. Each number is how
   * many slides share a scene, with their images pinned beside the text. The
   * first scene opens the page, and the images change sides with every scene.
   * Slides left over follow at full width.
   */
  scenes?: number[]
  product: string
  details: { value: string; label: 'surface' | 'role' | 'team' | 'scope' }[]
  story: { label: 'Problem' | 'Solution' | 'Result'; subtitle: string; body: string }[]
  /** Optional italic note after "Impact" */
  impactNote?: string
  impact: { figure: string; title: string; body: string }[]
  /**
   * The case study deck, card by card. Optional: without it the deck is built
   * from `product`, `story` and `impact`, with `gallery` supplying the images.
   */
  slides?: CaseSlide[]
  /** Images for the derived deck, in card order. A card past the end has none. */
  gallery?: CaseImage[]
  /**
   * Phrases set large where the images would go, in slide order, for a project
   * with no screenshots. Scenes layout only.
   */
  words?: string[]
  /**
   * Replaces the project headline on the case study only, leaving the home
   * page tiles and the short version on the project-wide one.
   */
  headline?: string
  /** A one-screen summary that replaces the opening card, readable without going further */
  summary?: CaseSummary
  /** What the scenes layout opens on, in place of the project's screenshot */
  opening?: { image?: CaseImage; video?: CaseVideo; motion?: CaseMotion; words?: string }
  /** Screens shown on the opening card, beside the headline */
  cover?: { note: string; screens: CaseScreen[] }
}

export type CaseSummary = {
  /** Role, market and team in one line: "Senior Product Designer · UK & France · …" */
  meta: string
  problem: string
  /** Sets the scene after the opening, in the scenes layout. The brief closes the last of these. */
  context: CaseSlide[]
  brief: string
  research: string
  /** What people asked for, each answered by what shipped */
  needs: { quote: string; shipped: string }[]
  results: { figure: string; label: string }[]
  learned: { lead: string; body: string }
}

export type CaseImage = { src: string; alt: string }

export interface CaseMotion {
  kind: 'journey' | 'unitRoll' | 'evidence'
  alt: string
}

/** A silent, looping product clip. Width and height hold its space until it loads. */
export type CaseVideo = CaseImage & { poster: string; width: number; height: number }

/** A product screen that enlarges on click, with the design notes shown beside it */
export type CaseScreen = {
  name: string
  src: string
  alt: string
  /** Width over height; 1 is a watch face */
  ratio: number
  notes: string[]
  /** Runs as a working watch from this face, in place of the image */
  live?: WatchFace
  /** Plays a live screen through these steps, with directions beside it */
  tour?: Tour
}

type CasePhase = { title: string; body: string }

/** A diagram drawn in place of a screenshot, for a card whose point is a structure */
export type CaseVisual =
  | {
      kind: 'people'
      people: (CasePhase & { sketch: 'shortlist' | 'range' | 'scheme' | 'rents' })[]
    }
  | {
      /** A job split between two places; `exit` is how it gets from one to the other */
      kind: 'handover'
      inside: { place: string; steps: CasePhase[]; sum: string }
      outside: { place: string; steps: CasePhase[]; sum: string }
      exit: string
    }
  | {
      /** Before and after, row by row; `after` is the column that gets highlighted */
      kind: 'compare'
      columns: [before: string, after: string]
      rows: { label: string; before: string; after: string }[]
      /** The closing row, set larger: what the comparison adds up to */
      outcome: { label: string; before: string; after: string }
      audience?: { label: string; people: { title: string; body: string }[] }
      legend: string
      note?: string
    }
  | {
      kind: 'flow'
      today: { caption: string; steps: CasePhase[] }
      designed: {
        caption: string
        launch: CasePhase & { checks: { label: string; status: 'ready' | 'running' | 'failed' }[] }
        review: CasePhase & { quote: string }
        refine: CasePhase
        output: CasePhase
        yes: string
        no: string
        loop: string
      }
    }
  | {
      kind: 'matrix'
      question?: string
      columns: string[]
      /** `open` marks a row that is still undecided */
      rows: { cells: string[]; open?: boolean }[]
    }

/** One version of a screen, in a slide that swaps between several */
export type CaseState = CaseStep & { image: CaseImage }

/** A part of a moving screen's story, which can be picked to jump there */
export type CaseStep = {
  title: string
  body: string
  /** What the screen is showing, said under it */
  caption: string
}

/** The stages of a case study, which are the stops on its section scroller */
export type CaseTheme = 'Context' | 'Problem' | 'Research' | 'Design' | 'Impact' | 'Reflection'

export type CaseSlide = {
  /** Short name, shown on the card and its thumbnail: "Problem" */
  label: string
  /** Set where a new stage begins; the slides after it belong to it too */
  theme?: CaseTheme
  title: string
  body?: string
  image?: CaseImage
  /** Scenes layout only */
  video?: CaseVideo
  /** A phrase set large in place of an image. Scenes layout only. */
  words?: string
  /** A screen rebuilt so it can be shown working. Scenes layout only. */
  motion?: CaseMotion
  /** The parts of `motion`, for a kind that has them */
  steps?: CaseStep[]
  /** Versions of one screen to pick between. Scenes layout only. */
  states?: CaseState[]
  /** Screens that fill the card; with `stats` as well, they share it with the text */
  screens?: CaseScreen[]
  visual?: CaseVisual
  /** A marked gap where screenshots are still to come, listing what goes there */
  pending?: { note: string; items: string[] }
  stats?: CaseStudy['impact']
}

export type Project = {
  slug: string
  company: string
  /** Shown lowercase after the company: "DoorFeed, current role" */
  when: string
  role: string
  tint: 'doorfeed' | 'sigtech' | 'deloitte' | 'brushh' | 'fitbit'
  /** Outcome sentence, first person */
  headline: string
  /** Bento tile title */
  shortTitle: string
  /** Up to 4, used in the pocket */
  tags: string[]
  screenshot?: { src: string; alt: string }
  short: { problem: string; did: string; changed: string }
  caseStudy: CaseStudy
}

export const PROJECTS: Project[] = [
  {
    slug: 'doorfeed',
    company: 'DoorFeed',
    when: 'Current role',
    role: 'Senior product designer',
    tint: 'doorfeed',
    headline:
      'I untangled location analysis for a real estate investment platform, turning four upload paths into one filtered view.',
    shortTitle: 'Four upload paths, one filtered map',
    tags: ['Solo designer', 'UX audit', 'Maps and location', 'Live product'],
    screenshot: { src: MID_PLATFORM.compsLight, alt: 'DoorFeed comparables, restructured around the map' },
    short: {
      problem:
        'Uploading and analysing locations was split across four separate interactions, and session replays showed people dropping off between them.',
      did: 'Ran an end-to-end audit of the maps and location flows, redesigned the information architecture for portfolio views, and worked with engineering on Mapbox accuracy limits across regions.',
      changed:
        'One filter-driven view replaced four upload paths, redundant UI states were cut, and the pattern is now reused across other flows.',
    },
    caseStudy: {
      product:
        'A real estate investment platform where investors upload, filter and analyse property locations and portfolios on a map.',
      details: [
        { value: 'Underwriting platform: comparable properties', label: 'surface' },
        { value: 'Senior product designer', label: 'role' },
        { value: 'Solo designer working with product and engineering', label: 'team' },
        { value: 'UX audit, information architecture, session replay analysis, microcopy', label: 'scope' },
      ],
      story: [
        {
          label: 'Problem',
          subtitle: 'Four ways in',
          body: 'Uploading and analysing locations was split across four separate interactions, and session replays showed people dropping off between them.',
        },
        {
          label: 'Solution',
          subtitle: 'One view, driven by filters',
          body: 'A single filter-driven view for uploading and analysing locations, a simpler information architecture for portfolio views, and clear microcopy where location accuracy has real limits.',
        },
        {
          label: 'Result',
          subtitle: 'A pattern other flows reuse',
          body: 'One filter-driven view replaced four upload paths, redundant UI states were cut, and the pattern is now reused across other flows.',
        },
      ],
      impactNote: 'so far',
      impact: [
        {
          figure: '4 to 1',
          title: 'Upload interactions merged',
          body: 'Four fragmented upload interactions became one filter-driven view',
        },
        {
          figure: '~20',
          title: 'Pull requests shipped',
          body: 'Made directly in the codebase in my first three months',
        },
      ],
      // Opening and problem; the first fix and the rounds of chat; the building, its evidence and the firm's rules
      scenes: [0, 2, 4],
      opening: {
        motion: {
          kind: 'journey',
          alt: 'Adding 10 Downing Street to DoorFeed: its checklist, the agent finding comparables, the listings behind one set, and the valuations being built',
        },
      },
      headline:
        'Bringing AI into institutional underwriting without taking the analyst out of the decision they have to sign.',
      summary: {
        meta: 'Senior Product Designer · UK & France · solo designer in a squad of five',
        problem:
          'DoorFeed underwrites residential property investment in France and the UK. Analysts used it to pull comparable properties, then left for Excel to do the underwriting — forming a view on rent, building the model, writing the memo they’d defend in an investment committee. The platform owned retrieval, which is cheap. It stopped where judgement began.',
        context: [
          {
            label: 'Context',
            title: 'What DoorFeed does, and who it’s for',
            body: 'DoorFeed underwrites residential property investment in France and the UK. Before anyone buys, someone has to say what a building is worth and show the comparable properties that prove it.',
            visual: {
              kind: 'people',
              people: [
                { title: 'Acquisitions', body: 'Screening a long list down to a few', sketch: 'shortlist' },
                { title: 'Investor', body: 'Needs a number it can defend', sketch: 'range' },
                { title: 'Developer', body: 'Testing a scheme against the market', sketch: 'scheme' },
                { title: 'Asset manager', body: 'Watching rents on what’s owned', sketch: 'rents' },
              ],
            },
          },
          {
            label: 'The problem',
            theme: 'Problem',
            title: 'It stopped where judgement began',
            body: 'Analysts used DoorFeed to pull comparable properties, then left to do the underwriting. The platform owned the retrieval, which is cheap. The thinking happened somewhere it couldn’t help.',
            visual: {
              kind: 'handover',
              inside: {
                place: 'In DoorFeed',
                steps: [
                  { title: 'Set the search', body: 'Area, size, type' },
                  { title: 'A long list returns', body: 'In no particular order' },
                  { title: 'Read and filter', body: 'By hand, one at a time' },
                ],
                sum: 'Retrieval',
              },
              exit: 'Copied out',
              outside: {
                place: 'In Excel and Word',
                steps: [
                  { title: 'A view on rent', body: 'The reasons stay with the analyst' },
                  { title: 'The model', body: 'The method lives in whoever built it' },
                  { title: 'The memo', body: 'Rebuilt deal after deal' },
                ],
                sum: 'Judgement',
              },
            },
          },
          {
            label: 'Where it started',
            title: 'Every result, already selected',
            body: 'This was the comparables page when I began. It handed over everything it found and left the analyst to work out what belonged.',
            image: { src: OLD_PLATFORM.comps, alt: 'The original comparables view, with every result already selected' },
          },
        ],
        brief:
          'So the brief became: bring AI into the investment pipeline without sacrificing familiarity, control or trust.',
        research: '22 people in testing, 6 of them internal · 150+ user sessions reviewed · 2 in-house property experts',
        needs: [
          {
            quote: '“Give me a defensible comp set, and tell me when something’s unclear.”',
            shipped:
              'Every comparable carries a similarity score and a written reason it was selected, flagged for review, or discarded. The analyst overrides any of it.',
          },
          {
            quote: '“Let me export into my own tools — and see what I’m exporting first.”',
            shipped:
              'Excel and PPT preview inside the platform before download — including a note when the template has converted m² to sq ft.',
          },
          {
            quote: '“Help me do more with the data and documents I already work with.”',
            shipped:
              'The dataroom moved from a hidden tab into the asset, with document classification, duplicate detection, and an agent that answers from your files and cites the page.',
          },
        ],
        results: [
          { figure: '13 of 18', label: 'new firms on the beta trial became paid pilots' },
          { figure: '2', label: 'existing clients renewed on the strength of the beta' },
          { figure: '6 min', label: 'to a business plan that used to be mostly manual work' },
          { figure: '6 → 2', label: 'rage clicks per session, across 150+ sessions in two months' },
        ],
        learned: {
          lead: 'Interest isn’t adoption.',
          body: 'Users liked open-ended chat in principle, then went back to the old platform to do the work. So the asset became the starting point, and chat became a sidebar for refining what was already on the page.',
        },
      },
      slides: [
        {
          label: 'First fix',
          theme: 'Design',
          title: 'Filters before results',
          body: 'Session replays showed rage clicks in two places: a filter sidebar whose map had no link to the list, and a list that opened on 500 or more unfiltered results. So the first work wasn’t AI. I moved filters ahead of the results and set the map beside the list. Rage clicks fell from six to two per session.',
          image: { src: MID_PLATFORM.compsLight, alt: 'The restructured comparables view, with the map beside the list' },
        },
        {
          label: 'Three rounds',
          title: 'Chat began as the page and ended beside it',
          body: 'Each round moved the starting point closer to the work. Pick one to stay on its screen.',
          states: [
            {
              title: 'Open chat, and people left',
              caption: 'An open prompt, with chat as the whole page',
              body: 'It could do anything, and it tested well with our own team, who had been briefed. Clients on the beta went back to the old platform. One said they needed a starting point for their usual tasks.',
              image: { src: openPrompt, alt: 'Round one: a greeting, an open prompt and six suggested workflows' },
            },
            {
              title: 'Start from the asset',
              caption: 'One asset, with its files and tasks around the prompt',
              body: 'Its files on the left, three named workflows, running tasks below. With almost no briefing, people knew what to do next. But the prompt still competed with the faster path.',
              image: {
                src: assetFirst,
                alt: 'Round two: one asset, with its files, three workflows and running tasks around the prompt',
              },
            },
            {
              title: 'Chat moves to the side',
              caption: 'The evidence fills the page, with chat in a sidebar',
              body: 'People wanted the comparables, and used chat only to refine them. So the evidence took the page. Chat is good at synthesis. Structure is good at retrieval.',
              image: {
                src: assistantBesideEvidence,
                alt: 'Round three: rent figures fill the page, with the assistant and its running steps in a sidebar',
              },
            },
          ],
        },
        {
          label: 'The flow',
          title: 'How it was done, and what that cost',
          body: 'Nothing is kept on the way through. The reasons stay with the analyst; the spreadsheet keeps only the result. The reading-and-judging step repeats once per result, so a wider, more careful search is literally a longer afternoon — the tool punishes thoroughness. And because changing your mind means redoing all of it, the first answer tends to become the final one.',
          visual: {
            kind: 'flow',
            today: {
              caption: 'By hand — doesn’t look right? Everything after the search box happens again',
              steps: [
                { title: 'Set the search', body: 'Area, size, type' },
                { title: 'A long list returns', body: 'In no particular order' },
                { title: 'Read and judge each', body: 'One at a time' },
                { title: 'Copy into Excel', body: 'The list leaves the tool' },
                { title: 'Value it there', body: 'In a private spreadsheet' },
              ],
            },
            designed: {
              caption: 'Comp sets — the flow as designed',
              launch: {
                title: '1 · It runs itself',
                body: 'Every relevant set, from asset creation.',
                checks: [
                  { label: 'Rental listings — 5 of 486 kept', status: 'ready' },
                  { label: 'Sales listings — 342 matched, scoring', status: 'running' },
                  { label: 'Transactions — 418 matched, scoring', status: 'running' },
                  { label: 'New-build sales — none in range', status: 'failed' },
                ],
              },
              review: {
                title: '2 · You read the set',
                body: 'Each row scored, each row carrying the reason it was kept or dropped.',
                quote: '“342 → 27 scored and ranked”',
              },
              refine: {
                title: '3 · You intervene',
                body: 'Change a filter and it re-runs, or tick rows out by hand. Not the same.',
              },
              output: {
                title: '4 · Save the selection',
                body: 'It becomes a named version — when it ran, who ran it — and the valuation downstream follows that version.',
              },
              yes: 'Happy',
              no: 'Not yet',
              loop: 'filters re-run · hand picks don’t',
            },
          },
        },
        {
          label: 'Unit roll',
          title: 'The spreadsheet becomes the building',
          body: 'A unit roll lists every flat in a building, one spreadsheet row at a time. So once it’s uploaded, the asset page draws it: homes stacked by floor, sized by area and coloured by bedrooms. Analysts can see how the building is put together without opening the file.',
          motion: {
            kind: 'unitRoll',
            alt: 'A unit roll spreadsheet is dropped onto an asset page and redrawn as a building: 66 homes on nine floors, coloured by number of bedrooms',
          },
        },
        {
          label: 'Comp sets',
          title: 'The agent searches, the analyst decides',
          body: 'The flow as it works in the product, on one Paris building. Watch it through, or pick a step.',
          motion: {
            kind: 'evidence',
            alt: 'Four comp sets run for 8 Rue de Lobau. The sales listings open and 342 are scored down to 27. One row opens a panel with its reason and details. Back on the comp sets, Playbook opens the assumptions, where the strategy set by the firm is changed from Core to Value-add and labelled Overridden',
          },
          steps: [
            {
              title: 'It runs itself',
              caption: 'The four comp sets for one building',
              body: 'Rents, asking prices and prices paid each get their own set. When nothing is in range, the page says so.',
            },
            {
              title: 'You read the set',
              caption: 'Sales listings, opened from its card',
              body: '342 found, 27 kept. The count shows what was left out as well as what stayed, and the excluded rows are one tab away.',
            },
            {
              title: 'You question a row',
              caption: 'One listing, opened from its row',
              body: 'A weak match says why it’s weak, and what was never recorded. The analyst can take it out, because they are the one who has to defend it.',
            },
            {
              title: 'You overrule the playbook',
              caption: 'The assumptions, opened from Playbook',
              body: 'Our experts and clients didn’t always agree, so each firm sets its own defaults. One asset can override them, and those values are labelled, with a way to reset them.',
            },
          ],
        },
        {
          label: 'Impact',
          theme: 'Impact',
          title: 'What changed, and what’s still open',
          body: 'The list behind a valuation can now be read back: what was kept out of what was found, why each row survived, which rule dropped the rest, which values came from the playbook and which were overridden, who saved it and when. That was the brief.',
          stats: [
            {
              figure: 'Next',
              title: 'Carrying hand picks through a re-run',
              body: 'Warning someone their judgement is about to be discarded isn’t as good as keeping it.',
            },
            {
              figure: 'Gap',
              title: 'Comparing versions',
              body: 'When two analysts run the same set differently, nothing yet answers “what’s different”.',
            },
            {
              figure: 'Untested',
              title: 'Playbook inheritance',
              body: 'Whether anyone can predict what an asset-level override does to next month’s runs.',
            },
          ],
        },
      ],
    },
  },
  {
    slug: 'sigtech',
    company: 'SigTech',
    when: '2024 to 2025',
    role: 'Product designer',
    tint: 'sigtech',
    headline:
      'As the only designer on two finance analytics products, I rebuilt the design system and cut design-to-build cycles by 40%.',
    shortTitle: 'Two analytics products, one designer',
    tags: ['Sole designer', 'AI use cases', 'Design system', 'Figma MCP'],
    screenshot: {
      src: SIGTECH.shipped,
      alt: 'SigTech MAGIC — the shipped view, with chat beside its tasks and actions',
    },
    short: {
      problem:
        'Two B2B finance analytics products needed product definition and delivery, with a single designer and a Figma system that had to line up with engineering libraries.',
      did: 'Led product definition, validated five AI use cases through rapid prototyping and stakeholder review, rebuilt the design system around the engineering libraries, and shipped features directly in Cursor via Figma MCP.',
      changed:
        'Design-to-build iteration cycles got 40% shorter, with accessible, reusable patterns shared by design and engineering.',
    },
    caseStudy: {
      product:
        'Two B2B analytics products for finance teams, including AI features for exploring and explaining strategy data.',
      details: [
        { value: 'Web analytics platform', label: 'surface' },
        { value: 'Product designer, sole designer', label: 'role' },
        { value: 'Cross-functional product and engineering team', label: 'team' },
        { value: 'Product definition, AI prototyping, design system, Cursor and Figma MCP', label: 'scope' },
      ],
      story: [
        {
          label: 'Problem',
          subtitle: 'One designer, two products',
          body: 'Two B2B finance analytics products needed product definition and delivery, with a single designer and a Figma system that had to line up with engineering libraries.',
        },
        {
          label: 'Solution',
          subtitle: 'Prototype first, then ship in code',
          body: 'Rapid prototypes to test AI use cases with stakeholders, a design system rebuilt around the engineering libraries, and features shipped directly in Cursor via Figma MCP.',
        },
        {
          label: 'Result',
          subtitle: 'Faster from Figma to production',
          body: 'Design-to-build iteration cycles got 40% shorter, with accessible, reusable patterns shared by design and engineering.',
        },
      ],
      impact: [
        {
          figure: '40%',
          title: 'Shorter iteration cycles',
          body: 'From design to build, after the design system rebuild',
        },
        {
          figure: '5',
          title: 'AI use cases validated',
          body: 'Through rapid prototyping and stakeholder review',
        },
        {
          figure: '2',
          title: 'Products, one designer',
          body: 'B2B finance analytics products taken from definition to delivery',
        },
      ],
      // Opening and the plugin; three directions; three decisions; shipping and measuring
      scenes: [1, 3, 3, 2],
      headline: 'Analysts weren’t rejecting the AI. They were rejecting answers they couldn’t check.',
      opening: {
        video: {
          src: SIGTECH.chatFlow,
          poster: posterAt(SIGTECH.chatFlow, '50p'),
          alt: 'SigTech MAGIC comparing a portfolio with the S&P 500, with a chart and summary',
          width: 800,
          height: 800,
        },
      },
      slides: [
        {
          label: 'Where it started',
          theme: 'Problem',
          title: 'It began as a ChatGPT plugin',
          body: 'I joined to improve SigTech’s Quant IDE. Beside it, a plugin that answered questions about market data was getting real use. But churn was high and enterprise contracts were stalling. Sales feedback and session data agreed on why: people couldn’t see how an answer was reached, so they couldn’t act on it.',
          video: {
            src: SIGTECH.pluginDemo,
            poster: posterAt(SIGTECH.pluginDemo, '95p'),
            alt: 'The original plugin on a phone, answering a request for a Tesla performance report',
            width: 640,
            height: 1298,
          },
        },
        {
          label: 'Direction 1',
          theme: 'Design',
          title: 'A copilot inside the IDE',
          body: 'The obvious move was to put the assistant in the platform quants already used. Demo calls were strong. But excitement in a demo isn’t willingness to pay, and Cursor and GitHub Copilot already owned that lane. We dropped it early, before much had been designed.',
          image: { src: SIGTECH.pivot1Trimmed, alt: 'Wireframes of several GPTs inside the existing IDE, from version 0.1 to 0.6' },
        },
        {
          label: 'Direction 2',
          title: 'Show the work behind the answer',
          body: 'Next came a chat with its reasoning beside it: which agents were involved, what each was asked, what came back. In mid-2024 that was new. It still felt like a better ChatGPT, and that wasn’t enough reason to switch.',
          image: { src: SIGTECH.pivot2Agents, alt: 'Wireframes of a chat with agents, tasks, actions and files in a side panel' },
        },
        {
          label: 'Direction 3',
          title: 'From talking to delegating',
          body: 'Pilot logs showed analysts typing the same complex prompts, session after session. They didn’t need a better conversation. They needed work they could set up once and run again. That became Jobs.',
          image: { src: SIGTECH.pivot3Jobs, alt: 'An exploration of a home page built around workflows, with a live data feed and an activity log' },
        },
        {
          label: 'Reasoning',
          title: 'Summary first, detail on demand',
          body: 'Stakeholders wanted all the reasoning on screen. Engineering suggested raw logs. Either would have buried the analyst. I designed a side panel that ticks off each agent’s task as it finishes, with the full detail a click away. In the pilot, 65% of users opened it.',
          video: {
            src: SIGTECH.agentsInAction,
            poster: posterAt(SIGTECH.agentsInAction, '75p'),
            alt: 'Three tasks completing one after another, each handled by a different agent',
            width: 800,
            height: 800,
          },
        },
        {
          label: 'Verifying',
          title: 'Check the claim where you doubt it',
          body: 'The panel wasn’t enough on its own. Doubt arrives at one sentence, halfway through an answer, and leaving to check it breaks the reading. So you highlight the sentence and verify its source right there.',
          image: { src: SIGTECH.verifySource, alt: 'A highlighted sentence with a menu: verify source, explain context, copy with attribution, report inaccuracy' },
        },
        {
          label: 'Jobs',
          title: 'Chat to explore, Jobs to repeat',
          body: 'A job is a workflow you configure once: its inputs, its steps, its schedule. Progress is visible at every stage and you can pause it. Two modes, one product, and something a general chatbot didn’t offer.',
          image: { src: SIGTECH.jobs, alt: 'A due diligence job running, with four stages of progress and a list of files it still needs' },
        },
        {
          label: 'Shipping',
          title: 'I stopped handing over frames',
          body: 'I began pushing small fixes myself in Cursor. When a front-end engineer became unavailable mid-build, I built the new components straight into our UI library, with their states in Storybook. By mid-2025 handoff ran through Figma MCP, and design-to-build cycles were 40% shorter.',
          image: { src: SIGTECH.shipped, alt: 'The shipped product: a new topic screen, and a chat with its tasks and actions beside it' },
        },
        {
          label: 'Measuring',
          theme: 'Impact',
          title: 'What the agents were used for',
          body: 'I worked with the data team to log which agents people called on during the pilot, and checked it against what they told us. This is one of those views, from autumn 2024.',
          image: { src: SIGTECH.metabase, alt: 'A Metabase chart of agent tasks by day and agent, September to October 2024' },
        },
        {
          label: 'Impact',
          title: 'Trust held. The market wasn’t ready.',
          body: 'MAGIC went from a chat assistant to a financial intelligence platform, and enterprise interest picked up again. It didn’t scale commercially: delegating to agents was still too abstract outside tech, and funding ran short. In B2B, clarity earns trust faster than cleverness.',
          stats: [
            { figure: '~24%', title: 'Lower churn', body: 'After the pilot' },
            { figure: '~39%', title: 'Faster time to insight', body: 'Agent logs against baseline task times' },
            { figure: '65%', title: 'Opened the reasoning panel', body: 'Of pilot users' },
          ],
        },
      ],
    },
  },
  {
    slug: 'deloitte-nlg',
    company: 'Deloitte',
    when: '2019 to 2021',
    role: 'UX designer, web and mobile',
    tint: 'deloitte',
    headline:
      'I helped design a tool that used machine learning to draft the reports analysts had been writing by hand.',
    shortTitle: 'Reports that draft themselves',
    tags: ['Innovation team', 'Language generation', 'Accessibility', 'Enterprise'],
    screenshot: {
      src: DELOITTE.nlgWizard,
      alt: 'Deloitte Insight Summariser — step one of the five-step drafting wizard',
    },
    short: {
      problem:
        'Teams spent many hours writing reports by hand from data that already existed, on enterprise platforms that also had to meet WCAG.',
      did: 'Worked with the innovation team on a natural language generation tool, ran sprints that aligned engineering, subject experts and business stakeholders, and designed with accessibility specialists.',
      changed: 'Reporting took fewer hours, and task completion got faster on the accessible enterprise platforms.',
    },
    caseStudy: {
      product:
        'An internal natural language generation tool that used machine learning to draft reports from existing data, alongside accessible enterprise web and mobile platforms.',
      details: [
        { value: 'Enterprise web and mobile', label: 'surface' },
        { value: 'UX designer', label: 'role' },
        { value: 'Innovation team, engineering, accessibility specialists', label: 'team' },
        { value: 'Sprint facilitation, ML tooling, accessibility, enterprise UX', label: 'scope' },
      ],
      story: [
        {
          label: 'Problem',
          subtitle: 'Hours lost to writing reports',
          body: 'Teams spent many hours writing reports by hand from data that already existed, on enterprise platforms that also had to meet WCAG.',
        },
        {
          label: 'Solution',
          subtitle: 'Let the data draft the first pass',
          body: 'A generation tool that drafts reports from the source data so people review and edit instead of writing from scratch, designed in sprints with engineering, subject experts and business stakeholders.',
        },
        {
          label: 'Result',
          subtitle: 'Fewer hours on reporting',
          body: 'Reporting took fewer hours, and task completion got faster on the accessible enterprise platforms.',
        },
      ],
      impact: [
        {
          figure: 'WCAG',
          title: 'Compliant interfaces',
          body: 'Designed and checked with accessibility specialists',
        },
        {
          figure: '3',
          title: 'Groups in one sprint cadence',
          body: 'Engineering, subject experts and business stakeholders',
        },
      ],
      scenes: [1, 2, 2],
      opening: {
        video: {
          src: DELOITTE.nlgFlow,
          poster: DELOITTE.nlgWizard,
          alt: 'The Insight Summariser, from project details and uploads to a drafted report',
          width: 2376,
          height: 1756,
        },
      },
      gallery: [
        { src: DELOITTE.bento, alt: 'Selected work from the Deloitte Innovations team' },
        { src: DELOITTE.think, alt: 'Deloitte THiNK, the refreshed knowledge base' },
        {
          src: posterAt(DELOITTE.nlgFlow, '85p'),
          alt: 'A drafted report in the Insight Summariser, with figures highlighted and linked to their sources',
        },
        { src: DELOITTE.hrAssistant, alt: 'Phone screens for an HR conversational assistant' },
        { src: DELOITTE.sketches, alt: 'Early sketches from the Innovations team' },
      ],
    },
  },
  {
    slug: 'brushh',
    company: 'Brushh',
    when: '2021 to 2023',
    role: 'Product designer',
    tint: 'brushh',
    headline: 'I halved the time start-ups took to validate an MVP by prototyping in Framer and Webflow.',
    shortTitle: 'MVPs validated in half the time',
    tags: [],
    short: {
      problem: 'Early-stage start-ups needed to know whether an idea worked before paying to build it properly.',
      did: 'Built design systems and validated product concepts across several start-ups and scale-ups, using fast prototypes in Framer and Webflow.',
      changed: 'MVP validation time was halved.',
    },
    caseStudy: {
      product:
        'Design work across several start-ups and scale-ups: design systems, product concepts and fast prototypes to test ideas before a full build.',
      details: [
        { value: 'Web products and no-code prototypes', label: 'surface' },
        { value: 'Product designer', label: 'role' },
        { value: 'Founders and small product teams', label: 'team' },
        { value: 'Design systems, concept validation, Framer, Webflow', label: 'scope' },
      ],
      story: [
        {
          label: 'Problem',
          subtitle: 'Expensive to learn an idea is wrong',
          body: 'Early-stage start-ups needed to know whether an idea worked before paying to build it properly.',
        },
        {
          label: 'Solution',
          subtitle: 'Prototype before building',
          body: 'Built design systems and validated product concepts across several start-ups and scale-ups, using fast prototypes in Framer and Webflow.',
        },
        {
          label: 'Result',
          subtitle: 'Answers in half the time',
          body: 'MVP validation time was halved.',
        },
      ],
      impact: [
        {
          figure: '50%',
          title: 'Less time to validate an MVP',
          body: 'Using Framer and Webflow prototypes instead of early builds',
        },
      ],
      scenes: [1, 2, 2],
      // No screenshots yet, so the frames carry phrases from the copy above
      opening: { words: 'Brushh' },
      words: [
        'Web products and no-code prototypes',
        'Founders and small product teams',
        'Framer and Webflow',
        'Half the time',
      ],
    },
  },
  FITBIT_PROJECT,
]

/** The three client projects with screenshots — Brushh and the rep counter are not in the Pocket stack. */
export const STACK_PROJECTS = PROJECTS.filter((p) => p.slug !== 'brushh' && p.slug !== 'fitbit')

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug)
}

/**
 * The cards for a project's case study deck.
 *
 * Until a project has hand-written `slides`, the deck is the case study it
 * already had, in reading order: product, problem, solution, result, impact.
 */
export function getSlides(project: Project): CaseSlide[] {
  const { caseStudy } = project
  if (caseStudy.slides && caseStudy.slides.length > 0) return caseStudy.slides

  const themes = { Problem: 'Problem', Solution: 'Design', Result: 'Impact' } as const
  const derived: CaseSlide[] = [
    { label: 'Product', title: project.shortTitle, body: caseStudy.product },
    ...caseStudy.story.map((block) => ({
      label: block.label,
      theme: themes[block.label],
      title: block.subtitle,
      body: block.body,
    })),
    {
      label: 'Impact',
      title: caseStudy.impactNote ? `What changed, ${caseStudy.impactNote}` : 'What changed',
      stats: caseStudy.impact,
    },
  ]

  return derived.map((slide, i) => ({ ...slide, image: caseStudy.gallery?.[i], words: caseStudy.words?.[i] }))
}

/** DoorFeed → SigTech → Deloitte → Brushh → Rep counter → back to DoorFeed. */
export function getNextProject(slug: string): Project {
  const index = PROJECTS.findIndex((p) => p.slug === slug)
  return PROJECTS[(index + 1) % PROJECTS.length]
}

export const EMAIL_ADDRESS = `${'tulikaxu'}@${'gmail.com'}`

/**
 * The back of the bento's contact card.
 *
 * `value` is what the row shows on the right — the address for email, the
 * handle for the other two, so the card reads as three destinations rather
 * than three identical arrows.
 */
export const CONTACT_LINKS = [
  { label: 'Email', value: EMAIL_ADDRESS, href: `mailto:${EMAIL_ADDRESS}` },
  { label: 'Substack', value: 'Engineered by Design', href: SUBSTACK_URL },
  { label: 'LinkedIn', value: '/in/tulika-', href: 'https://linkedin.com/in/tulika-' },
]

/**
 * "Non-deterministic" rather than "data-heavy": volume is a scale problem that
 * every dashboard has, whereas non-determinism is a trust problem, and the
 * second is what the work is actually about.
 */
export const HERO_HEADLINE = 'I make complex, non-deterministic products feel obvious to use.'

/**
 * The subline used to be a logo list, which every portfolio already has. It
 * carries the why instead — and the shipping-in-React clause stays above the
 * fold, because a designer who writes production code is a rarer signal than
 * one who understands AI.
 */
export const HERO_BODY =
  'Senior product designer in London, working on multi-agent and AI-native interfaces. I design the layer where people decide whether to believe the machine — then ship it in React.'

/** The scroll cue and the two things a hiring manager reaches for next. */
export const HERO_LINKS = [
  { label: 'See the work ↓', href: '#work' },
  { label: 'CV', href: CV_PUBLIC_PATH },
  { label: 'Email', href: `mailto:${EMAIL_ADDRESS}` },
]
