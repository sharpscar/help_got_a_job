import { NextApiRequest, NextApiResponse } from 'next';
import jobCrawler from '@/lib/crawler';
import { Company } from '@/types';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { keywords } = req.body;

    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
      return res.status(400).json({ error: 'Keywords are required and must be an array' });
    }

    console.log('Starting crawling process with keywords:', keywords);

    const startTime = Date.now();
    const result = await jobCrawler.crawlAllSites(keywords);
    const endTime = Date.now();

    console.log(`Crawling completed in ${endTime - startTime}ms`);
    console.log(`Found ${result.allCompanies.length} companies`);
    console.log(`Errors: ${result.errors.length}`);

    // 성공적인 결과가 하나라도 있으면 성공으로 간주
    const hasSuccessfulResults = result.results.some(r => r.success);

    if (!hasSuccessfulResults) {
      return res.status(500).json({
        success: false,
        error: 'All crawling attempts failed',
        errors: result.errors,
        companies: []
      });
    }

    // 현재 날짜 기준으로 정렬 (최근 크롤링된 순)
    const sortedCompanies = result.allCompanies.sort((a, b) => 
      new Date(b.crawledDate).getTime() - new Date(a.crawledDate).getTime()
    );

    res.status(200).json({
      success: true,
      companies: sortedCompanies,
      crawlingResults: result.results,
      errors: result.errors,
      totalFound: result.allCompanies.length,
      crawlingTime: endTime - startTime
    });

  } catch (error) {
    console.error('Crawling API error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
      companies: []
    });
  }
}

// API 응답 타입 정의
export interface CrawlApiResponse {
  success: boolean;
  companies: Company[];
  crawlingResults?: any[];
  errors?: string[];
  totalFound?: number;
  crawlingTime?: number;
  error?: string;
  message?: string;
}