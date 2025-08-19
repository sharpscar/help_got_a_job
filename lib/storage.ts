import { Company, ApplicationHistory } from '@/types';

const COMPANIES_KEY = 'gotojob_companies';
const APPLICATIONS_KEY = 'gotojob_applications';
const KEYWORDS_KEY = 'gotojob_keywords';

export class LocalStorage {
  // Company data management
  static saveCompanies(companies: Company[]): void {
    try {
      const today = new Date().toISOString().split('T')[0]; // yyyy-MM-dd format
      const data = {
        date: today,
        companies: companies
      };
      localStorage.setItem(COMPANIES_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save companies:', error);
    }
  }

  static loadCompanies(): Company[] {
    try {
      const stored = localStorage.getItem(COMPANIES_KEY);
      if (!stored) return [];
      
      const data = JSON.parse(stored);
      return data.companies || [];
    } catch (error) {
      console.error('Failed to load companies:', error);
      return [];
    }
  }

  // Application history management
  static saveApplication(application: ApplicationHistory): void {
    try {
      const applications = this.loadApplications();
      applications.push(application);
      localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(applications));
    } catch (error) {
      console.error('Failed to save application:', error);
    }
  }

  static loadApplications(): ApplicationHistory[] {
    try {
      const stored = localStorage.getItem(APPLICATIONS_KEY);
      if (!stored) return [];
      
      return JSON.parse(stored);
    } catch (error) {
      console.error('Failed to load applications:', error);
      return [];
    }
  }

  static updateCompanyApplicationStatus(companyId: string): void {
    try {
      const companies = this.loadCompanies();
      const updatedCompanies = companies.map(company => 
        company.id === companyId 
          ? { ...company, applied: true, appliedDate: new Date().toISOString() }
          : company
      );
      this.saveCompanies(updatedCompanies);
    } catch (error) {
      console.error('Failed to update company application status:', error);
    }
  }

  // Search keywords management
  static saveKeywords(keywords: string[]): void {
    try {
      localStorage.setItem(KEYWORDS_KEY, JSON.stringify(keywords));
    } catch (error) {
      console.error('Failed to save keywords:', error);
    }
  }

  static loadKeywords(): string[] {
    try {
      const stored = localStorage.getItem(KEYWORDS_KEY);
      if (!stored) return ['C#', 'C++', '신입 개발자', '1년 이하 개발자', 'backend'];
      
      return JSON.parse(stored);
    } catch (error) {
      console.error('Failed to load keywords:', error);
      return ['C#', 'C++', '신입 개발자', '1년 이하 개발자', 'backend'];
    }
  }

  // Utility methods
  static clearAll(): void {
    try {
      localStorage.removeItem(COMPANIES_KEY);
      localStorage.removeItem(APPLICATIONS_KEY);
      localStorage.removeItem(KEYWORDS_KEY);
    } catch (error) {
      console.error('Failed to clear storage:', error);
    }
  }

  static exportData(): any {
    try {
      return {
        companies: this.loadCompanies(),
        applications: this.loadApplications(),
        keywords: this.loadKeywords(),
        exportDate: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to export data:', error);
      return null;
    }
  }

  static importData(data: any): boolean {
    try {
      if (data.companies) {
        this.saveCompanies(data.companies);
      }
      if (data.applications) {
        localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(data.applications));
      }
      if (data.keywords) {
        this.saveKeywords(data.keywords);
      }
      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }

  // Get companies that haven't been applied to
  static getUnappliedCompanies(): Company[] {
    const companies = this.loadCompanies();
    return companies.filter(company => !company.applied);
  }

  // Check if company already exists (prevent duplicates)
  static isCompanyExists(companyName: string, location: string): boolean {
    const companies = this.loadCompanies();
    return companies.some(company => 
      company.name.toLowerCase() === companyName.toLowerCase() && 
      company.location.toLowerCase() === location.toLowerCase()
    );
  }

  // Add new companies (merge with existing)
  static addCompanies(newCompanies: Company[]): void {
    try {
      const existingCompanies = this.loadCompanies();
      const filteredNewCompanies = newCompanies.filter(newCompany => 
        !this.isCompanyExists(newCompany.name, newCompany.location)
      );
      
      const mergedCompanies = [...existingCompanies, ...filteredNewCompanies];
      this.saveCompanies(mergedCompanies);
    } catch (error) {
      console.error('Failed to add companies:', error);
    }
  }
}