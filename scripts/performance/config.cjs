const profile = process.env.FEM_PERF_PROFILE || "mobile";
if (!["mobile", "desktop"].includes(profile)) throw new Error("Invalid performance profile");
const desktop = profile === "desktop";
const mode = process.env.FEM_PERF_MODE || "full";
if (!["quick", "full"].includes(mode)) throw new Error("Invalid performance mode");
const outputDir = process.env.FEM_PERF_OUTPUT;
if (!outputDir) throw new Error("Set FEM_PERF_OUTPUT to a local report directory");

module.exports = {
  ci: {
    collect: {
      startServerCommand:
        "node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3931",
      startServerReadyPattern: "Ready",
      startServerReadyTimeout: 60000,
      url: (mode === "quick"
        ? JSON.parse(process.env.FEM_PERF_ROUTES || "[]")
        : [
            "/",
            "/roadmap",
            "/learn/web-internet-fundamentals/understanding-the-internet-and-the-web",
            "/learn/web-internet-fundamentals/urls-domains-and-dns",
          ]
      ).map((route) => "http://127.0.0.1:3931" + route),
      // Use three samples even for targeted checks so median assertions are meaningful.
      numberOfRuns: 3,
      settings: {
        ...(desktop ? { preset: "desktop" } : { formFactor: "mobile" }),
        chromeFlags: "--headless --no-sandbox --disable-dev-shm-usage",
      },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.85, aggregationMethod: "median" }],
        "categories:accessibility": ["error", { minScore: 0.95, aggregationMethod: "median" }],
        "largest-contentful-paint": [
          "error",
          { maxNumericValue: desktop ? 2500 : 3500, aggregationMethod: "median" },
        ],
        "total-blocking-time": ["error", { maxNumericValue: 300, aggregationMethod: "median" }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1, aggregationMethod: "median" }],
        "resource-summary:script:size": [
          "error",
          { maxNumericValue: 550000, aggregationMethod: "median" },
        ],
        "resource-summary:stylesheet:size": [
          "error",
          { maxNumericValue: 120000, aggregationMethod: "median" },
        ],
      },
    },
    upload: { target: "filesystem", outputDir },
  },
};
