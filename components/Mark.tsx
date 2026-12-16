/** The dripping T. Keep in sync with app/icon.svg. */
export const MARK_PATH =
  "M10 8H54Q58 8 58 12V19Q58 23 54 23H51V39A4.5 4.5 0 0 1 42 39V23H38V53A6 6 0 0 1 26 53V23H22V30A4 4 0 0 1 14 30V23H10Q6 23 6 19V12Q6 8 10 8Z";

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d={MARK_PATH} fill="currentColor" />
    </svg>
  );
}
