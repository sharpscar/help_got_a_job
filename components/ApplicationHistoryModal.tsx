import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Box,
  Chip,
  IconButton,
  Link
} from '@mui/material';
import {
  Close as CloseIcon,
  OpenInNew as OpenIcon,
  Download as DownloadIcon
} from '@mui/icons-material';
import { ApplicationHistory } from '@/types';
import { format } from 'date-fns';

interface ApplicationHistoryModalProps {
  open: boolean;
  onClose: () => void;
  applications: ApplicationHistory[];
}

export default function ApplicationHistoryModal({
  open,
  onClose,
  applications
}: ApplicationHistoryModalProps) {
  
  const handleExportCSV = () => {
    const csvContent = [
      ['회사명', '지원일', '지원분야', '위치', '연봉', '채용기간'],
      ...applications.map(app => [
        app.company.name,
        format(new Date(app.appliedDate), 'yyyy-MM-dd'),
        app.jobField,
        app.company.location,
        app.company.salary,
        app.company.period
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `지원내역_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="lg" 
      fullWidth
      PaperProps={{
        sx: { minHeight: '70vh' }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            지원 내역 ({applications.length}개 회사)
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={handleExportCSV}
              disabled={applications.length === 0}
              size="small"
            >
              CSV 내보내기
            </Button>
            <IconButton onClick={onClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        {applications.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary">
              아직 지원한 회사가 없습니다
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              채용정보를 검색하고 관심있는 회사에 지원해보세요!
            </Typography>
          </Box>
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'white' }}>
                    #
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'white' }}>
                    회사명
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'white' }}>
                    지원일
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'white' }}>
                    지원분야
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'white' }}>
                    위치
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'white' }}>
                    연봉
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'white' }}>
                    채용기간
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'primary.main', color: 'white' }}>
                    링크
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {applications
                  .sort((a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime()) // 최신순 정렬
                  .map((application, index) => (
                  <TableRow 
                    key={application.companyId}
                    hover
                    sx={{ '&:nth-of-type(odd)': { backgroundColor: 'action.hover' } }}
                  >
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {index + 1}
                      </Typography>
                    </TableCell>
                    
                    <TableCell>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'medium' }}>
                        {application.company.name}
                      </Typography>
                    </TableCell>
                    
                    <TableCell>
                      <Typography variant="body2">
                        {format(new Date(application.appliedDate), 'yyyy-MM-dd')}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {format(new Date(application.appliedDate), 'EEEE', { locale: undefined })}
                      </Typography>
                    </TableCell>
                    
                    <TableCell>
                      <Chip 
                        label={application.jobField}
                        color="primary"
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>
                    
                    <TableCell>
                      <Typography variant="body2">
                        {application.company.location}
                      </Typography>
                    </TableCell>
                    
                    <TableCell>
                      <Typography variant="body2">
                        {application.company.salary}
                      </Typography>
                    </TableCell>
                    
                    <TableCell>
                      <Typography variant="body2">
                        {application.company.period}
                      </Typography>
                    </TableCell>
                    
                    <TableCell>
                      {application.company.originalLink && (
                        <IconButton
                          size="small"
                          href={application.company.originalLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="채용공고 보기"
                        >
                          <OpenIcon fontSize="small" />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            총 {applications.length}개 회사에 지원
          </Typography>
          <Button onClick={onClose} variant="contained">
            닫기
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
}