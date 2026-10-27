import {
  addFractions,
  formatFraction,
  lcm,
  type Fraction,
} from './fractions'
import type {
  MathOp,
  MathOpLevels,
  MathOpMode,
  Problem,
  ProblemIcon,
} from './types'
import { PROBLEM_ICON_LABELS, RACE_OPS } from './types'

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function clampLevel(level: number): number {
  return Math.min(3, Math.max(1, level))
}

function pickFrom<T>(items: readonly T[]): T {
  return items[randomInt(0, items.length - 1)]!
}

export function pickMixedOp(ops: readonly MathOp[] = RACE_OPS): MathOp {
  return ops[randomInt(0, ops.length - 1)]!
}

export function generateMathProblem(
  generateOp: (op: MathOp, level: number) => Problem,
  mode: MathOpMode,
  opLevels: MathOpLevels,
  mixedOps: readonly MathOp[] = RACE_OPS,
): Problem {
  const op = mode === 'mixed' ? pickMixedOp(mixedOps) : mode
  return generateOp(op, opLevels[op])
}

/** Four-digit+ addends; each level grows the place-value span. */
function generateRaceAddition(level: number): Problem {
  const range =
    level <= 1
      ? { min: 1000, max: 4999 }
      : level === 2
        ? { min: 2500, max: 9999 }
        : { min: 10000, max: 49999 }
  const a = randomInt(range.min, range.max)
  const b = randomInt(range.min, range.max)
  return {
    id: uid(),
    type: 'addition',
    prompt: `${a} + ${b}`,
    answer: a + b,
    hint: `Line them up by place value — ones, tens, hundreds, thousands — then add.`,
    operands: [a, b],
    layout: 'vertical',
  }
}

function generateRaceSubtraction(level: number): Problem {
  let minuend: number
  let subtrahend: number

  if (level <= 1) {
    minuend = randomInt(2000, 4999)
    subtrahend = randomInt(1000, minuend - 100)
  } else if (level === 2) {
    minuend = randomInt(4000, 9999)
    subtrahend = randomInt(1500, Math.min(7500, minuend - 200))
  } else {
    minuend = randomInt(15000, 49999)
    subtrahend = randomInt(5000, Math.min(35000, minuend - 500))
  }

  return {
    id: uid(),
    type: 'subtraction',
    prompt: `${minuend} − ${subtrahend}`,
    answer: minuend - subtrahend,
    hint: `Line them up by place value and subtract column by column. Borrow when you need to.`,
    operands: [minuend, subtrahend],
    layout: 'vertical',
  }
}

function generateRaceMultiplication(level: number): Problem {
  if (level <= 1) {
    const a = randomInt(2, 5)
    const b = randomInt(2, 9)
    return {
      id: uid(),
      type: 'multiplication',
      prompt: `${a} × ${b}`,
      answer: a * b,
      hint: `Try counting by ${a}, ${b} times.`,
      operands: [a, b],
    }
  }

  if (level === 2) {
    const a = randomInt(2, 9)
    const b = randomInt(2, 9)
    return {
      id: uid(),
      type: 'multiplication',
      prompt: `${a} × ${b}`,
      answer: a * b,
      hint: `Try counting by ${a}, ${b} times.`,
      operands: [a, b],
    }
  }

  const a = randomInt(11, 20)
  const b = randomInt(2, 9)
  const tens = a - (a % 10)
  const ones = a % 10
  return {
    id: uid(),
    type: 'multiplication',
    prompt: `${a} × ${b}`,
    answer: a * b,
    hint: `${a} × ${b} = (${tens} × ${b}) + (${ones} × ${b})`,
    operands: [a, b],
    layout: 'vertical',
  }
}

function generateRaceDivision(level: number): Problem {
  let divisor: number
  let quotient: number

  if (level <= 1) {
    divisor = randomInt(2, 5)
    quotient = randomInt(2, 5)
  } else if (level === 2) {
    divisor = randomInt(2, 9)
    quotient = randomInt(2, 9)
  } else {
    divisor = randomInt(2, 9)
    const minQuotient = Math.ceil(40 / divisor)
    const maxQuotient = Math.floor(99 / divisor)
    quotient = randomInt(minQuotient, maxQuotient)
  }

  const dividend = divisor * quotient
  return {
    id: uid(),
    type: 'division',
    prompt: `${dividend} ÷ ${divisor}`,
    answer: quotient,
    hint: `How many groups of ${divisor} fit into ${dividend}?`,
    operands: [dividend, divisor],
    layout: level >= 3 ? 'vertical' : undefined,
  }
}

const SAME_DENS = [2, 3, 4, 5, 6, 8] as const
const RELATED_PAIRS: ReadonlyArray<readonly [number, number]> = [
  [2, 4],
  [2, 6],
  [2, 8],
  [3, 6],
  [3, 9],
  [4, 8],
  [5, 10],
]
const UNLIKE_DENS = [2, 3, 4, 5, 6, 8] as const

function fractionProblem(
  left: Fraction,
  right: Fraction,
  hint: string,
): Problem {
  const sum = addFractions(left, right)
  const prompt = `${left.numerator}/${left.denominator} + ${right.numerator}/${right.denominator}`
  return {
    id: uid(),
    type: 'fractions',
    prompt,
    answer: sum.numerator / sum.denominator,
    hint,
    fractionOperands: [left, right],
    fractionAnswer: sum,
  }
}

/** L1 same denom → L2 related dens → L3 unlike dens (LCD ≤ 24). */
function generateRaceFractions(level: number): Problem {
  if (level <= 1) {
    const den = pickFrom(SAME_DENS)
    const a = randomInt(1, den - 1)
    const b = randomInt(1, den - 1)
    const left = { numerator: a, denominator: den }
    const right = { numerator: b, denominator: den }
    return fractionProblem(
      left,
      right,
      `Same bottom number — add the tops: ${a} + ${b} = ${a + b}, keep /${den}. Simplify if you can.`,
    )
  }

  if (level === 2) {
    const [small, big] = pickFrom(RELATED_PAIRS)
    const left = {
      numerator: randomInt(1, small - 1),
      denominator: small,
    }
    const right = {
      numerator: randomInt(1, big - 1),
      denominator: big,
    }
    const sum = addFractions(left, right)
    return fractionProblem(
      left,
      right,
      `Rewrite ${formatFraction(left)} with /${big}, then add. Aim for ${formatFraction(sum)}.`,
    )
  }

  let leftDen = pickFrom(UNLIKE_DENS)
  let rightDen = pickFrom(UNLIKE_DENS)
  for (let attempt = 0; attempt < 12; attempt++) {
    leftDen = pickFrom(UNLIKE_DENS)
    rightDen = pickFrom(UNLIKE_DENS)
    if (leftDen !== rightDen && lcm(leftDen, rightDen) <= 24) break
  }
  if (leftDen === rightDen) {
    rightDen = leftDen === 3 ? 4 : 3
  }

  const left = {
    numerator: randomInt(1, leftDen - 1),
    denominator: leftDen,
  }
  const right = {
    numerator: randomInt(1, rightDen - 1),
    denominator: rightDen,
  }
  const sum = addFractions(left, right)
  return fractionProblem(
    left,
    right,
    `Find a common bottom, add the tops, then simplify to ${formatFraction(sum)}.`,
  )
}

export function generateRaceOpProblem(op: MathOp, level: number): Problem {
  const clamped = clampLevel(level)
  if (op === 'addition') return generateRaceAddition(clamped)
  if (op === 'subtraction') return generateRaceSubtraction(clamped)
  if (op === 'multiplication') return generateRaceMultiplication(clamped)
  if (op === 'fractions') return generateRaceFractions(clamped)
  return generateRaceDivision(clamped)
}

function generateAcademyAddition(level: number): Problem {
  if (level <= 1) {
    const single = randomInt(1, 9)
    const double = randomInt(10, 99)
    const [a, b] = Math.random() < 0.5 ? [single, double] : [double, single]
    return {
      id: uid(),
      type: 'addition',
      prompt: `${a} + ${b}`,
      answer: a + b,
      hint: `Start at ${double} and count up ${single} more.`,
      operands: [a, b],
    }
  }

  if (level === 2) {
    const a = randomInt(6, 9)
    const b = randomInt(10 - a + 1, 9)
    return {
      id: uid(),
      type: 'addition',
      prompt: `${a} + ${b}`,
      answer: a + b,
      hint: `Make a 10: ${a} needs ${10 - a} more, then add the rest.`,
      operands: [a, b],
    }
  }

  const a = randomInt(2, 5)
  const b = randomInt(2, 5)

  if (Math.random() < 0.5) {
    return {
      id: uid(),
      type: 'addition',
      prompt: `${a} + ${b}`,
      answer: a + b,
      hint: `Start at ${a} and count up ${b} more.`,
      operands: [a, b],
    }
  }

  const icons = Object.keys(PROBLEM_ICON_LABELS) as ProblemIcon[]
  const icon = icons[randomInt(0, icons.length - 1)]!
  const label = PROBLEM_ICON_LABELS[icon]
  return {
    id: uid(),
    type: 'word-addition',
    prompt: `${a} ${label} + ${b} ${label}`,
    answer: a + b,
    hint: `Count all the pictures together: ${a} and ${b}.`,
    operands: [a, b],
    visualIcon: icon,
  }
}

function generateAcademySubtraction(level: number): Problem {
  let minuend: number
  let subtrahend: number

  if (level <= 1) {
    minuend = randomInt(3, 9)
    subtrahend = randomInt(1, minuend - 1)
  } else if (level === 2) {
    minuend = randomInt(10, 15)
    subtrahend = randomInt(1, 5)
  } else {
    minuend = randomInt(12, 20)
    subtrahend = randomInt(2, Math.min(9, minuend - 1))
  }

  return {
    id: uid(),
    type: 'subtraction',
    prompt: `${minuend} − ${subtrahend}`,
    answer: minuend - subtrahend,
    hint: `Start at ${minuend} and count back ${subtrahend}.`,
    operands: [minuend, subtrahend],
  }
}

function generateAcademyMultiplication(level: number): Problem {
  const a = level <= 1 ? 2 : randomInt(2, 5)
  const b = level <= 1 ? randomInt(2, 5) : level === 2 ? randomInt(2, 5) : randomInt(2, 9)
  return {
    id: uid(),
    type: 'multiplication',
    prompt: `${a} × ${b}`,
    answer: a * b,
    hint: `Try counting by ${a}, ${b} times.`,
    operands: [a, b],
  }
}

function generateAcademyDivision(level: number): Problem {
  const divisor = level <= 1 ? 2 : randomInt(2, 5)
  const quotient =
    level <= 1 ? randomInt(2, 5) : level === 2 ? randomInt(2, 5) : randomInt(2, 8)
  const dividend = divisor * quotient
  return {
    id: uid(),
    type: 'division',
    prompt: `${dividend} ÷ ${divisor}`,
    answer: quotient,
    hint: `How many groups of ${divisor} fit into ${dividend}?`,
    operands: [dividend, divisor],
  }
}

/** Ages 6+: each operation starts tiny and grows on its own track. */
export function generateAcademyOpProblem(op: MathOp, level: number): Problem {
  const clamped = clampLevel(level)
  if (op === 'addition') return generateAcademyAddition(clamped)
  if (op === 'subtraction') return generateAcademySubtraction(clamped)
  if (op === 'multiplication') return generateAcademyMultiplication(clamped)
  if (op === 'fractions') {
    // Fractions are Kenneth’s race track only — fall back if asked.
    return generateAcademyAddition(clamped)
  }
  return generateAcademyDivision(clamped)
}

