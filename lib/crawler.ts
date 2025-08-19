import axios from 'axios';
import * as cheerio from 'cheerio';
import { Company, CrawlingResult } from '@/types';

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
];

const getRandomUserAgent = () => USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

class JobCrawler {
  private async makeRequest(url: string, retries = 3): Promise<string> {
    for (let i = 0; i < retries; i++) {
      try {
        const response = await axios.get(url, {
          headers: {
            'User-Agent': getRandomUserAgent(),
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'ko-KR,ko;q=0.8,en-US;q=0.5,en;q=0.3',
            'Accept-Encoding': 'gzip, deflate',
            'Connection': 'keep-alive',
          },
          timeout: 30000,
        });

        return response.data;
      } catch (error) {
        console.error(`Request failed (attempt ${i + 1}):`, error);
        if (i < retries - 1) {
          await delay(Math.pow(2, i) * 1000); // Exponential backoff
        } else {
          throw error;
        }
      }
    }
    throw new Error('Max retries exceeded');
  }

  private generateId(name: string, location: string): string {
    return `${name}_${location}_${Date.now()}`.replace(/\s+/g, '_');
  }

  async crawlSaramin(keywords: string[]): Promise<CrawlingResult> {
    try {
      const companies: Company[] = [];
      
      for (const keyword of keywords.slice(0, 3)) { // Limit to 3 keywords to avoid overloading
        try {
          const encodedQuery = encodeURIComponent(keyword);
          // 사람인 API-like endpoint (더 안정적)
          const url = `https://www.saramin.co.kr/zf_user/search/recruit?searchType=search&searchword=${encodedQuery}&recruitPage=1&recruitSort=reg_dt&recruitPageCount=20`;

          await delay(1000 + Math.random() * 2000); // Random delay 1-3 seconds
          const html = await this.makeRequest(url);
          const $ = cheerio.load(html);

          // Updated selectors based on current Saramin structure
          $('.item_recruit, .list_item').each((index, element) => {
            if (index >= 10) return false; // Limit results per keyword
            
            try {
              const $item = $(element);
              
              // More flexible selectors
              const name = $item.find('.corp_name a, .company_nm a, .area_corp .corp_name a').first().text().trim() ||
                          $item.find('[class*="corp"], [class*="company"]').first().text().trim();
              
              const period = $item.find('.job_date .date, .date, .area_date').first().text().trim() ||
                           $item.find('[class*="date"], [class*="period"]').first().text().trim();
              
              const location = $item.find('.job_condition .job_sector, .area_job .location, .work_place').first().text().trim() ||
                             $item.find('[class*="location"], [class*="place"]').first().text().trim();
              
              const salary = $item.find('.area_job .job_sector:contains("원"), .salary, [class*="salary"]').first().text().trim() || '회사내규';
              
              const linkElement = $item.find('h2.job_tit a, .job_tit a, .area_job .job_tit a, a[href*="/recruit/"]').first();
              const link = linkElement.attr('href') || '';
              const absoluteLink = link.startsWith('http') ? link : `https://www.saramin.co.kr${link}`;

              if (name && name !== '' && name.length > 1) {
                companies.push({
                  id: this.generateId(name, location || '미정'),
                  name,
                  period: period || '상시모집',
                  hrContact: {
                    name: '',
                    phone: '',
                    email: ''
                  },
                  salary: salary || '회사내규',
                  location: location || '서울',
                  applied: false,
                  originalLink: absoluteLink,
                  crawledDate: new Date().toISOString()
                });
              }
            } catch (error) {
              console.error('Error parsing saramin item:', error);
            }
          });
          
        } catch (keywordError) {
          console.error(`Failed to crawl keyword "${keyword}":`, keywordError);
          continue; // Continue with next keyword
        }
      }

      return {
        success: companies.length > 0,
        data: companies,
        source: 'saramin'
      };
    } catch (error) {
      console.error('Saramin crawling failed:', error);
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Unknown error',
        source: 'saramin'
      };
    }
  }

  async crawlJobKorea(keywords: string[]): Promise<CrawlingResult> {
    try {
      const companies: Company[] = [];
      
      for (const keyword of keywords.slice(0, 3)) { // Limit to 3 keywords
        try {
          const encodedQuery = encodeURIComponent(keyword);
          // JobKorea 검색 URL - robots.txt에서 허용된 패턴 사용
          const url = `https://www.jobkorea.co.kr/Search/?stext=${encodedQuery}&tabType=recruit&Page_No=1&orderBy=Date`;

          await delay(1500 + Math.random() * 2000); // Random delay 1.5-3.5 seconds
          const html = await this.makeRequest(url);
          const $ = cheerio.load(html);

          // Updated selectors for current JobKorea structure
          $('.list-default .list-post, .recruit-info, .list-item').each((index, element) => {
            if (index >= 10) return false; // Limit results per keyword
            
            try {
              const $item = $(element);
              
              // Flexible company name selectors
              const name = $item.find('.post-list-corp a, .corp-name a, .company a, .tit a').first().text().trim() ||
                          $item.find('[class*="corp"], [class*="company"]').first().text().trim();
              
              // Date/period selectors
              const period = $item.find('.post-list-info .date, .date, .info .date').first().text().trim() ||
                           $item.find('[class*="date"], [class*="period"]').first().text().trim();
              
              // Location selectors
              const location = $item.find('.post-list-info .location, .location, .area').first().text().trim() ||
                             $item.find('[class*="location"], [class*="area"], [class*="place"]').first().text().trim();
              
              // Salary selectors
              const salary = $item.find('.post-list-info .salary, .salary, .pay').first().text().trim() || '회사내규';
              
              // Link selectors
              const linkElement = $item.find('.post-list-title a, .tit a, h3 a, a[href*="/Recruit/"]').first();
              const link = linkElement.attr('href') || '';
              const absoluteLink = link.startsWith('http') ? link : `https://www.jobkorea.co.kr${link}`;

              if (name && name !== '' && name.length > 1) {
                companies.push({
                  id: this.generateId(name, location || '미정'),
                  name,
                  period: period || '상시모집',
                  hrContact: {
                    name: '',
                    phone: '',
                    email: ''
                  },
                  salary: salary || '회사내규',
                  location: location || '서울',
                  applied: false,
                  originalLink: absoluteLink,
                  crawledDate: new Date().toISOString()
                });
              }
            } catch (error) {
              console.error('Error parsing jobkorea item:', error);
            }
          });
          
        } catch (keywordError) {
          console.error(`Failed to crawl JobKorea for keyword "${keyword}":`, keywordError);
          continue;
        }
      }

      return {
        success: companies.length > 0,
        data: companies,
        source: 'jobkorea'
      };
    } catch (error) {
      console.error('JobKorea crawling failed:', error);
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Unknown error',
        source: 'jobkorea'
      };
    }
  }

  async crawlIndeed(keywords: string[]): Promise<CrawlingResult> {
    try {
      const companies: Company[] = [];
      
      for (const keyword of keywords.slice(0, 2)) { // Limit to 2 keywords for Indeed (stricter)
        try {
          const encodedQuery = encodeURIComponent(keyword);
          // Indeed Korea URL with proper parameters
          const url = `https://kr.indeed.com/jobs?q=${encodedQuery}&l=서울&sort=date&limit=10`;

          await delay(2000 + Math.random() * 3000); // Longer delay for Indeed (2-5 seconds)
          const html = await this.makeRequest(url);
          const $ = cheerio.load(html);

          // Updated selectors for current Indeed structure
          $('[data-testid="job-result"], .job_seen_beacon, .slider_container .slider_item').each((index, element) => {
            if (index >= 8) return false; // Limit results per keyword for Indeed
            
            try {
              const $item = $(element);
              
              // Flexible company name selectors for Indeed
              const name = $item.find('[data-testid="company-name"], .companyName, [class*="companyName"]').first().text().trim() ||
                          $item.find('span[title*="회사"], a[data-tn-element="companyName"]').first().text().trim();
              
              // Location selectors for Indeed
              const location = $item.find('[data-testid="job-location"], .companyLocation, [class*="Location"]').first().text().trim() ||
                             $item.find('[class*="location"], [data-testid*="location"]').first().text().trim();
              
              // Salary selectors for Indeed
              const salary = $item.find('[data-testid="job-salary"], .salary-snippet, [class*="salary"]').first().text().trim() || '회사내규';
              
              // Job title and link for Indeed
              const titleElement = $item.find('h2.jobTitle a, [data-testid="job-title"] a, h2 a[data-tn-element="jobTitle"]').first();
              const link = titleElement.attr('href') || '';
              const absoluteLink = link.startsWith('http') ? link : `https://kr.indeed.com${link}`;
              
              // Job posting date (Indeed specific)
              const dateElement = $item.find('[data-testid="job-age"], .date, [class*="date"]').first().text().trim();

              if (name && name !== '' && name.length > 1 && !name.includes('indeed')) {
                companies.push({
                  id: this.generateId(name, location || '미정'),
                  name,
                  period: dateElement || '채용시까지',
                  hrContact: {
                    name: '',
                    phone: '',
                    email: ''
                  },
                  salary: salary || '회사내규',
                  location: location || '서울',
                  applied: false,
                  originalLink: absoluteLink,
                  crawledDate: new Date().toISOString()
                });
              }
            } catch (error) {
              console.error('Error parsing indeed item:', error);
            }
          });
          
        } catch (keywordError) {
          console.error(`Failed to crawl Indeed for keyword "${keyword}":`, keywordError);
          continue;
        }
      }

      return {
        success: companies.length > 0,
        data: companies,
        source: 'indeed'
      };
    } catch (error) {
      console.error('Indeed crawling failed:', error);
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Unknown error',
        source: 'indeed'
      };
    }
  }

  async crawlIncruit(keywords: string[]): Promise<CrawlingResult> {
    try {
      const companies: Company[] = [];
      
      for (const keyword of keywords.slice(0, 3)) { // Limit to 3 keywords
        try {
          const encodedQuery = encodeURIComponent(keyword);
          // 인크루트 검색 URL
          const url = `https://job.incruit.com/entry/search.asp?col=job&kw=${encodedQuery}&orderby=ud&page=1`;

          await delay(1000 + Math.random() * 2000); // Random delay 1-3 seconds
          const html = await this.makeRequest(url);
          const $ = cheerio.load(html);

          // 인크루트 구조에 맞는 셀렉터 (일반적인 패턴 기반으로 추정)
          $('.recruit_info, .job_list_item, .list_item, .recruit_item, tr[bgcolor], .jobinfo').each((index, element) => {
            if (index >= 10) return false; // Limit results per keyword
            
            try {
              const $item = $(element);
              
              // 회사명 셀렉터 (다양한 패턴 시도)
              const name = $item.find('td.company a, .company_name a, .corp_name a, td:nth-child(2) a, .comName a, [class*="comp"] a').first().text().trim() ||
                          $item.find('a[href*="company"], a[href*="corp"]').first().text().trim() ||
                          $item.find('td').eq(1).find('a').text().trim();
              
              // 채용기간/마감일 셀렉터
              const period = $item.find('td.period, .period, .date, .dday, td:last-child, .endDate').first().text().trim() ||
                           $item.find('[class*="date"], [class*="period"], [class*="deadline"]').first().text().trim();
              
              // 지역 정보 셀렉터
              const location = $item.find('td.area, .location, .area, .region, td:nth-child(3)').first().text().trim() ||
                             $item.find('[class*="location"], [class*="area"], [class*="region"]').first().text().trim();
              
              // 연봉 정보 셀렉터
              const salary = $item.find('td.salary, .salary, .pay, .wage, td:nth-child(4)').first().text().trim() ||
                           $item.find('[class*="salary"], [class*="pay"], [class*="wage"]').first().text().trim() || '회사내규';
              
              // 링크 추출 (회사명 링크 또는 채용공고 링크)
              const linkElement = $item.find('td.company a, .company_name a, td:nth-child(2) a, a[href*="jobdb_info"], a[href*="job_view"]').first();
              const link = linkElement.attr('href') || '';
              
              // 상대 경로를 절대 경로로 변환
              let absoluteLink = link;
              if (link && !link.startsWith('http')) {
                if (link.startsWith('/')) {
                  absoluteLink = `https://job.incruit.com${link}`;
                } else {
                  absoluteLink = `https://job.incruit.com/${link}`;
                }
              }

              if (name && name !== '' && name.length > 1 && !name.includes('인크루트') && !name.includes('incruit')) {
                companies.push({
                  id: this.generateId(name, location || '미정'),
                  name,
                  period: period || '채용시까지',
                  hrContact: {
                    name: '',
                    phone: '',
                    email: ''
                  },
                  salary: salary || '회사내규',
                  location: location || '서울',
                  applied: false,
                  originalLink: absoluteLink,
                  crawledDate: new Date().toISOString()
                });
              }
            } catch (error) {
              console.error('Error parsing incruit item:', error);
            }
          });
          
        } catch (keywordError) {
          console.error(`Failed to crawl Incruit for keyword "${keyword}":`, keywordError);
          continue;
        }
      }

      return {
        success: companies.length > 0,
        data: companies,
        source: 'incruit'
      };
    } catch (error) {
      console.error('Incruit crawling failed:', error);
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Unknown error',
        source: 'incruit'
      };
    }
  }

  async crawlAlbamon(keywords: string[]): Promise<CrawlingResult> {
    try {
      const companies: Company[] = [];
      
      for (const keyword of keywords.slice(0, 3)) { // Limit to 3 keywords
        try {
          const encodedQuery = encodeURIComponent(keyword);
          // 알바몬 검색 URL
          const url = `https://www.albamon.com/recruit/search?searchKeyword=${encodedQuery}&searchType=total&page=1`;

          await delay(1000 + Math.random() * 2000); // Random delay 1-3 seconds
          const html = await this.makeRequest(url);
          const $ = cheerio.load(html);

          // 알바몬 구조에 맞는 셀렉터
          $('.item, .recruit-item, .list-item, .job-item, .alba-item').each((index, element) => {
            if (index >= 10) return false; // Limit results per keyword
            
            try {
              const $item = $(element);
              
              // 회사명 셀렉터
              const name = $item.find('.company-name, .corp-name, .company, .name, h3, .title').first().text().trim() ||
                          $item.find('a[href*="company"], .corp a').first().text().trim();
              
              // 근무기간/모집기간
              const period = $item.find('.period, .date, .term, .deadline, .dday').first().text().trim() ||
                           $item.find('[class*="date"], [class*="period"]').first().text().trim();
              
              // 근무지역
              const location = $item.find('.location, .area, .region, .place, .addr').first().text().trim() ||
                             $item.find('[class*="location"], [class*="area"]').first().text().trim();
              
              // 급여정보
              const salary = $item.find('.salary, .pay, .wage, .money, .price').first().text().trim() || '협의';
              
              // 링크 추출
              const linkElement = $item.find('a[href*="recruit"], a[href*="job"], h3 a, .title a').first();
              const link = linkElement.attr('href') || '';
              
              let absoluteLink = link;
              if (link && !link.startsWith('http')) {
                absoluteLink = link.startsWith('/') ? `https://www.albamon.com${link}` : `https://www.albamon.com/${link}`;
              }

              if (name && name !== '' && name.length > 1) {
                companies.push({
                  id: this.generateId(name, location || '미정'),
                  name,
                  period: period || '상시모집',
                  hrContact: { name: '', phone: '', email: '' },
                  salary: salary || '협의',
                  location: location || '서울',
                  applied: false,
                  originalLink: absoluteLink,
                  crawledDate: new Date().toISOString()
                });
              }
            } catch (error) {
              console.error('Error parsing albamon item:', error);
            }
          });
          
        } catch (keywordError) {
          console.error(`Failed to crawl Albamon for keyword "${keyword}":`, keywordError);
          continue;
        }
      }

      return {
        success: companies.length > 0,
        data: companies,
        source: 'albamon'
      };
    } catch (error) {
      console.error('Albamon crawling failed:', error);
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Unknown error',
        source: 'albamon'
      };
    }
  }

  async crawlWorknet(keywords: string[]): Promise<CrawlingResult> {
    try {
      const companies: Company[] = [];
      
      for (const keyword of keywords.slice(0, 3)) { // Limit to 3 keywords
        try {
          const encodedQuery = encodeURIComponent(keyword);
          // 워크넷 검색 URL
          const url = `https://www.work.go.kr/empInfo/empInfoSrch/list/dtlEmpSrchList.do?searchKeyword=${encodedQuery}&pageIndex=1`;

          await delay(1500 + Math.random() * 2000); // Random delay 1.5-3.5 seconds
          const html = await this.makeRequest(url);
          const $ = cheerio.load(html);

          // 워크넷 구조에 맞는 셀렉터
          $('.corpList, .list-item, .empInfo-list, .job-list, tr[onclick], .recruit-info').each((index, element) => {
            if (index >= 10) return false; // Limit results per keyword
            
            try {
              const $item = $(element);
              
              // 회사명 셀렉터
              const name = $item.find('.corpNm, .company-name, .corp-name, td:first-child, .name').first().text().trim() ||
                          $item.find('a[href*="corpInfo"], .corp a').first().text().trim();
              
              // 모집기간
              const period = $item.find('.rcptEndDt, .period, .date, .deadline, td:last-child').first().text().trim() ||
                           $item.find('[class*="date"], [class*="period"]').first().text().trim();
              
              // 근무지역
              const location = $item.find('.workRgnNm, .location, .area, .region').first().text().trim() ||
                             $item.find('[class*="location"], [class*="area"]').first().text().trim();
              
              // 급여정보
              const salary = $item.find('.sal, .salary, .pay, .wage').first().text().trim() || '회사내규';
              
              // 링크 추출
              const linkElement = $item.find('a[href*="empInfo"], a[href*="dtlEmpSrchList"], .corpNm a').first();
              const link = linkElement.attr('href') || '';
              
              let absoluteLink = link;
              if (link && !link.startsWith('http')) {
                absoluteLink = link.startsWith('/') ? `https://www.work.go.kr${link}` : `https://www.work.go.kr/${link}`;
              }

              if (name && name !== '' && name.length > 1) {
                companies.push({
                  id: this.generateId(name, location || '미정'),
                  name,
                  period: period || '채용시까지',
                  hrContact: { name: '', phone: '', email: '' },
                  salary: salary || '회사내규',
                  location: location || '서울',
                  applied: false,
                  originalLink: absoluteLink,
                  crawledDate: new Date().toISOString()
                });
              }
            } catch (error) {
              console.error('Error parsing worknet item:', error);
            }
          });
          
        } catch (keywordError) {
          console.error(`Failed to crawl Worknet for keyword "${keyword}":`, keywordError);
          continue;
        }
      }

      return {
        success: companies.length > 0,
        data: companies,
        source: 'worknet'
      };
    } catch (error) {
      console.error('Worknet crawling failed:', error);
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Unknown error',
        source: 'worknet'
      };
    }
  }

  async crawlAlba(keywords: string[]): Promise<CrawlingResult> {
    try {
      const companies: Company[] = [];
      
      for (const keyword of keywords.slice(0, 3)) { // Limit to 3 keywords
        try {
          const encodedQuery = encodeURIComponent(keyword);
          // 알바천국 검색 URL
          const url = `https://www.alba.co.kr/job/brand/search?query=${encodedQuery}&page=1`;

          await delay(1000 + Math.random() * 2000); // Random delay 1-3 seconds
          const html = await this.makeRequest(url);
          const $ = cheerio.load(html);

          // 알바천국 구조에 맞는 셀렉터
          $('.item, .job-item, .list-item, .brand-item, .alba-list').each((index, element) => {
            if (index >= 10) return false; // Limit results per keyword
            
            try {
              const $item = $(element);
              
              // 회사명 셀렉터
              const name = $item.find('.company, .brand-name, .corp-name, .name, h3').first().text().trim() ||
                          $item.find('a[href*="brand"], .brand a').first().text().trim();
              
              // 모집기간
              const period = $item.find('.period, .date, .deadline, .term').first().text().trim() ||
                           $item.find('[class*="date"], [class*="period"]').first().text().trim();
              
              // 근무지역
              const location = $item.find('.location, .area, .region, .addr').first().text().trim() ||
                             $item.find('[class*="location"], [class*="area"]').first().text().trim();
              
              // 급여정보
              const salary = $item.find('.salary, .pay, .wage, .money').first().text().trim() || '협의';
              
              // 링크 추출
              const linkElement = $item.find('a[href*="job"], a[href*="brand"], h3 a, .name a').first();
              const link = linkElement.attr('href') || '';
              
              let absoluteLink = link;
              if (link && !link.startsWith('http')) {
                absoluteLink = link.startsWith('/') ? `https://www.alba.co.kr${link}` : `https://www.alba.co.kr/${link}`;
              }

              if (name && name !== '' && name.length > 1) {
                companies.push({
                  id: this.generateId(name, location || '미정'),
                  name,
                  period: period || '상시모집',
                  hrContact: { name: '', phone: '', email: '' },
                  salary: salary || '협의',
                  location: location || '서울',
                  applied: false,
                  originalLink: absoluteLink,
                  crawledDate: new Date().toISOString()
                });
              }
            } catch (error) {
              console.error('Error parsing alba item:', error);
            }
          });
          
        } catch (keywordError) {
          console.error(`Failed to crawl Alba for keyword "${keyword}":`, keywordError);
          continue;
        }
      }

      return {
        success: companies.length > 0,
        data: companies,
        source: 'alba'
      };
    } catch (error) {
      console.error('Alba crawling failed:', error);
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Unknown error',
        source: 'alba'
      };
    }
  }

  async crawlJobplanet(keywords: string[]): Promise<CrawlingResult> {
    try {
      const companies: Company[] = [];
      
      for (const keyword of keywords.slice(0, 3)) { // Limit to 3 keywords
        try {
          const encodedQuery = encodeURIComponent(keyword);
          // 잡플래닛 검색 URL
          const url = `https://www.jobplanet.co.kr/job_postings/search?query=${encodedQuery}&page=1`;

          await delay(1500 + Math.random() * 2000); // Random delay 1.5-3.5 seconds
          const html = await this.makeRequest(url);
          const $ = cheerio.load(html);

          // 잡플래닛 구조에 맞는 셀렉터
          $('.job-posting, .item, .list-item, .recruit-item, .jplist-row').each((index, element) => {
            if (index >= 10) return false; // Limit results per keyword
            
            try {
              const $item = $(element);
              
              // 회사명 셀렉터
              const name = $item.find('.company-name, .corp-name, .company, .name, h3').first().text().trim() ||
                          $item.find('a[href*="companies"], .corp a').first().text().trim();
              
              // 모집기간
              const period = $item.find('.period, .date, .deadline, .dday').first().text().trim() ||
                           $item.find('[class*="date"], [class*="period"]').first().text().trim();
              
              // 근무지역
              const location = $item.find('.location, .area, .region, .workplace').first().text().trim() ||
                             $item.find('[class*="location"], [class*="area"]').first().text().trim();
              
              // 급여정보
              const salary = $item.find('.salary, .pay, .wage, .amount').first().text().trim() || '회사내규';
              
              // 링크 추출
              const linkElement = $item.find('a[href*="job_postings"], a[href*="jobs"], h3 a, .name a').first();
              const link = linkElement.attr('href') || '';
              
              let absoluteLink = link;
              if (link && !link.startsWith('http')) {
                absoluteLink = link.startsWith('/') ? `https://www.jobplanet.co.kr${link}` : `https://www.jobplanet.co.kr/${link}`;
              }

              if (name && name !== '' && name.length > 1) {
                companies.push({
                  id: this.generateId(name, location || '미정'),
                  name,
                  period: period || '채용시까지',
                  hrContact: { name: '', phone: '', email: '' },
                  salary: salary || '회사내규',
                  location: location || '서울',
                  applied: false,
                  originalLink: absoluteLink,
                  crawledDate: new Date().toISOString()
                });
              }
            } catch (error) {
              console.error('Error parsing jobplanet item:', error);
            }
          });
          
        } catch (keywordError) {
          console.error(`Failed to crawl Jobplanet for keyword "${keyword}":`, keywordError);
          continue;
        }
      }

      return {
        success: companies.length > 0,
        data: companies,
        source: 'jobplanet'
      };
    } catch (error) {
      console.error('Jobplanet crawling failed:', error);
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Unknown error',
        source: 'jobplanet'
      };
    }
  }

  async crawlAllSites(keywords: string[]): Promise<{
    results: CrawlingResult[];
    allCompanies: Company[];
    errors: string[];
  }> {
    console.log(`Starting crawling with keywords: ${keywords.join(', ')}`);
    
    const crawlers = [
      this.crawlSaramin(keywords),
      this.crawlJobKorea(keywords),
      this.crawlIndeed(keywords),
      this.crawlIncruit(keywords),
      this.crawlAlbamon(keywords),
      this.crawlWorknet(keywords),
      this.crawlAlba(keywords),
      this.crawlJobplanet(keywords)
    ];

    // 각 크롤러를 병렬로 실행하되, 에러가 발생해도 다른 크롤러는 계속 실행
    const results = await Promise.allSettled(crawlers);
    
    const successfulResults: CrawlingResult[] = [];
    const allCompanies: Company[] = [];
    const errors: string[] = [];

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        successfulResults.push(result.value);
        if (result.value.success) {
          allCompanies.push(...result.value.data);
        } else if (result.value.error) {
          errors.push(result.value.error);
        }
      } else {
        const siteNames = ['Saramin', 'JobKorea', 'Indeed', 'Incruit', 'Albamon', 'Worknet', 'Alba', 'Jobplanet'];
        errors.push(`${siteNames[index]}: ${result.reason}`);
      }
    });

    // 중복 제거 (회사명 + 위치 기준)
    const uniqueCompanies = allCompanies.filter((company, index, arr) => {
      return arr.findIndex(c => 
        c.name.toLowerCase() === company.name.toLowerCase() && 
        c.location.toLowerCase() === company.location.toLowerCase()
      ) === index;
    });

    console.log(`Crawling completed. Found ${uniqueCompanies.length} unique companies.`);

    return {
      results: successfulResults,
      allCompanies: uniqueCompanies,
      errors
    };
  }
}

export default new JobCrawler();