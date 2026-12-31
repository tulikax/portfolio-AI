/** When the set, the row and then the way back are clicked, in milliseconds. */
export const SET = 5400
export const ROW = 12700
export const BACK = 17000

/** The playbook: its button, the strategy menu, the new value, and Save. */
export const OPEN = 19000
export const MENU = 21000
export const PICK = 22400
export const SAVE = 25700
export const EVIDENCE_LENGTH = 27400

/** Where each step of the story starts, and the frame that says most about it. */
export const EVIDENCE_STEPS = [
  { at: 0, settled: 4800 },
  { at: SET, settled: 11900 },
  { at: ROW, settled: 15500 },
  { at: BACK, settled: 24800 },
]
