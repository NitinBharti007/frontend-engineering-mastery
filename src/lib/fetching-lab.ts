export type ScheduleMode = "sequential" | "parallel" | "limited";

export function boardSchedule(mode: ScheduleMode) {
  const requests = [
    { name: "Tasks", duration: 400 },
    { name: "Members", duration: 600 },
    { name: "Activity", duration: 300 },
  ];
  const slots = Array<number>(mode === "sequential" ? 1 : mode === "limited" ? 2 : 3).fill(0);
  const timeline = requests.map(({ name, duration }) => {
    const start = Math.min(...slots);
    const end = start + duration;
    slots[slots.indexOf(start)] = end;
    return { name, start, end };
  });
  return { timeline, total: Math.max(...slots) };
}

export type RacePolicy = "unguarded" | "guard" | "cancel";

export function searchRace(policy: RacePolicy, step: number) {
  const time = [0, 0, 100, 300, 900][step] ?? 900;
  const query = step === 0 ? "" : step === 1 ? "Design" : "Review";
  const first =
    step === 0
      ? "Not sent"
      : step >= 2 && policy === "cancel"
        ? "Canceled"
        : step < 4
          ? "In flight"
          : policy === "guard"
            ? "Ignored: stale request"
            : "Applied";
  const second = step < 2 ? "Not sent" : step === 2 ? "In flight" : "Applied";
  const title =
    step < 3
      ? null
      : step === 4 && policy === "unguarded"
        ? "Design task API"
        : "Review data model";
  return { time, query, first, second, title, mismatch: step === 4 && policy === "unguarded" };
}

export type InputPolicy = "every" | "debounce" | "throttle";

export function inputSchedule(policy: InputPolicy) {
  const events = [0, 100, 180, 600, 650];
  const interval = 250;
  let sends: number[];
  if (policy === "debounce") {
    sends = events
      .filter((time, i) => i === events.length - 1 || events[i + 1] - time >= interval)
      .map((time) => time + interval);
  } else if (policy === "throttle") {
    sends = [];
    for (const time of events) {
      if (!sends.length || time - sends[sends.length - 1] >= interval) sends.push(time);
    }
  } else {
    sends = [...events];
  }
  return { events, sends, interval };
}

export type RetryScenario = "temporary" | "limited" | "timeout" | "forbidden" | "write" | "persistent";

type Attempt = { start: number; outcome: string; note: string };

export function retryTrace(scenario: RetryScenario): Attempt[] {
  switch (scenario) {
    case "temporary":
    case "persistent":
      return [
        { start: 0, outcome: "503", note: "Wait 400 ms plus 80 ms of sample jitter." },
        { start: 480, outcome: "503", note: "Wait 800 ms plus 140 ms of sample jitter." },
        {
          start: 1420,
          outcome: scenario === "temporary" ? "200" : "503",
          note: scenario === "temporary" ? "Read succeeded." : "Attempt budget exhausted. Stop.",
        },
      ];
    case "limited":
      return [
        { start: 0, outcome: "429", note: "Respect the simulated Retry-After value of 2 seconds." },
        { start: 2000, outcome: "200", note: "Read succeeded." },
      ];
    case "timeout":
      return [
        { start: 0, outcome: "Timeout at 300 ms", note: "Read failed. Wait another 480 ms." },
        { start: 780, outcome: "200", note: "Read succeeded within the remaining budget." },
      ];
    case "forbidden":
      return [{ start: 0, outcome: "403", note: "Stop. Permission is not a transient failure." }];
    case "write":
      return [
        {
          start: 0,
          outcome: "Write timed out",
          note: "Outcome unknown. Reconcile server state; do not blindly repeat the write.",
        },
      ];
  }
}

export type BoardScenario = "healthy" | "members" | "tasks";

export function boardRecovery(scenario: BoardScenario, stage: number) {
  const tasks = stage === 0 ? "idle" : stage === 1 && scenario === "tasks" ? "failed" : "ready";
  const members =
    stage === 0 ? "idle" : stage === 1 && scenario === "members" ? "failed" : "ready";
  const taskRequests = stage === 0 ? 0 : stage === 2 && scenario === "tasks" ? 2 : 1;
  const memberRequests = stage === 0 ? 0 : stage === 2 && scenario === "members" ? 2 : 1;
  return { tasks, members, taskRequests, memberRequests };
}
