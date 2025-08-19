import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Grid,
  Pagination,
  IconButton,
  Link
} from '@mui/material';
import {
  Check as CheckIcon,
  LocationOn as LocationIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  AttachMoney as MoneyIcon,
  OpenInNew as OpenIcon
} from '@mui/icons-material';
import { Company } from '@/types';
import { format } from 'date-fns';

interface CompanyListProps {
  companies: Company[];
  onApply: (company: Company) => void;
  loading: boolean;
}

const ITEMS_PER_PAGE = 10;

export default function CompanyList({ companies, onApply, loading }: CompanyListProps) {
  const [page, setPage] = useState(1);
  
  const startIndex = (page - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentCompanies = companies.slice(startIndex, endIndex);
  const totalPages = Math.ceil(companies.length / ITEMS_PER_PAGE);

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
  };

  if (loading) {
    return (
      <Box sx={{ textAlign: 'center', p: 4 }}>
        <Typography variant="h6">채용 정보를 검색하고 있습니다...</Typography>
      </Box>
    );
  }

  if (companies.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', p: 4 }}>
        <Typography variant="h6" color="text.secondary">
          검색된 채용 정보가 없습니다.
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          다른 키워드로 검색해보세요.
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">
          검색된 채용 정보 ({companies.length}개)
        </Typography>
        <Chip 
          label={`${startIndex + 1}-${Math.min(endIndex, companies.length)} / ${companies.length}`}
          color="primary"
          variant="outlined"
        />
      </Box>

      <Grid container spacing={2}>
        {currentCompanies.map((company) => (
          <Grid item xs={12} key={company.id}>
            <Card sx={{ position: 'relative' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Typography variant="h6" component="h3">
                        {company.name}
                      </Typography>
                      <IconButton 
                        size="small" 
                        href={company.originalLink} 
                        target="_blank"
                        title="원본 링크 열기"
                      >
                        <OpenIcon fontSize="small" />
                      </IconButton>
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      채용기간: {company.period}
                    </Typography>

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                      <Chip 
                        icon={<LocationIcon />} 
                        label={company.location} 
                        size="small"
                        variant="outlined"
                      />
                      <Chip 
                        icon={<MoneyIcon />} 
                        label={company.salary} 
                        size="small"
                        variant="outlined"
                        color="secondary"
                      />
                    </Box>

                    {company.hrContact.name && (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, fontSize: '0.875rem' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <PersonIcon sx={{ fontSize: 16 }} />
                          <Typography variant="caption">
                            담당자: {company.hrContact.name}
                          </Typography>
                        </Box>
                        {company.hrContact.phone && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PhoneIcon sx={{ fontSize: 16 }} />
                            <Typography variant="caption">
                              {company.hrContact.phone}
                            </Typography>
                          </Box>
                        )}
                        {company.hrContact.email && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <EmailIcon sx={{ fontSize: 16 }} />
                            <Typography variant="caption">
                              {company.hrContact.email}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    )}
                  </Box>

                  <Box sx={{ ml: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                    <Button
                      variant="contained"
                      startIcon={<CheckIcon />}
                      onClick={() => onApply(company)}
                      disabled={company.applied}
                      sx={{ minWidth: 100 }}
                    >
                      {company.applied ? '지원완료' : '지원했음'}
                    </Button>
                    
                    <Typography variant="caption" color="text.secondary">
                      {format(new Date(company.crawledDate), 'MM/dd')}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={handlePageChange}
            color="primary"
            size="large"
          />
        </Box>
      )}
    </Box>
  );
}