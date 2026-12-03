import { User } from '../types/policy';

interface HeaderProps {
  user: User | null;
  onSignOut: () => void;
}

export function Header({ user, onSignOut }: HeaderProps) {
  return (
    <header className="bg-[#0b5470] text-white">
      <div className="max-w-[700px] mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <span className="text-lg font-semibold tracking-tight whitespace-nowrap shrink-0">
          PolicyDesk
        </span>

        {user ? (
          <div className="flex items-center gap-4 text-sm min-w-0">
            <span className="text-white/95 truncate">
              {user.email} ({user.role})
            </span>
            <button
              type="button"
              onClick={onSignOut}
              className="text-white underline underline-offset-4 hover:text-white/80 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Sign out
            </button>
          </div>
        ) : (
          <span className="text-sm text-white/85 whitespace-nowrap shrink-0">
            Signed out
          </span>
        )}
      </div>
    </header>
  );
}
