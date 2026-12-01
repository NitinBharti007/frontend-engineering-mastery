"use client";

import { useId, useState, type ReactNode } from "react";

type TabItem = { label: string; content: ReactNode };

/** Accessible horizontal tabs. Keep panels mounted so switching does not reset a lab. */
export function Tabs({ label, items }: { label: string; items: readonly TabItem[] }) {
  const id = useId();
  const [selected, setSelected] = useState(0);
  if (!items.length) return null;
  const active = Math.min(selected, items.length - 1);

  return (
    <div className="doc-tabs">
      <div className="doc-tablist" role="tablist" aria-label={label}>
        {items.map((item, index) => (
          <button
            key={index}
            id={id + "-tab-" + index}
            type="button"
            role="tab"
            tabIndex={active === index ? 0 : -1}
            aria-selected={active === index}
            aria-controls={id + "-panel-" + index}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => {
              let next = index;
              switch (event.key) {
                case "ArrowRight":
                  next = (index + 1) % items.length;
                  break;
                case "ArrowLeft":
                  next = (index - 1 + items.length) % items.length;
                  break;
                case "Home":
                  next = 0;
                  break;
                case "End":
                  next = items.length - 1;
                  break;
                default:
                  return;
              }
              event.preventDefault();
              setSelected(next);
              document.getElementById(id + "-tab-" + next)?.focus();
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item, index) => (
        <div
          key={index}
          id={id + "-panel-" + index}
          role="tabpanel"
          aria-labelledby={id + "-tab-" + index}
          tabIndex={0}
          hidden={active !== index}
          className="doc-tabpanel"
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
