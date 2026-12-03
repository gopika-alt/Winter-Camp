export type Department = 'Engineering' | 'HR';

export type UserRole = 'employee' | 'hr';

export interface User {
  id: string;
  name: string;
  email: string;
  department: Department;
  role: UserRole;
}

export interface PolicySection {
  id: string;
  title: string;
  summary: string;
  body: string;
  keywords: string[];
  phrases: string[];
}

export interface PolicyDocument {
  id: string;
  title: string;
  access: 'general' | 'department';
  department?: Department;
  lastUpdated: string;
  sections: PolicySection[];
}

export interface CitationSource {
  ref: number;
  docId: string;
  docTitle: string;
  sectionId: string;
  sectionTitle: string;
  excerpt: string;
}

export type AnswerStatus = 'answered' | 'restricted' | 'not_found';

export interface AskResult {
  id: string;
  question: string;
  status: AnswerStatus;
  answerText: string;
  sources: CitationSource[];
  restrictedDepartment?: Department;
}

export interface TicketDraft {
  draftId: string;
  title: string;
  description: string;
  sourceQuestion?: string;
  createdTicketId?: string;
}

export interface HelpdeskTicket {
  id: string;
  draftId: string;
  title: string;
  description: string;
  requestedByEmail: string;
  department: Department;
  status: 'Open';
  createdAt: string;
}

export interface FeedbackEntry {
  id: string;
  question: string;
  useful: 'yes' | 'no';
  timestamp: string;
}

export type TabKey = 'ask' | 'helpdesk' | 'my-data';
