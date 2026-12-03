import { SAMPLE_USERS } from '../data/policies';
import { User } from '../types/policy';

interface SignInViewProps {
  onSignIn: (user: User) => void;
}

export function SignInView({ onSignIn }: SignInViewProps) {
  return (
    <section
      aria-labelledby="signin-heading"
      className="bg-white border border-slate-200 rounded-md p-6"
    >
      <h1 id="signin-heading" className="text-lg font-semibold text-slate-900">
        Sign in to PolicyDesk
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Choose a sample company account to preview role and department document access.
      </p>

      <div className="mt-5 divide-y divide-slate-200 border border-slate-200 rounded-md">
        {SAMPLE_USERS.map((account) => (
          <div
            key={account.id}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4"
          >
            <div>
              <p className="text-sm font-medium text-slate-900">{account.name}</p>
              <p className="text-sm text-slate-600 mt-0.5">
                {account.email} <span aria-hidden="true">·</span> {account.department}{' '}
                <span aria-hidden="true">·</span> {account.role}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSignIn(account)}
              className="px-4 py-2 text-sm font-medium text-white bg-[#0b5470] hover:bg-[#094359] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b5470]"
            >
              Sign in
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
