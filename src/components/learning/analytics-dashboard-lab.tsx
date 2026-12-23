"use client";

import { useState } from "react";

type Range = "7" | "30";
type Device = "all" | "mobile";
type Snapshot = {
  range: Range;
  device: Device;
  version: string;
  values: number[];
};

const button = "fem-action";

function makeSnapshot(range: Range, device: Device): Snapshot {
  const days = Number(range);
  const multiplier = device === "mobile" ? 0.65 : 1;
  return {
    range,
    device,
    version: "demo-" + range + "-" + device,
    values: Array.from({ length: days }, (_, i) =>
      Math.round((18 + (i % 7) * 4 + Math.floor(i / 7) * 2) * multiplier),
    ),
  };
}

export function AnalyticsDashboardLab() {
  const [range, setRange] = useState<Range>("7");
  const [device, setDevice] = useState<Device>("all");
  const [snapshot, setSnapshot] = useState<Snapshot>(() => makeSnapshot("7", "all"));
  const [phase, setPhase] = useState<"ready" | "loading" | "error">("ready");
  const [ignored, setIgnored] = useState(0);

  function select(nextRange: Range, nextDevice: Device) {
    setRange(nextRange);
    setDevice(nextDevice);
    setPhase("loading");
  }

  function resolve() {
    setSnapshot(makeSnapshot(range, device));
    setPhase("ready");
  }

  function staleArrival() {
    // A deliberately obsolete response is ignored instead of changing the current view.
    setIgnored((value) => value + 1);
  }

  const total = snapshot.values.reduce((sum, value) => sum + value, 0);
  const matched = snapshot.range === range && snapshot.device === device;
  const maximum = Math.max(...snapshot.values, 1);

  return (
    <section
      className="core-panel mdx-interaction web-lab"
      aria-label="Analytics dashboard workshop"
    >
      <div className="story-mission">
        <span className="eyebrow">ShopHub · Analytics</span>
        <strong>Keep every panel on the same snapshot</strong>
        <p>
          Change filters, simulate a delayed response, then compare the KPI, chart and table. All
          numbers are illustrative, not live business data.
        </p>
      </div>
      <div className="core-row core-wrap" role="group" aria-label="Dashboard filters">
        <label htmlFor="analytics-range">Date range</label>
        <select
          id="analytics-range"
          value={range}
          onChange={(event) => select(event.target.value as Range, device)}
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
        </select>
        <label htmlFor="analytics-device">Device</label>
        <select
          id="analytics-device"
          value={device}
          onChange={(event) => select(range, event.target.value as Device)}
        >
          <option value="all">All devices</option>
          <option value="mobile">Mobile only</option>
        </select>
      </div>
      <p role="status">
        Requested: {range} days · {device === "all" ? "all devices" : "mobile"}.
        {phase === "loading" ? " Waiting for matching data." : ""}
        {phase === "error" ? " Request failed. Retry with the same filters." : ""}
        {phase === "ready" ? " Snapshot ready." : ""}
      </p>
      <div className="core-row core-wrap" role="group" aria-label="Simulate network events">
        <button type="button" className={button} onClick={resolve}>
          {phase === "error" ? "Retry request" : "Resolve current request"}
        </button>
        <button type="button" className={button} onClick={staleArrival}>
          Deliver obsolete response
        </button>
        <button type="button" className={button} onClick={() => setPhase("error")}>
          Simulate API error
        </button>
      </div>
      <p className="story-insight" role="status">
        Obsolete responses ignored: {ignored}. Snapshot: {snapshot.version}.
        {!matched ? " Previous snapshot is held separately, never mislabeled as current." : ""}
      </p>
      {matched && phase === "ready" ? (
        <div className="grid gap-3">
          <div className="core-panel min-w-0 p-3">
            <strong>Revenue: ₹{(total * 100).toLocaleString("en-IN")}</strong>
            <p>One aggregate snapshot · {snapshot.values.length} daily points</p>
          </div>
          <div
            role="img"
            aria-label={
              "Daily revenue trend for " + snapshot.range + " days, in hundreds of rupees"
            }
            className="core-panel flex min-w-0 items-end gap-1 overflow-hidden p-3"
            style={{ height: 140 }}
          >
            {snapshot.values.map((value, index) => (
              <span
                key={index}
                aria-hidden="true"
                className="min-w-0 flex-1 rounded-t-sm bg-current opacity-60"
                style={{ height: (value / maximum) * 100 + "%" }}
              />
            ))}
          </div>
          <details>
            <summary>Accessible daily revenue table</summary>
            <div className="max-w-full overflow-x-auto">
              <table>
                <caption>Daily illustrative revenue, in rupees</caption>
                <thead>
                  <tr>
                    <th scope="col">Day</th>
                    <th scope="col">Revenue (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {snapshot.values.map((value, index) => (
                    <tr key={index}>
                      <th scope="row">Day {index + 1}</th>
                      <td>{(value * 100).toLocaleString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      ) : (
        <p role="status">
          {phase === "error"
            ? "Unable to load the requested dashboard. Choose Retry request."
            : "No current-filter chart is displayed until its matching snapshot arrives."}
        </p>
      )}
      <p>
        <strong>Why it works:</strong> A response must match the selected range and device. Real
        applications use a complete query key, server authorization, runtime validation and an as-of
        timestamp. This is a deterministic teaching simulation.
      </p>
    </section>
  );
}
