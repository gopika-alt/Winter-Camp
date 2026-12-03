import { FormEvent, useState } from 'react';
import { AskResult } from '../types/policy';

interface AskTabProps {
  question: string;
  onQuestionChange: (value: string) => void;
  onAsk: (question: string) => void;
  result: AskResult | null;
  feedbackChoice: 'yes' | 'no' | null;
  onFeedback: (useful: 'yes' | 'no') => void;
  onRaiseTicket: (question: string, contextNote?: string) => void;
}

const SAMPLE_QUESTIONS = [
  { label: 'Annual leave', query: 'How many days of annual leave do I get?' },
  { label: 'Gifts policy', query: 'Can I accept a gift from a vendor?' },
  { label: 'Salary bands', query: 'What are the engineering salary bands?' },
  { label: 'Office parking', query: 'Where is employee parking located?' },
];

export function AskTab({
  question,
  onQuestionChange,
  onAsk,
  result,
  feedbackChoice,
  onFeedback,
  onRaiseTicket,
}: AskTabProps) {
  const [expandedSourceRef, setExpandedSourceRef] = useState<number | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setExpandedSourceRef(null);
    onAsk(question);
  };

  const handleTrySample = (sampleQuery: string) => {
    onQuestionChange(sampleQuery);
    setExpandedSourceRef(null);
    onAsk(sampleQuery);
  };

  return (
    <div className="space-y-4">
      <section
        aria-labelledby="ask-card-heading"
        className="bg-white border border-slate-200 rounded-md p-5"
      >
        <h2 id="ask-card-heading" className="text-base font-semibold text-slate-900">
          Ask about company policy
        </h2>

        <form onSubmit={handleSubmit} className="mt-4">
          <label
            htmlFor="policy-question"
            className="block text-sm font-medium text-slate-700"
          >
            Your question
          </label>
          <div className="mt-1.5 flex flex-col sm:flex-row gap-2">
            <input
              id="policy-question"
              type="text"
              value={question}
              onChange={(e) => onQuestionChange(e.target.value)}
              placeholder="Ask a question about company policy..."
              className="flex-1 min-w-0 px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0b5470] focus:ring-1 focus:ring-[#0b5470]"
            />
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium text-white bg-[#0b5470] hover:bg-[#094359] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b5470]"
            >
              Ask
            </button>
          </div>
        </form>

        <p className="mt-3 text-xs text-slate-500 leading-relaxed">
          Answers are written by software from your documents and can be wrong. Check the source before acting. Do not type personal details.
        </p>

        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span>Try:</span>
          {SAMPLE_QUESTIONS.map((item, idx) => (
            <span key={item.label} className="inline-flex items-center gap-2">
              {idx > 0 && <span aria-hidden="true">·</span>}
              <button
                type="button"
                onClick={() => handleTrySample(item.query)}
                className="text-[#0b5470] hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
              >
                {item.label}
              </button>
            </span>
          ))}
        </div>
      </section>

      {result && (
        <section
          aria-labelledby="answer-card-heading"
          className="bg-white border border-slate-200 rounded-md p-5"
        >
          <h2 id="answer-card-heading" className="text-base font-semibold text-slate-900">
            Answer
          </h2>

          <p className="mt-3 text-sm text-slate-800 leading-relaxed">
            {result.answerText}
          </p>

          {result.status === 'answered' && result.sources.length > 0 && (
            <>
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-slate-900">Sources</h3>
                <ul className="mt-1.5 space-y-2 text-sm text-slate-700 list-disc pl-5">
                  {result.sources.map((source) => {
                    const isExpanded = expandedSourceRef === source.ref;
                    return (
                      <li key={`${source.docId}-${source.sectionId}`}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span>
                            [{source.ref}] {source.docTitle}: {source.sectionTitle}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSourceRef(isExpanded ? null : source.ref)
                            }
                            className="text-xs text-[#0b5470] hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
                          >
                            {isExpanded ? 'Hide excerpt' : 'View excerpt'}
                          </button>
                        </div>
                        {isExpanded && (
                          <p className="mt-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded p-2.5 leading-relaxed">
                            {source.excerpt}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-sm text-slate-700">Was this useful?</span>
                  <button
                    type="button"
                    onClick={() => onFeedback('yes')}
                    aria-pressed={feedbackChoice === 'yes'}
                    className={`px-3 py-1 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                      feedbackChoice === 'yes'
                        ? 'bg-[#0b5470] text-white border-[#0b5470]'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => onFeedback('no')}
                    aria-pressed={feedbackChoice === 'no'}
                    className={`px-3 py-1 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                      feedbackChoice === 'no'
                        ? 'bg-slate-800 text-white border-slate-800'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    No
                  </button>
                </div>

                {feedbackChoice === 'yes' && (
                  <span className="text-xs text-slate-500">
                    Feedback recorded.
                  </span>
                )}
                {feedbackChoice === 'no' && (
                  <button
                    type="button"
                    onClick={() =>
                      onRaiseTicket(
                        result.question,
                        'Employee marked the policy answer as not useful.'
                      )
                    }
                    className="text-xs font-medium text-[#0b5470] hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
                  >
                    Raise a Helpdesk ticket
                  </button>
                )}
              </div>
            </>
          )}

          {result.status === 'restricted' && (
            <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Access restricted to {result.restrictedDepartment} department members.
              </p>
              <button
                type="button"
                onClick={() =>
                  onRaiseTicket(
                    result.question,
                    `Access request or inquiry regarding ${result.restrictedDepartment ?? 'restricted'} policy.`
                  )
                }
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#0b5470] hover:bg-[#094359] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Raise a Helpdesk ticket
              </button>
            </div>
          )}

          {result.status === 'not_found' && (
            <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                No matching policy section was found, so no automated answer was generated.
              </p>
              <button
                type="button"
                onClick={() =>
                  onRaiseTicket(
                    result.question,
                    'No matching answer found in accessible policy documents.'
                  )
                }
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#0b5470] hover:bg-[#094359] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Raise a Helpdesk ticket
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
