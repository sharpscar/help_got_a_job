import { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Grid,
  Typography,
  Box,
  Alert,
  Snackbar,
  CircularProgress,
  Paper,
  Button
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import SearchBar from '@/components/SearchBar';
import CompanyList from '@/components/CompanyList';
import AppliedJobsPanel from '@/components/AppliedJobsPanel';
import { SavedFile } from '@/components/ApplicationModal';
import { Company, ApplicationHistory } from '@/types';
import { LocalStorage } from '@/lib/storage';
import fileManager from '@/lib/fileManager';
import { determineJobField } from '@/utils/jobFieldMapper';
import axios from 'axios';

const CRAWLING_INTERVAL = 30 * 60 * 1000; // 30분마다 자동 크롤링

export default function Home() {
  // State management
  const [companies, setCompanies] = useState<Company[]>([]);
  const [applications, setApplications] = useState<ApplicationHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // File management (kept for future use if needed)
  const [savedFiles, setSavedFiles] = useState<SavedFile[]>([]);
  
  // Auto-crawling
  const [lastCrawlTime, setLastCrawlTime] = useState<Date | null>(null);
  const [nextCrawlTime, setNextCrawlTime] = useState<Date | null>(null);

  // Load initial data
  useEffect(() => {
    loadInitialData();
    loadSavedFiles();
    
    // Set up auto-crawling
    const interval = setInterval(handleAutoCrawling, CRAWLING_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      const savedCompanies = LocalStorage.loadCompanies();
      const savedApplications = LocalStorage.loadApplications();
      
      // Filter out mock data (companies with example.com links or test data patterns)
      const realCompanies = savedCompanies.filter(company => 
        !company.originalLink.includes('example.com') &&
        !company.name.includes('테크스타트업') &&
        !company.name.includes('글로벌IT') &&
        !company.name.includes('핀테크') &&
        !company.name.includes('데이터 사이언스') &&
        !company.hrContact.phone.startsWith('02-1234') &&
        !company.hrContact.phone.startsWith('02-2345')
      );
      
      // Migrate existing applications to add jobField if missing
      const migratedApplications = savedApplications.map(app => {
        if (!app.jobField) {
          const defaultKeywords = ['개발자'];
          const jobField = determineJobField(defaultKeywords, app.company.name);
          return { ...app, jobField };
        }
        return app;
      });
      
      // Update storage if data was modified
      if (realCompanies.length !== savedCompanies.length) {
        LocalStorage.saveCompanies(realCompanies);
        console.log(`Removed ${savedCompanies.length - realCompanies.length} mock data entries`);
      }
      
      if (migratedApplications.some((app, index) => app.jobField !== savedApplications[index]?.jobField)) {
        localStorage.setItem('gotojob_applications', JSON.stringify(migratedApplications));
        console.log('Migrated applications to include jobField');
      }
      
      setCompanies(realCompanies);
      setApplications(migratedApplications);
      
      // No automatic crawling on initial load - let user manually search
      // This prevents unwanted mock data on first visit
    } catch (error) {
      console.error('Failed to load initial data:', error);
      setError('초기 데이터 로드에 실패했습니다.');
    }
  }, []);

  const loadSavedFiles = useCallback(async () => {
    try {
      const files = await fileManager.getAllFiles();
      const fileList: SavedFile[] = files.map(file => ({
        id: file.id!.toString(),
        name: file.name,
        type: file.type,
        size: file.size,
        lastModified: file.lastModified
      }));
      setSavedFiles(fileList);
    } catch (error) {
      console.error('Failed to load saved files:', error);
    }
  }, []);

  const handleSearch = useCallback(async (keywords: string[]) => {
    setLoading(true);
    setError(null);
    
    try {
      let newCompanies: Company[];
      
      // Always use real crawling - no mock data mode
      {
        // Real crawling only - no fallbacks
        console.log('Starting actual crawling...');
        try {
          const response = await axios.post('/api/crawl', { keywords });
          
          if (!response.data.success) {
            throw new Error(response.data.error || '크롤링에 실패했습니다.');
          }
          
          newCompanies = response.data.companies;
          
          if (response.data.errors && response.data.errors.length > 0) {
            console.warn('Crawling warnings:', response.data.errors);
            setSuccess(`${newCompanies.length}개의 채용정보를 찾았습니다. (일부 사이트에서 오류 발생)`);
          }
          
          // If no companies found from crawling, show empty result
          if (newCompanies.length === 0) {
            console.log('No companies found from crawling');
            setSuccess(`검색된 채용정보가 없습니다. 다른 키워드로 검색해보세요. (키워드: ${keywords.join(', ')})`);
          }
        } catch (crawlError) {
          console.error('Crawling failed:', crawlError);
          newCompanies = []; // No fallback to mock data
          throw new Error(`크롤링에 실패했습니다: ${crawlError instanceof Error ? crawlError.message : '알 수 없는 오류'}`);
        }
      }

      // Filter out already applied companies
      const appliedCompanyIds = new Set(applications.map(app => app.companyId));
      const filteredCompanies = newCompanies.filter(company => !appliedCompanyIds.has(company.id));
      
      // Merge with existing companies and remove duplicates
      LocalStorage.addCompanies(filteredCompanies);
      const allCompanies = LocalStorage.getUnappliedCompanies();
      
      setCompanies(allCompanies);
      setLastCrawlTime(new Date());
      setNextCrawlTime(new Date(Date.now() + CRAWLING_INTERVAL));
      
      if (!success) {
        setSuccess(`${filteredCompanies.length}개의 새로운 채용정보를 찾았습니다.`);
      }
      
      // Save keywords for next auto-crawling
      LocalStorage.saveKeywords(keywords);
      
    } catch (error) {
      console.error('Search failed:', error);
      setError(error instanceof Error ? error.message : '검색에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }, [applications]);

  const handleAutoCrawling = useCallback(async () => {
    const keywords = LocalStorage.loadKeywords();
    console.log('Auto-crawling started with keywords:', keywords);
    await handleSearch(keywords); // Always use real crawling for auto-crawling
  }, [handleSearch]);

  const handleApplyToJob = useCallback((company: Company) => {
    // Simplified application process - no modal required
    try {
      // Get current search keywords to determine job field
      const currentKeywords = LocalStorage.loadKeywords();
      const jobField = determineJobField(currentKeywords, company.name);
      
      const applicationHistory: ApplicationHistory = {
        companyId: company.id,
        company: company,
        appliedDate: new Date().toISOString(),
        attachments: {}, // No attachments for simplified process
        notes: '간편 지원', // Simple note
        jobField: jobField // Add determined job field
      };

      // Save application
      LocalStorage.saveApplication(applicationHistory);
      LocalStorage.updateCompanyApplicationStatus(company.id);

      // Update state immediately
      const updatedApplications = [...applications, applicationHistory];
      const updatedCompanies = companies.filter(c => c.id !== company.id);
      
      setApplications(updatedApplications);
      setCompanies(updatedCompanies);
      
      setSuccess(`${company.name}에 지원이 완료되었습니다.`);
      
    } catch (error) {
      console.error('Application failed:', error);
      setError('지원 처리 중 오류가 발생했습니다.');
    }
  }, [applications, companies]);


  const handleExportData = useCallback(() => {
    try {
      const data = LocalStorage.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `gotojob-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setSuccess('데이터가 성공적으로 내보내졌습니다.');
    } catch (error) {
      setError('데이터 내보내기에 실패했습니다.');
    }
  }, []);

  const handleImportData = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        const success = LocalStorage.importData(data);
        
        if (success) {
          loadInitialData();
          setSuccess('데이터가 성공적으로 가져와졌습니다.');
        } else {
          setError('데이터 가져오기에 실패했습니다.');
        }
      } catch (error) {
        setError('잘못된 파일 형식입니다.');
      }
    };
    reader.readAsText(file);
    
    // Reset input
    event.target.value = '';
  }, [loadInitialData]);

  const handleClearData = useCallback(async () => {
    if (window.confirm('모든 데이터를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      try {
        LocalStorage.clearAll();
        await fileManager.clearAllFiles();
        
        setCompanies([]);
        setApplications([]);
        setSavedFiles([]);
        
        setSuccess('모든 데이터가 삭제되었습니다.');
      } catch (error) {
        setError('데이터 삭제 중 오류가 발생했습니다.');
      }
    }
  }, []);

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom align="center">
          GoToJob
        </Typography>
        <Typography variant="h6" component="h2" color="text.secondary" align="center">
          개발자를 위한 채용정보 크롤링 & 지원 관리 도구
        </Typography>
      </Box>

      {/* Status Information */}
      {(lastCrawlTime || nextCrawlTime) && (
        <Paper sx={{ p: 2, mb: 3, backgroundColor: 'grey.50' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              {lastCrawlTime && (
                <Typography variant="body2" color="text.secondary">
                  마지막 업데이트: {lastCrawlTime.toLocaleString()}
                </Typography>
              )}
              {nextCrawlTime && (
                <Typography variant="body2" color="text.secondary">
                  다음 자동 업데이트: {nextCrawlTime.toLocaleString()}
                </Typography>
              )}
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                size="small"
                startIcon={<DownloadIcon />}
                onClick={handleExportData}
              >
                백업
              </Button>
              
              <input
                accept="application/json"
                style={{ display: 'none' }}
                id="import-data"
                type="file"
                onChange={handleImportData}
              />
              <label htmlFor="import-data">
                <Button
                  component="span"
                  size="small"
                  startIcon={<UploadIcon />}
                >
                  복원
                </Button>
              </label>
              
              <Button
                size="small"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={handleClearData}
              >
                전체삭제
              </Button>
            </Box>
          </Box>
        </Paper>
      )}

      {/* Search Bar */}
      <SearchBar onSearch={handleSearch} isLoading={loading} />

      {/* Main Content */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <CompanyList 
            companies={companies}
            onApply={handleApplyToJob}
            loading={loading}
          />
        </Grid>
        
        <Grid item xs={12} md={4}>
          <AppliedJobsPanel applications={applications} />
        </Grid>
      </Grid>


      {/* Notifications */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
      >
        <Alert onClose={() => setError(null)} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!success}
        autoHideDuration={4000}
        onClose={() => setSuccess(null)}
      >
        <Alert onClose={() => setSuccess(null)} severity="success" sx={{ width: '100%' }}>
          {success}
        </Alert>
      </Snackbar>
    </Container>
  );
}