export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 28" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M20 3c4 4.5 4 13 0 20-4-7-4-15.5 0-20z" />
        <path d="M19.5 23C15 19 11 13 11.5 7.5c4 1.6 7.2 6.4 8 15.5" />
        <path d="M20.5 23c4.5-4 8.5-10 8-15.5-4 1.6-7.2 6.4-8 15.5" />
        <path d="M19 23.5c-5-1-10.5-4.5-13-9.5 4-.6 9 2.6 13 9.5" />
        <path d="M21 23.5c5-1 10.5-4.5 13-9.5-4-.6-9 2.6-13 9.5" />
        <path d="M8 25.5h24" />
      </g>
    </svg>
  );
}
