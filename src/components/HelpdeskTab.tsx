import { FormEvent, useEffect, useState } from 'react';
import { HelpdeskTicket, TicketDraft } from '../types/policy';

interface HelpdeskTabProps {
  draft: TicketDraft;
  onUpdateDraft: (updated: Partial<Pick<TicketDraft, 'title' | 'description'>>) => void;
  onGenerateDraft: (topic: string) => void;
  onConfirmDraft: (draft: TicketDraft) => void;
  isDraftConfirmed: boolean;
  tickets: HelpdeskTicket[];
}

export function HelpdeskTab({
  draft,
  onUpdateDraft,
  onGenerateDraft,
  onConfirmDraft,
  isDraftConfirmed,
  tickets,
}: HelpdeskTabProps) {
  const [topicInput, setTopicInput] = useState(draft.sourceQuestion ?? '');

  useEffect(() => {
    setTopicInput(draft.sourceQuestion ?? '');
  }, [draft.draftId, draft.sourceQuestion]);

  const handleNewDraft = (event: FormEvent) => {
    event.preventDefault();
    onGenerateDraft(topicInput);
  };

  return (
    <div className="space-y-4">
      <section
        aria-labelledby="helpdesk-draft-heading"
        className="bg-white border border-slate-200 rounded-md p-5"
      >
        <h2 id="helpdesk-draft-heading" className="text-base font-semibold text-slate-900">
          Helpdesk ticket assistant
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Describe what you need help with to prepare a draft. Nothing is created until you click Confirm.
        </p>

        <form onSubmit={handleNewDraft} className="mt-3 flex flex-col sm:flex-row gap-2">
          <label htmlFor="helpdesk-topic" className="sr-only">
            Topic for new ticket draft
          </label>
          <input
            id="helpdesk-topic"
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            placeholder="e.g., Clarification on employee parking or leave carry-over"
            className="flex-1 min-w-0 px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0b5470] focus:ring-1 focus:ring-[#0b5470]"
          />
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Draft ticket
          </button>
        </form>

        <div className="mt-5 pt-5 border-t border-slate-200">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Drafted ticket
            </h3>
            <span className="text-xs text-slate-500">
              {isDraftConfirmed ? 'Confirmed' : 'Not yet created'}
            </span>
          </div>

          <div className="mt-3 space-y-3">
            <div>
              <label
                htmlFor="draft-title"
                className="block text-xs font-medium text-slate-700"
              >
                Title
              </label>
              <input
                id="draft-title"
                type="text"
                value={draft.title}
                disabled={isDraftConfirmed}
                onChange={(e) => onUpdateDraft({ title: e.target.value })}
                className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-md disabled:bg-slate-50 disabled:text-slate-600 focus:outline-none focus:border-[#0b5470] focus:ring-1 focus:ring-[#0b5470]"
              />
            </div>

            <div>
              <label
                htmlFor="draft-description"
                className="block text-xs font-medium text-slate-700"
              >
                Description
              </label>
              <textarea
                id="draft-description"
                rows={5}
                value={draft.description}
                disabled={isDraftConfirmed}
                onChange={(e) => onUpdateDraft({ description: e.target.value })}
                className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-md disabled:bg-slate-50 disabled:text-slate-600 focus:outline-none focus:border-[#0b5470] focus:ring-1 focus:ring-[#0b5470]"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={isDraftConfirmed || !draft.title.trim()}
              onClick={() => onConfirmDraft(draft)}
              className="px-5 py-2 text-sm font-medium text-white bg-[#0b5470] hover:bg-[#094359] disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b5470]"
            >
              {isDraftConfirmed ? 'Confirmed' : 'Confirm'}
            </button>

            {isDraftConfirmed && draft.createdTicketId && (
              <p className="text-xs text-slate-600">
                Ticket <span className="font-mono font-medium">{draft.createdTicketId}</span> created. Clicking again will not create a duplicate.
              </p>
            )}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="created-tickets-heading"
        className="bg-white border border-slate-200 rounded-md p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id="created-tickets-heading" className="text-base font-semibold text-slate-900">
            Created tickets
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {tickets.length} {tickets.length === 1 ? 'ticket' : 'tickets'}
          </span>
        </div>

        {tickets.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No tickets created yet. Review the draft above and click Confirm to submit one.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-200">
            {tickets.map((ticket) => (
              <li key={ticket.id} className="py-3 first:pt-1 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-medium text-slate-900">
                    <span className="font-mono text-xs text-slate-600 mr-2">
                      {ticket.id}
                    </span>
                    {ticket.title}
                  </p>
                  <span className="text-xs text-slate-600 whitespace-nowrap">
                    {ticket.status} <span aria-hidden="true">·</span>{' '}
                    <span className="tabular-nums">{ticket.createdAt}</span>
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                  {ticket.description}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
