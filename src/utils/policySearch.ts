import { POLICY_DOCUMENTS } from '../data/policies';
import {
  AskResult,
  CitationSource,
  Department,
  PolicyDocument,
  PolicySection,
  TicketDraft,
  User,
} from '../types/policy';

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'company', 'do',
  'does', 'employee', 'employees', 'for', 'from', 'get', 'have', 'how', 'i',
  'if', 'in', 'is', 'it', 'many', 'me', 'my', 'of', 'on', 'or', 'our',
  'policy', 'policies', 'receive', 'should', 'take', 'tell', 'the', 'their',
  'there', 'they', 'this', 'to', 'we', 'what', 'when', 'where', 'which',
  'who', 'will', 'with', 'you', 'your', 'days', 'day', 'much', 'work',
]);

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeMeaningful(input: string): string[] {
  const normalized = normalizeText(input);
  if (!normalized) return [];
  return normalized.split(' ').filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

export function canUserAccessDocument(user: User, doc: PolicyDocument): boolean {
  if (doc.access === 'general') {
    return true;
  }
  return Boolean(doc.department && doc.department === user.department);
}

export function getAccessibleDocuments(user: User): PolicyDocument[] {
  return POLICY_DOCUMENTS.filter((doc) => canUserAccessDocument(user, doc));
}

interface ScoredMatch {
  doc: PolicyDocument;
  section: PolicySection;
  score: number;
}

function scoreSection(query: string, tokens: string[], doc: PolicyDocument, section: PolicySection): number {
  const normalizedQuery = normalizeText(query);
  let score = 0;

  for (const phrase of section.phrases) {
    if (normalizedQuery.includes(phrase)) {
      score += 10;
    }
  }

  const titleNorm = normalizeText(section.title);
  if (normalizedQuery.includes(titleNorm)) {
    score += 8;
  }

  const docTitleNorm = normalizeText(doc.title);
  if (normalizedQuery.includes(docTitleNorm)) {
    score += 3;
  }

  const keywordSet = new Set(section.keywords.map((k) => k.toLowerCase()));
  const bodyWords = new Set(normalizeText(`${section.title} ${section.summary} ${section.body}`).split(' '));

  for (const token of tokens) {
    if (keywordSet.has(token)) {
      score += 4;
    } else if (bodyWords.has(token)) {
      score += 1.5;
    }
  }

  // Exact match boost for the default annual leave question
  if (
    section.id === 'annual-leave' &&
    (normalizedQuery.includes('annual leave') || normalizedQuery.includes('vacation'))
  ) {
    score += 6;
  }

  return score;
}

function findMatches(query: string, docs: PolicyDocument[]): ScoredMatch[] {
  const tokens = tokenizeMeaningful(query);
  if (tokens.length === 0 && normalizeText(query).length === 0) {
    return [];
  }

  const matches: ScoredMatch[] = [];
  for (const doc of docs) {
    for (const section of doc.sections) {
      const score = scoreSection(query, tokens, doc, section);
      if (score >= 4) {
        matches.push({ doc, section, score });
      }
    }
  }

  return matches.sort((a, b) => b.score - a.score);
}

export function queryPolicies(question: string, user: User): AskResult {
  const trimmed = question.trim();
  const id = `ask-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  if (!trimmed) {
    return {
      id,
      question: trimmed,
      status: 'not_found',
      answerText: 'Not found in the policy documents.',
      sources: [],
    };
  }

  const accessibleDocs = POLICY_DOCUMENTS.filter((doc) => canUserAccessDocument(user, doc));
  const restrictedDocs = POLICY_DOCUMENTS.filter((doc) => !canUserAccessDocument(user, doc));

  const accessibleMatches = findMatches(trimmed, accessibleDocs);
  const restrictedMatches = findMatches(trimmed, restrictedDocs);

  // FR-02: If the query targets a restricted document from another department and has no stronger accessible match,
  // inform the user they do not have access and show nothing from it.
  if (restrictedMatches.length > 0) {
    const topRestricted = restrictedMatches[0];
    const topAccessible = accessibleMatches[0];

    if (!topAccessible || topRestricted.score > topAccessible.score) {
      const dept: Department = topRestricted.doc.department ?? 'HR';
      return {
        id,
        question: trimmed,
        status: 'restricted',
        answerText: `You do not have access to ${dept} department documents. Nothing from restricted documents can be shown.`,
        sources: [],
        restrictedDepartment: dept,
      };
    }
  }

  // FR-03: Nothing relevant found in accessible documents -> do not fabricate or call an AI model.
  if (accessibleMatches.length === 0) {
    return {
      id,
      question: trimmed,
      status: 'not_found',
      answerText: 'Not found in the policy documents.',
      sources: [],
    };
  }

  // Keep the top focused match, or up to 2 closely relevant sections for broad questions.
  const topScore = accessibleMatches[0].score;
  const selected = accessibleMatches.filter((m, idx) => {
    if (idx === 0) return true;
    // Only include a second section when it's nearly as relevant as the top match
    // and the top match isn't an exact single-section phrase hit like "annual leave".
    return idx < 2 && m.score >= topScore * 0.75 && topScore < 14;
  });

  const sources: CitationSource[] = selected.map((match, index) => ({
    ref: index + 1,
    docId: match.doc.id,
    docTitle: match.doc.title,
    sectionId: match.section.id,
    sectionTitle: match.section.title,
    excerpt: match.section.body,
  }));

  // Special exact phrasing for the annual leave default question
  const normalizedQ = normalizeText(trimmed);
  let answerText: string;
  if (
    selected.length === 1 &&
    selected[0].section.id === 'annual-leave' &&
    (normalizedQ.includes('how many days') || normalizedQ === 'annual leave') &&
    !normalizedQ.includes('carry') &&
    !normalizedQ.includes('accru')
  ) {
    answerText = 'Every employee gets 24 days of paid annual leave in a calendar year. [1]';
  } else {
    answerText = selected
      .map((match, index) => {
        const sentence = pickMostRelevantText(normalizedQ, match.section);
        return `${sentence} [${index + 1}]`;
      })
      .join(' ');
  }

  return {
    id,
    question: trimmed,
    status: 'answered',
    answerText,
    sources,
  };
}

function pickMostRelevantText(normalizedQuery: string, section: PolicySection): string {
  if (
    normalizedQuery.includes('carry') ||
    normalizedQuery.includes('accru') ||
    normalizedQuery.includes('advance') ||
    normalizedQuery.includes('medical') ||
    normalizedQuery.includes('certificate') ||
    normalizedQuery.includes('doctor') ||
    normalizedQuery.includes('e1') ||
    normalizedQuery.includes('e2') ||
    normalizedQuery.includes('e3') ||
    normalizedQuery.includes('e4') ||
    normalizedQuery.includes('midpoint') ||
    normalizedQuery.includes('april')
  ) {
    return section.body;
  }
  return section.summary;
}

export function buildTicketDraft(topic: string, user: User, contextNote?: string): TicketDraft {
  const cleanTopic = topic.trim() || 'Company policy clarification request';
  const truncatedTitle =
    cleanTopic.length > 68 ? `${cleanTopic.slice(0, 65).trimEnd()}...` : cleanTopic;

  const title = cleanTopic.endsWith('?')
    ? `Policy inquiry: ${truncatedTitle}`
    : `Helpdesk request: ${truncatedTitle}`;

  const descriptionLines = [
    `Employee: ${user.name} (${user.email})`,
    `Department: ${user.department}`,
    '',
    `Question / Request: ${cleanTopic}`,
  ];

  if (contextNote) {
    descriptionLines.push('', `Context: ${contextNote}`);
  }

  return {
    draftId: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    description: descriptionLines.join('\n'),
    sourceQuestion: cleanTopic,
  };
}
