import { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Button,
  TextField,
  Alert,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  ExpandMore as ExpandMoreIcon,
  Refresh as RefreshIcon,
  BugReport as TestIcon
} from '@mui/icons-material';
import axios from 'axios';
import { format } from 'date-fns';

interface TestResult {
  success: boolean;
  analysis?: {
    totalCompanies: number;
    duration: string;
    sourceBreakdown: { [key: string]: number };
    sampleCompanies: any[];
    errors: string[];
    timestamp: string;
  };
  message?: string;
  error?: string;
}

export default function AdminPage() {
  const [testKeywords, setTestKeywords] = useState('C#,React,신입 개발자');
  const [testSource, setTestSource] = useState('');
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [scheduledResult, setScheduledResult] = useState<any>(null);

  const handleTestCrawl = async () => {
    setLoading(true);
    setTestResult(null);

    try {
      const keywords = testKeywords.split(',').map(k => k.trim()).filter(k => k);
      const requestBody: any = { keywords };
      
      if (testSource) {
        requestBody.source = testSource;
      }

      const response = await axios.post('/api/test-crawl', requestBody);
      setTestResult(response.data);
    } catch (error: any) {
      setTestResult({
        success: false,
        error: error.response?.data?.message || error.message || '테스트 실패',
        message: '크롤링 테스트 중 오류가 발생했습니다.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleScheduledCrawl = async () => {
    setLoading(true);
    setScheduledResult(null);

    try {
      // 개발환경에서 스케줄드 크롤링 테스트
      const response = await axios.get('/api/scheduled-crawl', {
        headers: {
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_CRON_SECRET || 'dev-secret-key-2024'}`
        }
      });
      setScheduledResult(response.data);
    } catch (error: any) {
      setScheduledResult({
        success: false,
        error: error.response?.data?.message || error.message || '스케줄드 크롤링 실패',
        message: '스케줄드 크롤링 테스트 중 오류가 발생했습니다.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        GoToJob 관리자 대시보드
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        크롤링 테스트 및 모니터링 도구
      </Typography>

      <Grid container spacing={3}>
        {/* 테스트 크롤링 섹션 */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              크롤링 테스트
            </Typography>
            
            <Box sx={{ mb: 2 }}>
              <TextField
                fullWidth
                label="테스트 키워드 (쉼표로 구분)"
                value={testKeywords}
                onChange={(e) => setTestKeywords(e.target.value)}
                placeholder="C#, React, 신입 개발자"
                sx={{ mb: 2 }}
              />
              
              <TextField
                fullWidth
                label="특정 소스 테스트 (선택사항)"
                value={testSource}
                onChange={(e) => setTestSource(e.target.value)}
                placeholder="saramin, jobkorea, indeed 중 하나"
                helperText="비어있으면 모든 소스 테스트"
                sx={{ mb: 2 }}
              />
            </Box>

            <Button
              variant="contained"
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <TestIcon />}
              onClick={handleTestCrawl}
              disabled={loading}
              fullWidth
            >
              {loading ? '테스트 중...' : '크롤링 테스트 실행'}
            </Button>
          </Paper>
        </Grid>

        {/* 스케줄드 크롤링 섹션 */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              스케줄드 크롤링 테스트
            </Typography>
            
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              2시간마다 자동 실행되는 크롤링을 수동으로 테스트합니다.
            </Typography>

            <Button
              variant="outlined"
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <PlayIcon />}
              onClick={handleScheduledCrawl}
              disabled={loading}
              fullWidth
            >
              {loading ? '실행 중...' : '스케줄드 크롤링 수동 실행'}
            </Button>
          </Paper>
        </Grid>

        {/* 테스트 결과 섹션 */}
        {testResult && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                테스트 결과
              </Typography>
              
              {testResult.success ? (
                <Alert severity="success" sx={{ mb: 2 }}>
                  테스트 크롤링이 성공적으로 완료되었습니다!
                </Alert>
              ) : (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {testResult.error || testResult.message}
                </Alert>
              )}

              {testResult.analysis && (
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Card>
                      <CardContent>
                        <Typography variant="h4" color="primary">
                          {testResult.analysis.totalCompanies}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          총 발견 회사수
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} sm={6} md={3}>
                    <Card>
                      <CardContent>
                        <Typography variant="h4" color="secondary">
                          {testResult.analysis.duration}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          실행 시간
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          소스별 결과
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          {Object.entries(testResult.analysis.sourceBreakdown).map(([source, count]) => (
                            <Chip
                              key={source}
                              label={`${source}: ${count}`}
                              color="primary"
                              variant="outlined"
                            />
                          ))}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>

                  {testResult.analysis.sampleCompanies.length > 0 && (
                    <Grid item xs={12}>
                      <Accordion>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                          <Typography variant="h6">
                            샘플 결과 ({testResult.analysis.sampleCompanies.length}개)
                          </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                          <List>
                            {testResult.analysis.sampleCompanies.map((company, index) => (
                              <ListItem key={index} divider>
                                <ListItemText
                                  primary={company.name}
                                  secondary={
                                    <Box>
                                      <Typography variant="body2">
                                        위치: {company.location} | 연봉: {company.salary}
                                      </Typography>
                                      <Typography variant="caption" color="text.secondary">
                                        {company.originalLink}
                                      </Typography>
                                    </Box>
                                  }
                                />
                              </ListItem>
                            ))}
                          </List>
                        </AccordionDetails>
                      </Accordion>
                    </Grid>
                  )}

                  {testResult.analysis.errors.length > 0 && (
                    <Grid item xs={12}>
                      <Alert severity="warning">
                        <Typography variant="subtitle2">
                          발생한 오류 ({testResult.analysis.errors.length}개):
                        </Typography>
                        <List dense>
                          {testResult.analysis.errors.map((error, index) => (
                            <ListItem key={index}>
                              <ListItemText primary={error} />
                            </ListItem>
                          ))}
                        </List>
                      </Alert>
                    </Grid>
                  )}
                </Grid>
              )}
            </Paper>
          </Grid>
        )}

        {/* 스케줄드 크롤링 결과 */}
        {scheduledResult && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                스케줄드 크롤링 결과
              </Typography>
              
              {scheduledResult.success ? (
                <Alert severity="success" sx={{ mb: 2 }}>
                  스케줄드 크롤링이 성공적으로 완료되었습니다!
                </Alert>
              ) : (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {scheduledResult.error || scheduledResult.message}
                </Alert>
              )}

              {scheduledResult.success && (
                <Box>
                  <Typography variant="body1">
                    실행 시간: {format(new Date(scheduledResult.timestamp), 'yyyy-MM-dd HH:mm:ss')}
                  </Typography>
                  <Typography variant="body1">
                    소요 시간: {scheduledResult.duration}
                  </Typography>
                  <Typography variant="body1">
                    발견된 회사 수: {scheduledResult.totalCompanies}
                  </Typography>
                  <Typography variant="body1">
                    성공한 소스 수: {scheduledResult.successfulSources}
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
        )}

        {/* 사용 가이드 */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              배포 및 설정 가이드
            </Typography>
            
            <Typography variant="subtitle2" gutterBottom>
              1. Vercel 환경 변수 설정:
            </Typography>
            <Box component="pre" sx={{ bgcolor: 'grey.100', p: 2, borderRadius: 1, mb: 2, fontSize: '0.875rem' }}>
{`CRON_SECRET=your-secure-random-string
CRAWL_KEYWORDS=C#,C++,신입 개발자,1년 이하 개발자,backend`}
            </Box>

            <Typography variant="subtitle2" gutterBottom>
              2. 스케줄링 확인:
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              vercel.json 파일에 설정된 크론 작업이 2시간마다 /api/scheduled-crawl을 호출합니다.
            </Typography>

            <Typography variant="subtitle2" gutterBottom>
              3. 모니터링:
            </Typography>
            <Typography variant="body2">
              Vercel 대시보드의 Functions 탭에서 크롤링 로그와 실행 상태를 확인할 수 있습니다.
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}