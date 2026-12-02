import { counterText } from "./counter.mjs";

const root = document.querySelector("#counter");
const value = document.querySelector("#counter-value");
const button = document.querySelector("#complete");
const status = document.querySelector("#counter-status");
let count = Number(root.dataset.initialCount);

// This tiny vanilla-JavaScript attachment is a teaching analogy, not React hydration.
if (value.textContent !== counterText(count)) {
  status.textContent = "Initial markup mismatch; behavior not attached.";
} else {
  button.addEventListener("click", () => {
    count += 1;
    value.textContent = counterText(count);
  });
  button.disabled = false;
  status.textContent = "Interactive; existing HTML retained.";
}
