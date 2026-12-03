import { useState } from 'react';
import { FeedbackEntry, HelpdeskTicket, PolicyDocument, User } from '../types/policy';

interface MyDataTabProps {
  user: User;
  accessibleDocuments: PolicyDocument[];
  tickets: HelpdeskTicket[];
  feedbackHistory: FeedbackEntry[];
  onSignOut: () => void;
  onClearHistory: () => void;
}

export function MyDataTab({
  user,
  accessibleDocuments,
  tickets,
  feedbackHistory,
  onSignOut,
  onClearHistory,
}: MyDataTabProps) {
  const [openDocId, setOpenDocId] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <section
        aria-labelledby="profile-heading"
        className="bg-white border border-slate-200 rounded-md p-5"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id="profile-heading" className="text-base font-semibold text-slate-900">
            Your profile
          </h2>
          <button
            type="button"
            onClick={onSignOut}
            className="text-xs font-medium text-[#0b5470] hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
          >
            Switch account
          </button>
        </div>

        <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
          <div>
            <dt className="text-xs text-slate-500">Name</dt>
            <dd className="text-slate-900 font-medium">{user.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Email</dt>
            <dd className="text-slate-900">{user.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Department</dt>
            <dd className="text-slate-900">{user.department}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Role</dt>
            <dd className="text-slate-900">{user.role}</dd>
          </div>
        </dl>
      </section>

      <section
        aria-labelledby="accessible-docs-heading"
        className="bg-white border border-slate-200 rounded-md p-5"
      >
        <h2 id="accessible-docs-heading" className="text-base font-semibold text-slate-900">
          Documents you can access
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          PolicyDesk only searches general company documents and documents assigned to the {user.department} department.
        </p>

        <ul className="mt-3 divide-y divide-slate-200">
          {accessibleDocuments.map((doc) => {
            const isOpen = openDocId === doc.id;
            const accessLabel =
              doc.access === 'general' ? 'General' : `${doc.department} only`;
            return (
              <li key={doc.id} className="py-3 first:pt-1 last:pb-0">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{doc.title}</p>
                    <p className="text-xs text-slate-500">
                      {accessLabel} <span aria-hidden="true">·</span>{' '}
                      <span className="tabular-nums">{doc.sections.length} sections</span>{' '}
                      <span aria-hidden="true">·</span> Updated{' '}
                      <span className="tabular-nums">{doc.lastUpdated}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenDocId(isOpen ? null : doc.id)}
                    className="text-xs font-medium text-[#0b5470] hover:underline underline-offset-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isOpen ? 'Hide sections' : 'Read policy'}
                  </button>
                </div>

                {isOpen && (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-3">
                    {doc.sections.map((section) => (
                      <div key={section.id}>
                        <h3 className="text-xs font-semibold text-slate-800">
                          {section.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                          {section.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section
        aria-labelledby="activity-heading"
        className="bg-white border border-slate-200 rounded-md p-5"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id="activity-heading" className="text-base font-semibold text-slate-900">
            Session activity
          </h2>
          {(tickets.length > 0 || feedbackHistory.length > 0) && (
            <button
              type="button"
              onClick={onClearHistory}
              className="text-xs text-slate-600 hover:text-slate-900 underline underline-offset-2 cursor-pointer whitespace-nowrap"
            >
              Clear history
            </button>
          )}
        </div>

        <p className="mt-2 text-xs text-slate-500 tabular-nums">
          {tickets.length} helpdesk {tickets.length === 1 ? 'ticket' : 'tickets'} submitted{' '}
          <span aria-hidden="true">·</span> {feedbackHistory.length} answer{' '}
          {feedbackHistory.length === 1 ? 'rating' : 'ratings'} recorded
        </p>

        {feedbackHistory.length > 0 && (
          <ul className="mt-3 divide-y divide-slate-200">
            {feedbackHistory.map((item) => (
              <li key={item.id} className="py-2 flex items-baseline justify-between gap-3 text-xs">
                <span className="text-slate-700 truncate">{item.question}</span>
                <span className="text-slate-500 whitespace-nowrap shrink-0">
                  Useful: {item.useful === 'yes' ? 'Yes' : 'No'} <span aria-hidden="true">·</span>{' '}
                  <span className="tabular-nums">{item.timestamp}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
