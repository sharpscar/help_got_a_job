import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Link,
  Divider,
  Button
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Schedule as ScheduleIcon,
  AttachFile as AttachFileIcon,
  Description as DescriptionIcon,
  OpenInNew as OpenIcon,
  TableChart as TableIcon
} from '@mui/icons-material';
import { ApplicationHistory } from '@/types';
import { format } from 'date-fns';
import ApplicationHistoryModal from './ApplicationHistoryModal';

interface AppliedJobsPanelProps {
  applications: ApplicationHistory[];
}

export default function AppliedJobsPanel({ applications }: AppliedJobsPanelProps) {
  const [expanded, setExpanded] = useState<string | false>(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);

  const handleChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };

  if (applications.length === 0) {
    return (
      <Card sx={{ height: 'fit-content', minHeight: 200 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            지원한 회사
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 4 }}>
            아직 지원한 회사가 없습니다.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ height: 'fit-content' }}>
      <CardContent sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            지원한 회사
          </Typography>
          <Chip 
            label={applications.length}
            color="secondary"
            size="small"
          />
        </Box>

        {applications.map((application, index) => (
          <Accordion
            key={application.companyId}
            expanded={expanded === application.companyId}
            onChange={handleChange(application.companyId)}
            sx={{ 
              mb: 1,
              '&:before': { display: 'none' },
              boxShadow: 1
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{
                minHeight: 56,
                '&.Mui-expanded': {
                  minHeight: 56,
                },
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: '100%' }}>
                <Typography variant="subtitle2" noWrap>
                  {application.company.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {format(new Date(application.appliedDate), 'yyyy-MM-dd')}
                </Typography>
              </Box>
            </AccordionSummary>

            <AccordionDetails sx={{ pt: 0 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {/* 회사 기본 정보 */}
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Typography variant="subtitle2">회사 정보</Typography>
                    <IconButton 
                      size="small" 
                      href={application.company.originalLink} 
                      target="_blank"
                      title="원본 링크 열기"
                    >
                      <OpenIcon fontSize="small" />
                    </IconButton>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    위치: {application.company.location}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    연봉: {application.company.salary}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    채용기간: {application.company.period}
                  </Typography>
                </Box>

                <Divider />

                {/* 담당자 정보 */}
                {application.company.hrContact.name && (
                  <Box>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                      담당자 정보
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      이름: {application.company.hrContact.name}
                    </Typography>
                    {application.company.hrContact.phone && (
                      <Typography variant="body2" color="text.secondary">
                        전화: {application.company.hrContact.phone}
                      </Typography>
                    )}
                    {application.company.hrContact.email && (
                      <Typography variant="body2" color="text.secondary">
                        이메일: {application.company.hrContact.email}
                      </Typography>
                    )}
                  </Box>
                )}

                <Divider />

                {/* 지원 정보 */}
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <ScheduleIcon sx={{ fontSize: 16 }} />
                    <Typography variant="subtitle2">
                      지원일: {format(new Date(application.appliedDate), 'yyyy년 MM월 dd일')}
                    </Typography>
                  </Box>

                  {/* 첨부파일 */}
                  {(application.attachments.resume || 
                    application.attachments.coverLetter || 
                    application.attachments.portfolio) && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <AttachFileIcon sx={{ fontSize: 16 }} />
                        첨부파일
                      </Typography>
                      <List dense sx={{ py: 0 }}>
                        {application.attachments.resume && (
                          <ListItem sx={{ py: 0.5 }}>
                            <ListItemText 
                              primary="이력서"
                              secondary={application.attachments.resume}
                              primaryTypographyProps={{ variant: 'body2' }}
                              secondaryTypographyProps={{ variant: 'caption' }}
                            />
                          </ListItem>
                        )}
                        {application.attachments.coverLetter && (
                          <ListItem sx={{ py: 0.5 }}>
                            <ListItemText 
                              primary="자기소개서"
                              secondary={application.attachments.coverLetter}
                              primaryTypographyProps={{ variant: 'body2' }}
                              secondaryTypographyProps={{ variant: 'caption' }}
                            />
                          </ListItem>
                        )}
                        {application.attachments.portfolio && (
                          <ListItem sx={{ py: 0.5 }}>
                            <ListItemText 
                              primary="포트폴리오"
                              secondary={application.attachments.portfolio}
                              primaryTypographyProps={{ variant: 'body2' }}
                              secondaryTypographyProps={{ variant: 'caption' }}
                            />
                          </ListItem>
                        )}
                      </List>
                    </Box>
                  )}

                  {/* 메모 */}
                  {application.notes && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <DescriptionIcon sx={{ fontSize: 16 }} />
                        메모
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {application.notes}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            </AccordionDetails>
          </Accordion>
        ))}

        {/* 내역확인 버튼 */}
        {applications.length > 0 && (
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Button
              variant="outlined"
              startIcon={<TableIcon />}
              onClick={() => setHistoryModalOpen(true)}
              fullWidth
              size="medium"
            >
              내역확인
            </Button>
          </Box>
        )}
      </CardContent>

      {/* 내역확인 모달 */}
      <ApplicationHistoryModal
        open={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        applications={applications}
      />
    </Card>
  );
}