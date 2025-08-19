import { Company } from '@/types';

// 개발 및 테스트용 Mock 데이터
export const generateMockCompanies = (keywords: string[]): Company[] => {
  const mockCompanies: Partial<Company>[] = [
    {
      name: "테크스타트업 A",
      period: "2024-01-15 ~ 2024-02-29",
      hrContact: {
        name: "김인사",
        phone: "02-1234-5678",
        email: "hr@techstartup-a.com"
      },
      salary: "신입 3000만원 ~ 경력 5000만원",
      location: "서울 강남구",
      originalLink: "https://example.com/job1"
    },
    {
      name: "글로벌IT 코퍼레이션",
      period: "2024-01-01 ~ 채용시까지",
      hrContact: {
        name: "이채용",
        phone: "02-2345-6789",
        email: "recruit@globalit.com"
      },
      salary: "연봉 4000만원 이상",
      location: "서울 서초구",
      originalLink: "https://example.com/job2"
    },
    {
      name: "핀테크 이노베이션",
      period: "2024-01-20 ~ 2024-03-15",
      hrContact: {
        name: "박개발",
        phone: "02-3456-7890",
        email: "jobs@fintech-innovation.com"
      },
      salary: "회사내규에 따름",
      location: "서울 마포구",
      originalLink: "https://example.com/job3"
    },
    {
      name: "데이터 사이언스 랩",
      period: "상시모집",
      hrContact: {
        name: "최데이터",
        phone: "02-4567-8901",
        email: "hiring@datasciencelab.com"
      },
      salary: "경력에 따라 협의",
      location: "서울 용산구",
      originalLink: "https://example.com/job4"
    },
    {
      name: "클라우드 솔루션즈",
      period: "2024-02-01 ~ 2024-02-28",
      hrContact: {
        name: "한클라우드",
        phone: "02-5678-9012",
        email: "careers@cloudsolutions.com"
      },
      salary: "신입 3500만원",
      location: "경기 성남시",
      originalLink: "https://example.com/job5"
    },
    {
      name: "AI 플랫폼 테크",
      period: "2024-01-10 ~ 2024-04-10",
      hrContact: {
        name: "정인공지능",
        phone: "02-6789-0123",
        email: "recruitment@aiplatform.com"
      },
      salary: "연봉 4500만원 ~ 7000만원",
      location: "서울 송파구",
      originalLink: "https://example.com/job6"
    },
    {
      name: "게임 개발 스튜디오",
      period: "2024-01-05 ~ 2024-03-05",
      hrContact: {
        name: "김게임",
        phone: "02-7890-1234",
        email: "jobs@gamedevstudio.com"
      },
      salary: "신입 3200만원 ~ 경력 6000만원",
      location: "서울 중구",
      originalLink: "https://example.com/job7"
    },
    {
      name: "엔터프라이즈 소프트웨어",
      period: "채용시까지",
      hrContact: {
        name: "이엔터프라이즈",
        phone: "02-8901-2345",
        email: "hr@enterprise-software.com"
      },
      salary: "회사내규",
      location: "서울 영등포구",
      originalLink: "https://example.com/job8"
    },
    {
      name: "모바일 앱 개발사",
      period: "2024-02-15 ~ 2024-04-15",
      hrContact: {
        name: "박모바일",
        phone: "02-9012-3456",
        email: "careers@mobileapp.com"
      },
      salary: "연봉 3800만원 ~ 5500만원",
      location: "서울 광진구",
      originalLink: "https://example.com/job9"
    },
    {
      name: "블록체인 테크놀로지",
      period: "2024-01-25 ~ 2024-03-25",
      hrContact: {
        name: "최블록체인",
        phone: "02-0123-4567",
        email: "jobs@blockchain-tech.com"
      },
      salary: "경력에 따라 4000만원 ~ 8000만원",
      location: "서울 구로구",
      originalLink: "https://example.com/job10"
    }
  ];

  return mockCompanies.map((company, index) => ({
    id: `mock_${index}_${Date.now()}`,
    name: company.name!,
    period: company.period!,
    hrContact: company.hrContact!,
    salary: company.salary!,
    location: company.location!,
    applied: false,
    originalLink: company.originalLink!,
    crawledDate: new Date().toISOString()
  }));
};