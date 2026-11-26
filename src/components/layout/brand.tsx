import Link from "next/link";

export function Brand() {
  return (
    <Link href="/" className="fem-brand" aria-label="Frontend Engineering Mastery overview">
      <span className="fem-logo" aria-hidden="true">
        <svg
          viewBox="0 0 28 28"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 6H5v16h5m8-16h5v16h-5M16 8l-4 12" />
          <circle cx="23" cy="5" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <span className="fem-brand-text">
        <strong>
          frontend<span className="text-primary">.</span>engineering
        </strong>
        <small>MASTERY / HANDBOOK</small>
      </span>
    </Link>
  );
}
