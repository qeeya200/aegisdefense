/**
 * Full-viewport mesh gradient backdrop. Both SVGs are layered and cross-faded
 * by the active theme so switching modes never flashes an empty background.
 * Rendered as CSS background images because next/image's optimizer rejects
 * SVG sources by default.
 */
export function MeshBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#f8fafc] transition-colors duration-500 dark:bg-[#090d16] print:hidden"
    >
      <div className="absolute inset-0 bg-[url('/light.svg')] bg-cover bg-center bg-no-repeat opacity-100 transition-opacity duration-500 dark:opacity-0" />
      <div className="absolute inset-0 bg-[url('/dark.svg')] bg-cover bg-center bg-no-repeat opacity-0 transition-opacity duration-500 dark:opacity-100" />
    </div>
  );
}
