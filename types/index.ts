export interface Company {
  id: string;
  name: string;
  period: string;
  hrContact: {
    name: string;
    phone: string;
    email: string;
  };
  salary: string;
  location: string;
  applied: boolean;
  appliedDate?: string;
  originalLink: string;
  crawledDate: string;
}

export interface ApplicationHistory {
  companyId: string;
  company: Company;
  appliedDate: string;
  attachments: {
    resume?: string;
    coverLetter?: string;
    portfolio?: string;
  };
  notes: string;
  jobField: string; // 지원분야 (예: "백엔드 개발", "프론트엔드 개발")
}

export interface CrawlingResult {
  success: boolean;
  data: Company[];
  error?: string;
  source: 'indeed' | 'jobkorea' | 'saramin' | 'incruit' | 'albamon' | 'worknet' | 'alba' | 'jobplanet';
}

export interface SearchParams {
  keywords: string[];
  location?: string;
  experience?: string;
}