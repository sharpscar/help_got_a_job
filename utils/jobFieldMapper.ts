// 키워드를 기반으로 지원분야를 추론하는 유틸리티

interface JobFieldMapping {
  keywords: string[];
  field: string;
}

const JOB_FIELD_MAPPINGS: JobFieldMapping[] = [
  // 백엔드 개발
  {
    keywords: ['backend', 'back-end', 'server', 'api', 'node.js', 'express', 'spring', 'django', 'flask', '백엔드', '서버'],
    field: '백엔드 개발'
  },
  
  // 프론트엔드 개발
  {
    keywords: ['frontend', 'front-end', 'react', 'vue', 'angular', 'javascript', 'typescript', 'html', 'css', '프론트엔드', 'ui', 'ux'],
    field: '프론트엔드 개발'
  },
  
  // 모바일 개발
  {
    keywords: ['android', 'ios', 'mobile', 'kotlin', 'swift', 'react native', 'flutter', '모바일', '앱'],
    field: '모바일 앱 개발'
  },
  
  // 데이터 관련
  {
    keywords: ['data', 'python', 'machine learning', 'ml', 'ai', 'bigdata', 'analytics', '데이터', '분석', '머신러닝', '인공지능'],
    field: '데이터 엔지니어'
  },
  
  // 게임 개발
  {
    keywords: ['game', 'unity', 'unreal', 'c#', 'c++', '게임', '유니티'],
    field: '게임 개발'
  },
  
  // 블록체인
  {
    keywords: ['blockchain', 'crypto', 'web3', 'smart contract', '블록체인', '암호화폐'],
    field: '블록체인 엔지니어'
  },
  
  // DevOps/인프라
  {
    keywords: ['devops', 'docker', 'kubernetes', 'aws', 'gcp', 'azure', 'ci/cd', '인프라', '클라우드'],
    field: 'DevOps 엔지니어'
  },
  
  // QA/테스트
  {
    keywords: ['qa', 'test', 'testing', 'automation', '테스트', '품질'],
    field: 'QA 엔지니어'
  },
  
  // 보안
  {
    keywords: ['security', 'cybersecurity', 'infosec', '보안', '정보보안'],
    field: '보안 엔지니어'
  },
  
  // 언어별 특화
  {
    keywords: ['java', 'spring boot'],
    field: 'Java 개발'
  },
  {
    keywords: ['python', 'django', 'fastapi'],
    field: 'Python 개발'
  },
  {
    keywords: ['go', 'golang'],
    field: 'Go 개발'
  },
  {
    keywords: ['rust'],
    field: 'Rust 개발'
  },
  {
    keywords: ['php', 'laravel'],
    field: 'PHP 개발'
  }
];

/**
 * 키워드 목록을 기반으로 가장 적합한 지원분야를 추론
 */
export function inferJobFieldFromKeywords(keywords: string[]): string {
  const normalizedKeywords = keywords.map(k => k.toLowerCase().trim());
  
  // 각 매핑에 대해 점수 계산
  const scores = JOB_FIELD_MAPPINGS.map(mapping => {
    const matchCount = mapping.keywords.filter(keyword => 
      normalizedKeywords.some(nk => 
        nk.includes(keyword.toLowerCase()) || keyword.toLowerCase().includes(nk)
      )
    ).length;
    
    return {
      field: mapping.field,
      score: matchCount,
      priority: mapping.keywords.length // 더 구체적인 매핑에 우선순위
    };
  });
  
  // 점수가 높은 순으로 정렬 (점수가 같으면 더 구체적인 것 우선)
  scores.sort((a, b) => {
    if (a.score !== b.score) return b.score - a.score;
    return a.priority - b.priority;
  });
  
  // 가장 높은 점수의 분야 반환 (점수가 0이면 기본값)
  return scores[0]?.score > 0 ? scores[0].field : '일반 개발';
}

/**
 * 회사명을 기반으로 지원분야를 추론 (보조 기능)
 */
export function inferJobFieldFromCompanyName(companyName: string): string {
  const name = companyName.toLowerCase();
  
  if (name.includes('게임') || name.includes('엔터테인먼트')) return '게임 개발';
  if (name.includes('핀테크') || name.includes('페이') || name.includes('카드')) return '핀테크 개발';
  if (name.includes('커머스') || name.includes('쇼핑') || name.includes('이커머스')) return '커머스 개발';
  if (name.includes('미디어') || name.includes('콘텐츠')) return '미디어 개발';
  if (name.includes('플랫폼')) return '플랫폼 개발';
  if (name.includes('스타트업')) return '스타트업 개발';
  
  return '';
}

/**
 * 종합적으로 지원분야를 결정
 */
export function determineJobField(keywords: string[], companyName: string, jobTitle?: string): string {
  // 1. 직무 제목이 있으면 우선 참고
  if (jobTitle) {
    const titleField = inferJobFieldFromKeywords([jobTitle]);
    if (titleField !== '일반 개발') return titleField;
  }
  
  // 2. 키워드 기반 추론
  const keywordField = inferJobFieldFromKeywords(keywords);
  if (keywordField !== '일반 개발') return keywordField;
  
  // 3. 회사명 기반 추론
  const companyField = inferJobFieldFromCompanyName(companyName);
  if (companyField) return companyField;
  
  // 4. 기본값
  return '개발자';
}