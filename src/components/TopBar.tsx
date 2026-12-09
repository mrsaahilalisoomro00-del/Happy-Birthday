interface TopBarProps {
  recipientName: string;
  onOpenPersonalize: () => void;
}

export function TopBar({ recipientName, onOpenPersonalize }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white/75 backdrop-blur-md border-b border-rose-100/80">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#celebration"
          className="font-display text-lg font-semibold tracking-tight text-plum-950 whitespace-nowrap shrink-0"
        >
          {recipientName}&rsquo;s Birthday
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Celebration sections"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-plum-800/80"
        >
          <a
            href="#celebration"
            className="hover:text-rose-deep transition-colors whitespace-nowrap shrink-0"
          >
            Celebration
          </a>
          <a
            href="#message"
            className="hover:text-rose-deep transition-colors whitespace-nowrap shrink-0"
          >
            Message
          </a>
          <a
            href="#cake"
            className="hover:text-rose-deep transition-colors whitespace-nowrap shrink-0"
          >
            Cake
          </a>
          <a
            href="#memories"
            className="hover:text-rose-deep transition-colors whitespace-nowrap shrink-0"
          >
            Memories
          </a>
          <a
            href="#surprise"
            className="hover:text-rose-deep transition-colors whitespace-nowrap shrink-0"
          >
            Surprise
          </a>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenPersonalize}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-plum-950 rounded-lg hover:bg-plum-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 cursor-pointer whitespace-nowrap shrink-0"
          >
            Personalize
          </button>
        </div>
      </div>
    </header>
  );
}
