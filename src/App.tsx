import { useCallback, useMemo, useRef, useState } from 'react';
import { AskTab } from './components/AskTab';
import { Header } from './components/Header';
import { HelpdeskTab } from './components/HelpdeskTab';
import { MyDataTab } from './components/MyDataTab';
import { SignInView } from './components/SignInView';
import { SAMPLE_USERS } from './data/policies';
import {
  AskResult,
  FeedbackEntry,
  HelpdeskTicket,
  TabKey,
  TicketDraft,
  User,
} from './types/policy';
import {
  buildTicketDraft,
  getAccessibleDocuments,
  queryPolicies,
} from './utils/policySearch';

const DEFAULT_QUESTION = 'How many days of annual leave do I get?';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'ask', label: 'Ask' },
  { key: 'helpdesk', label: 'Helpdesk' },
  { key: 'my-data', label: 'My data' },
];

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(SAMPLE_USERS[0]);
  const [activeTab, setActiveTab] = useState<TabKey>('ask');
  const [question, setQuestion] = useState<string>(DEFAULT_QUESTION);
  const [askResult, setAskResult] = useState<AskResult | null>(null);
  const [feedbackByResultId, setFeedbackByResultId] = useState<
    Record<string, 'yes' | 'no'>
  >({});
  const [feedbackHistory, setFeedbackHistory] = useState<FeedbackEntry[]>([]);
  const [draft, setDraft] = useState<TicketDraft>(() =>
    buildTicketDraft(DEFAULT_QUESTION, SAMPLE_USERS[0])
  );
  const [tickets, setTickets] = useState<HelpdeskTicket[]>([]);
  const [confirmedDraftIds, setConfirmedDraftIds] = useState<string[]>([]);
  const confirmedDraftIdsRef = useRef<Set<string>>(new Set());
  const nextTicketNumberRef = useRef<number>(1001);

  const accessibleDocuments = useMemo(() => {
    if (!currentUser) return [];
    return getAccessibleDocuments(currentUser);
  }, [currentUser]);

  const userTickets = useMemo(() => {
    if (!currentUser) return [];
    return tickets.filter((t) => t.requestedByEmail === currentUser.email);
  }, [currentUser, tickets]);

  const handleSignOut = useCallback(() => {
    setCurrentUser(null);
    setAskResult(null);
  }, []);

  const handleSignIn = useCallback((user: User) => {
    setCurrentUser(user);
    setActiveTab('ask');
    setAskResult(null);
    setDraft(buildTicketDraft(DEFAULT_QUESTION, user));
  }, []);

  const handleAsk = useCallback(
    (queryText: string) => {
      if (!currentUser) return;
      const result = queryPolicies(queryText, currentUser);
      setAskResult(result);
    },
    [currentUser]
  );

  const handleFeedback = useCallback(
    (useful: 'yes' | 'no') => {
      if (!askResult) return;
      const alreadyRated = feedbackByResultId[askResult.id];
      setFeedbackByResultId((prev) => ({
        ...prev,
        [askResult.id]: useful,
      }));
      if (!alreadyRated) {
        const entry: FeedbackEntry = {
          id: `fb-${Date.now()}`,
          question: askResult.question,
          useful,
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        };
        setFeedbackHistory((prev) => [entry, ...prev]);
      } else {
        setFeedbackHistory((prev) =>
          prev.map((item, idx) =>
            idx === 0 && item.question === askResult.question
              ? { ...item, useful }
              : item
          )
        );
      }
    },
    [askResult, feedbackByResultId]
  );

  const handleRaiseTicket = useCallback(
    (sourceQuestion: string, contextNote?: string) => {
      if (!currentUser) return;
      setDraft(buildTicketDraft(sourceQuestion, currentUser, contextNote));
      setActiveTab('helpdesk');
    },
    [currentUser]
  );

  const handleGenerateDraft = useCallback(
    (topic: string) => {
      if (!currentUser) return;
      setDraft(buildTicketDraft(topic, currentUser));
    },
    [currentUser]
  );

  const handleUpdateDraft = useCallback(
    (updated: Partial<Pick<TicketDraft, 'title' | 'description'>>) => {
      setDraft((prev) => {
        if (confirmedDraftIdsRef.current.has(prev.draftId)) {
          return prev;
        }
        return { ...prev, ...updated };
      });
    },
    []
  );

  const handleConfirmDraft = useCallback(
    (targetDraft: TicketDraft) => {
      if (!currentUser) return;
      // Strict synchronous idempotency check (FR-04): clicking Confirm again never creates a duplicate.
      if (confirmedDraftIdsRef.current.has(targetDraft.draftId)) {
        return;
      }
      confirmedDraftIdsRef.current.add(targetDraft.draftId);
      const ticketId = `HD-${nextTicketNumberRef.current}`;
      nextTicketNumberRef.current += 1;

      const newTicket: HelpdeskTicket = {
        id: ticketId,
        draftId: targetDraft.draftId,
        title: targetDraft.title.trim(),
        description: targetDraft.description.trim(),
        requestedByEmail: currentUser.email,
        department: currentUser.department,
        status: 'Open',
        createdAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setConfirmedDraftIds((prev) => [...prev, targetDraft.draftId]);
      setTickets((prev) => [newTicket, ...prev]);
      setDraft((currentDraft) =>
        currentDraft.draftId === targetDraft.draftId
          ? { ...currentDraft, createdTicketId: ticketId }
          : currentDraft
      );
    },
    [currentUser]
  );

  const handleClearHistory = useCallback(() => {
    setTickets([]);
    setFeedbackHistory([]);
    setFeedbackByResultId({});
    confirmedDraftIdsRef.current.clear();
    setConfirmedDraftIds([]);
    if (currentUser) {
      setDraft(buildTicketDraft(question || DEFAULT_QUESTION, currentUser));
    }
  }, [currentUser, question]);

  const isDraftConfirmed = confirmedDraftIds.includes(draft.draftId);

  return (
    <div className="min-h-screen bg-[#f3f4f6] text-slate-900">
      <Header user={currentUser} onSignOut={handleSignOut} />

      {currentUser ? (
        <>
          <nav
            aria-label="Primary sections"
            className="bg-white border-b border-slate-200"
          >
            <div className="max-w-[700px] mx-auto px-4 flex items-center gap-6">
              {TABS.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.key)}
                    className={`py-3 text-sm font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b5470] ${
                      isActive
                        ? 'border-[#0b5470] text-[#0b5470]'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </nav>

          <main className="max-w-[700px] mx-auto px-4 py-6">
            {activeTab === 'ask' && (
              <AskTab
                question={question}
                onQuestionChange={setQuestion}
                onAsk={handleAsk}
                result={askResult}
                feedbackChoice={
                  askResult ? (feedbackByResultId[askResult.id] ?? null) : null
                }
                onFeedback={handleFeedback}
                onRaiseTicket={handleRaiseTicket}
              />
            )}

            {activeTab === 'helpdesk' && (
              <HelpdeskTab
                draft={draft}
                onUpdateDraft={handleUpdateDraft}
                onGenerateDraft={handleGenerateDraft}
                onConfirmDraft={handleConfirmDraft}
                isDraftConfirmed={isDraftConfirmed}
                tickets={userTickets}
              />
            )}

            {activeTab === 'my-data' && (
              <MyDataTab
                user={currentUser}
                accessibleDocuments={accessibleDocuments}
                tickets={userTickets}
                feedbackHistory={feedbackHistory}
                onSignOut={handleSignOut}
                onClearHistory={handleClearHistory}
              />
            )}
          </main>
        </>
      ) : (
        <main className="max-w-[700px] mx-auto px-4 py-8">
          <SignInView onSignIn={handleSignIn} />
        </main>
      )}
    </div>
  );
}
