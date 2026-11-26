/** Trusted lesson data. Learner code and results remain local and are never authoritative. */
export type ChallengeMode = "test" | "sum-positive";
export type PreviewMode = "lesson" | ChallengeMode;
export type Value = number | string;
export type PracticeCase = {
  name: string;
  input: Value[];
  expected: Value[] | number;
};
export type ChallengeSpec = {
  id: string;
  number: string;
  title: string;
  difficulty: string;
  signature: string;
  description: string;
  starter: string;
  solution: string;
  hints: string[];
  explanation: string;
  cases: PracticeCase[];
};

export const challengeSpecs: Record<ChallengeMode, ChallengeSpec> = {
  test: {
    id: "challenge.remove-duplicates",
    number: "018",
    title: "Remove duplicates",
    difficulty: "Easy · Arrays",
    signature: "removeDuplicates(arr)",
    description:
      "Return unique values in their original insertion order. Do not mutate the input array.",
    starter:
      "function removeDuplicates(arr) {\n  // Write your implementation here.\n  return arr;\n}",
    solution: "function removeDuplicates(arr) {\n  return [...new Set(arr)];\n}",
    hints: [
      "Which built-in data structure stores unique values and preserves insertion order?",
      "Try empty arrays, repeated values, and mixed strings and numbers. Keep the input unchanged.",
    ],
    explanation:
      "Typical Set implementations give expected O(n) time and O(n) extra space. Objects are deduplicated by identity, not deep equality.",
    cases: [
      { name: "Repeated numbers", input: [1, 2, 2, 3], expected: [1, 2, 3] },
      { name: "All duplicates", input: [1, 1, 1], expected: [1] },
      { name: "Empty array", input: [], expected: [] },
      { name: "Repeated strings", input: ["a", "b", "a"], expected: ["a", "b"] },
      { name: "Mixed values & order", input: [1, "1", 1, 2, "1"], expected: [1, "1", 2] },
    ],
  },
  "sum-positive": {
    id: "challenge.sum-positive",
    number: "019",
    title: "Sum positive numbers",
    difficulty: "Easy · Arrays",
    signature: "sumPositive(numbers)",
    description:
      "Return the sum of strictly positive numbers. The input contains finite integers. Do not mutate the input.",
    starter:
      "function sumPositive(numbers) {\n  // Write your implementation here.\n  return 0;\n}",
    solution:
      "function sumPositive(numbers) {\n  return numbers.reduce((sum, n) => n > 0 ? sum + n : sum, 0);\n}",
    hints: [
      "Zero is not positive. Include only values greater than zero.",
      "Use an initial accumulator of zero so an empty array works.",
    ],
    explanation:
      "A single reduce pass takes O(n) time and O(1) extra working space. A filter followed by reduce creates an intermediate array.",
    cases: [
      { name: "Mixed signs", input: [-3, 4, 0, 5, -2], expected: 9 },
      { name: "All negative", input: [-8, -1], expected: 0 },
      { name: "Empty array", input: [], expected: 0 },
      { name: "All positive", input: [2, 5, 3], expected: 10 },
      { name: "Zeros and duplicates", input: [0, 4, 0, 4], expected: 8 },
    ],
  },
};

export const challengeModes = ["test", "sum-positive"] as const;

export const assessmentIds = [
  "quiz.01.01.internet",
  "quiz.01.01.debugging",
  "quiz.01.01.protocols",
  "quiz.01.02.origin",
  "quiz.01.02.dns",
  "prediction.01.02.url",
  "quiz.closure-binding",
  "prediction.lab.closure",
] as const;

export const activityIds = [
  ...assessmentIds,
  ...challengeModes.map((mode) => challengeSpecs[mode].id),
];

export function isCorrectSelection(
  selected: readonly number[],
  correct: number | readonly number[],
) {
  const expected = typeof correct === "number" ? [correct] : correct;
  return (
    expected.length > 0 &&
    new Set(expected).size === expected.length &&
    new Set(selected).size === selected.length &&
    selected.length === expected.length &&
    expected.every((value) => selected.includes(value))
  );
}

export type PreviewResult = {
  logs: string[];
  tests: { name: string; pass: boolean }[];
  error?: string;
};

export function previewFailure(error: string): PreviewResult {
  return { logs: [], tests: [], error };
}

/** Check shape and case order. A learner can still manipulate results in their own browser. */
export function normalizePreview(value: unknown, mode: PreviewMode): PreviewResult {
  if (!value || typeof value !== "object") return previewFailure("Invalid preview response.");
  const data = value as Partial<PreviewResult>;
  const logs = Array.isArray(data.logs)
    ? data.logs
        .filter((line): line is string => typeof line === "string")
        .slice(0, 100)
        .map((line) => line.slice(0, 1000))
    : [];
  if (typeof data.error === "string") return { logs, tests: [], error: data.error.slice(0, 2000) };
  if (mode === "lesson") return { logs, tests: [] };
  const cases = challengeSpecs[mode].cases;
  if (
    !Array.isArray(data.tests) ||
    data.tests.length !== cases.length ||
    cases.some(
      ({ name }, index) =>
        data.tests?.[index]?.name !== name || typeof data.tests?.[index]?.pass !== "boolean",
    )
  ) {
    return previewFailure("Invalid test response.");
  }
  return {
    logs,
    tests: cases.map(({ name }, i) => ({ name, pass: data.tests?.[i]?.pass === true })),
  };
}

export function allTestsPassed(result: PreviewResult, mode: PreviewMode): boolean {
  if (mode === "lesson" || result.error) return false;
  const cases = challengeSpecs[mode].cases;
  return (
    cases.length > 0 &&
    result.tests.length === cases.length &&
    cases.every(
      ({ name }, index) => result.tests[index]?.name === name && result.tests[index]?.pass,
    )
  );
}
