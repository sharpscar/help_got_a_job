import { NextApiRequest, NextApiResponse } from 'next';
import jobCrawler from '@/lib/crawler';

// 수동 테스트용 크롤링 API
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { keywords, source } = req.body;

    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
      return res.status(400).json({ error: 'Keywords are required and must be an array' });
    }

    console.log('Starting test crawling with keywords:', keywords);
    console.log('Target source:', source || 'all');

    const startTime = Date.now();
    let result;

    // 특정 소스만 테스트하거나 전체 테스트
    if (source === 'saramin') {
      const saramiResult = await jobCrawler.crawlSaramin(keywords);
      result = {
        results: [saramiResult],
        allCompanies: saramiResult.data,
        errors: saramiResult.success ? [] : [saramiResult.error || 'Saramin crawling failed']
      };
    } else if (source === 'jobkorea') {
      const jobkoreaResult = await jobCrawler.crawlJobKorea(keywords);
      result = {
        results: [jobkoreaResult],
        allCompanies: jobkoreaResult.data,
        errors: jobkoreaResult.success ? [] : [jobkoreaResult.error || 'JobKorea crawling failed']
      };
    } else if (source === 'indeed') {
      const indeedResult = await jobCrawler.crawlIndeed(keywords);
      result = {
        results: [indeedResult],
        allCompanies: indeedResult.data,
        errors: indeedResult.success ? [] : [indeedResult.error || 'Indeed crawling failed']
      };
    } else {
      // 전체 사이트 크롤링
      result = await jobCrawler.crawlAllSites(keywords);
    }

    const endTime = Date.now();
    const duration = endTime - startTime;

    console.log(`Test crawling completed in ${duration}ms`);
    console.log(`Found ${result.allCompanies.length} companies`);
    
    // 결과 분석
    const analysis = {
      totalCompanies: result.allCompanies.length,
      duration: `${duration}ms`,
      sourceBreakdown: {} as { [key: string]: number },
      sampleCompanies: result.allCompanies.slice(0, 3), // 처음 3개만 샘플로
      errors: result.errors || [],
      timestamp: new Date().toISOString()
    };

    // 소스별 회사 수 분석
    result.allCompanies.forEach(company => {
      const source = company.originalLink.includes('saramin') ? 'Saramin' :
                    company.originalLink.includes('jobkorea') ? 'JobKorea' :
                    company.originalLink.includes('indeed') ? 'Indeed' : 'Unknown';
      analysis.sourceBreakdown[source] = (analysis.sourceBreakdown[source] || 0) + 1;
    });

    res.status(200).json({
      success: true,
      message: 'Test crawling completed',
      analysis,
      rawResults: process.env.NODE_ENV === 'development' ? result.results : undefined
    });

  } catch (error) {
    console.error('Test crawling failed:', error);
    res.status(500).json({
      success: false,
      error: 'Test crawling failed',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '1mb',
    },
    // 테스트 API이므로 timeout을 늘림
    responseLimit: false,
  },
}