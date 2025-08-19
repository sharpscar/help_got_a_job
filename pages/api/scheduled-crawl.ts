import { NextApiRequest, NextApiResponse } from 'next';
import jobCrawler from '@/lib/crawler';
import { format } from 'date-fns';

// 기본 크롤링 키워드 (환경 변수로 설정 가능)
const DEFAULT_KEYWORDS = [
  'C#', 'C++', '신입 개발자', '1년 이하 개발자', 'backend',
  'React', 'Node.js', 'JavaScript', 'TypeScript', 'Python'
];

// Vercel Cron Jobs용 스케줄링된 크롤링 API
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Vercel Cron Jobs에서만 호출되도록 보안 검증
  const cronSecret = process.env.CRON_SECRET || 'default-secret';
  const authHeader = req.headers.authorization;
  
  if (authHeader !== `Bearer ${cronSecret}`) {
    console.log('Unauthorized scheduled crawl attempt');
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // GET 요청만 허용 (Vercel Cron Jobs는 GET 사용)
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const startTime = Date.now();
  const timestamp = format(new Date(), 'yyyy-MM-dd HH:mm:ss');
  
  console.log(`[${timestamp}] Starting scheduled crawling...`);

  try {
    // 환경 변수에서 키워드 가져오기 (없으면 기본값 사용)
    const keywordsString = process.env.CRAWL_KEYWORDS;
    const keywords = keywordsString ? keywordsString.split(',').map(k => k.trim()) : DEFAULT_KEYWORDS;

    console.log(`[${timestamp}] Crawling with keywords:`, keywords);

    // 실제 크롤링 수행
    const result = await jobCrawler.crawlAllSites(keywords);
    const endTime = Date.now();
    const duration = endTime - startTime;

    // 결과 로깅
    console.log(`[${timestamp}] Scheduled crawling completed:`);
    console.log(`- Duration: ${duration}ms`);
    console.log(`- Total companies found: ${result.allCompanies.length}`);
    console.log(`- Successful sources: ${result.results.filter(r => r.success).length}`);
    console.log(`- Errors: ${result.errors.length}`);

    if (result.errors.length > 0) {
      console.log('Crawling errors:', result.errors);
    }

    // 크롤링 결과를 외부 저장소에 저장 (옵션)
    // 예: 데이터베이스, 파일 시스템, 클라우드 스토리지 등
    await saveCrawlingResults(result.allCompanies, timestamp);

    // 성공 응답
    res.status(200).json({
      success: true,
      timestamp,
      duration: `${duration}ms`,
      totalCompanies: result.allCompanies.length,
      successfulSources: result.results.filter(r => r.success).length,
      errors: result.errors,
      message: 'Scheduled crawling completed successfully'
    });

  } catch (error) {
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.error(`[${timestamp}] Scheduled crawling failed after ${duration}ms:`, error);
    
    res.status(500).json({
      success: false,
      timestamp,
      duration: `${duration}ms`,
      error: error instanceof Error ? error.message : 'Unknown error',
      message: 'Scheduled crawling failed'
    });
  }
}

// 크롤링 결과를 저장하는 함수 (구현 필요)
async function saveCrawlingResults(companies: any[], timestamp: string): Promise<void> {
  try {
    // 옵션 1: JSON 파일로 저장 (Vercel에서는 제한적)
    // const filename = `crawl-results-${format(new Date(), 'yyyy-MM-dd-HH-mm')}.json`;
    // await fs.writeFile(filename, JSON.stringify({ timestamp, companies }, null, 2));

    // 옵션 2: 외부 데이터베이스에 저장 (권장)
    // await database.saveCrawlingResults(companies, timestamp);

    // 옵션 3: 클라우드 스토리지에 저장
    // await cloudStorage.uploadCrawlingResults(companies, timestamp);

    // 현재는 로깅만 수행
    console.log(`[${timestamp}] Would save ${companies.length} companies to persistent storage`);
    
    // 결과 요약 로깅
    const companiesBySource: { [key: string]: number } = {};
    companies.forEach(company => {
      const source = company.originalLink.includes('saramin') ? 'Saramin' :
                    company.originalLink.includes('jobkorea') ? 'JobKorea' :
                    company.originalLink.includes('indeed') ? 'Indeed' : 'Unknown';
      companiesBySource[source] = (companiesBySource[source] || 0) + 1;
    });
    
    console.log(`[${timestamp}] Companies by source:`, companiesBySource);
    
  } catch (error) {
    console.error(`[${timestamp}] Failed to save crawling results:`, error);
    // 저장 실패해도 크롤링 자체는 성공으로 처리
  }
}

// 헬스 체크 및 수동 트리거를 위한 정보 제공
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '1mb',
    },
  },
}