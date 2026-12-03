import { PolicyDocument, User } from '../types/policy';

export const SAMPLE_USERS: User[] = [
  {
    id: 'user-asha',
    name: 'Asha Nair',
    email: 'asha@acme.example',
    department: 'Engineering',
    role: 'employee',
  },
  {
    id: 'user-maya',
    name: 'Maya Lin',
    email: 'maya@acme.example',
    department: 'HR',
    role: 'hr',
  },
];

export const POLICY_DOCUMENTS: PolicyDocument[] = [
  {
    id: 'leave-policy',
    title: 'Leave Policy',
    access: 'general',
    lastUpdated: '2026-01-15',
    sections: [
      {
        id: 'annual-leave',
        title: 'Annual leave',
        summary: 'Every employee gets 24 days of paid annual leave in a calendar year.',
        body: 'Every employee gets 24 days of paid annual leave in a calendar year. Leave accrues monthly at 2 days per month and may be carried over up to a maximum of 5 unused days into the first quarter of the next calendar year. Requests of 3 or more consecutive days should be submitted at least 2 weeks in advance.',
        keywords: ['annual', 'leave', 'vacation', 'pto', 'holiday', 'holidays', 'time off', 'carryover', 'carry', 'accrue', 'accrual'],
        phrases: ['annual leave', 'paid annual leave', 'days of annual leave', 'vacation days', 'carry over'],
      },
      {
        id: 'sick-leave',
        title: 'Sick leave',
        summary: 'Full-time employees receive up to 10 days of paid sick leave per calendar year.',
        body: 'Full-time employees receive up to 10 days of paid sick leave per calendar year for personal illness or medical appointments. Notify your manager before your workday begins. A medical certificate is required for absences exceeding 3 consecutive working days.',
        keywords: ['sick', 'illness', 'medical', 'doctor', 'certificate', 'health', 'unwell', 'fever'],
        phrases: ['sick leave', 'sick days', 'medical certificate', 'doctor note'],
      },
      {
        id: 'parental-leave',
        title: 'Parental leave',
        summary: 'Primary caregivers receive 16 weeks of paid parental leave and secondary caregivers receive 6 weeks.',
        body: 'Primary caregivers are entitled to 16 weeks of paid parental leave, and secondary caregivers receive 6 weeks of paid parental leave. Leave may be taken within 12 months of birth, adoption, or foster placement.',
        keywords: ['parental', 'maternity', 'paternity', 'birth', 'adoption', 'caregiver', 'baby', 'family'],
        phrases: ['parental leave', 'maternity leave', 'paternity leave', 'primary caregiver'],
      },
      {
        id: 'public-holidays',
        title: 'Public holidays',
        summary: 'Employees observe 11 company-designated public holidays each calendar year.',
        body: 'Employees observe 11 company-designated public holidays each calendar year in addition to paid annual leave. If an operational team requires coverage on a public holiday, employees receive a compensatory day off within 30 days.',
        keywords: ['public', 'holiday', 'holidays', 'compensatory', 'bank'],
        phrases: ['public holidays', 'company holidays', 'bank holidays'],
      },
    ],
  },
  {
    id: 'code-of-conduct',
    title: 'Code of Conduct',
    access: 'general',
    lastUpdated: '2026-02-01',
    sections: [
      {
        id: 'respectful-workplace',
        title: 'Respectful workplace',
        summary: 'All employees must maintain a safe, inclusive environment free from harassment or discrimination.',
        body: 'All employees must treat colleagues, customers, and partners with dignity and respect. Harassment, bullying, retaliation, or discrimination of any kind is strictly prohibited and should be reported promptly to HR or through the anonymous ethics channel.',
        keywords: ['respect', 'respectful', 'workplace', 'harassment', 'discrimination', 'bullying', 'retaliation', 'conduct', 'behavior'],
        phrases: ['respectful workplace', 'code of conduct', 'harassment policy'],
      },
      {
        id: 'conflicts-of-interest',
        title: 'Conflicts of interest',
        summary: 'Employees must avoid and disclose any personal or financial conflict with company duties.',
        body: 'Employees must avoid situations where personal, family, or financial interests conflict with their responsibilities to Acme. Any outside employment, board service, or financial interest in a supplier or competitor must be disclosed in writing to Compliance.',
        keywords: ['conflict', 'conflicts', 'interest', 'outside', 'employment', 'moonlighting', 'competitor', 'supplier', 'disclosure'],
        phrases: ['conflict of interest', 'conflicts of interest', 'outside employment'],
      },
      {
        id: 'gifts-hospitality',
        title: 'Gifts and hospitality',
        summary: 'Employees may not accept gifts or hospitality valued above $50 from external vendors or partners.',
        body: 'Employees may not accept gifts, cash equivalents, or hospitality valued above $50 from vendors, clients, or external partners. Meals or event invitations exceeding $50 require prior written approval from your department manager and Compliance.',
        keywords: ['gift', 'gifts', 'hospitality', 'vendor', 'vendors', 'meal', 'bribe', 'client', 'present'],
        phrases: ['gifts and hospitality', 'accept a gift', 'vendor gift', 'gift limit'],
      },
      {
        id: 'confidentiality',
        title: 'Confidentiality and data handling',
        summary: 'Company and employee data must only be accessed on a need-to-know basis and kept confidential.',
        body: 'Confidential company, customer, and employee records must only be accessed on a need-to-know basis. Do not share internal documents, source code, or personal employee data outside approved company systems.',
        keywords: ['confidential', 'confidentiality', 'data', 'privacy', 'security', 'nda', 'secret', 'sharing'],
        phrases: ['confidential information', 'data handling', 'code of conduct'],
      },
    ],
  },
  {
    id: 'salary-bands',
    title: 'Salary Bands',
    access: 'department',
    department: 'HR',
    lastUpdated: '2026-03-10',
    sections: [
      {
        id: 'compensation-philosophy',
        title: 'Compensation philosophy',
        summary: 'Acme benchmarks base salaries at the 65th percentile of local technology market data.',
        body: 'Acme benchmarks base salaries at the 65th percentile of local technology market data. Salary bands are reviewed annually each April by HR and executive leadership.',
        keywords: ['compensation', 'philosophy', 'benchmark', 'percentile', 'review', 'merit', 'raise', 'salary', 'pay'],
        phrases: ['compensation philosophy', 'salary review', 'pay philosophy'],
      },
      {
        id: 'engineering-levels',
        title: 'Engineering levels',
        summary: 'Base salary bands for Engineering run from E1 ($85,000-$105,000) to E4 ($170,000-$210,000).',
        body: 'Approved base salary bands for Engineering roles are: E1 Junior ($85,000–$105,000), E2 Mid-Level ($105,000–$135,000), E3 Senior ($135,000–$170,000), and E4 Staff ($170,000–$210,000). Offers above the midpoint require HR Director approval.',
        keywords: ['salary', 'salaries', 'band', 'bands', 'pay', 'compensation', 'wage', 'range', 'e1', 'e2', 'e3', 'e4', 'level', 'levels', 'grade'],
        phrases: ['salary band', 'salary bands', 'pay band', 'pay bands', 'salary range', 'engineering levels'],
      },
      {
        id: 'bonus-equity',
        title: 'Annual bonus and equity',
        summary: 'Eligible roles participate in a 10%-20% target annual bonus and annual equity refreshers.',
        body: 'Full-time salaried employees participate in an annual performance bonus with targets of 10% (E1–E2), 15% (E3), and 20% (E4). Annual equity refreshers are granted based on level band and performance calibration.',
        keywords: ['bonus', 'equity', 'stock', 'rsu', 'options', 'target', 'incentive', 'compensation', 'salary'],
        phrases: ['annual bonus', 'equity refresher', 'target bonus'],
      },
    ],
  },
];
