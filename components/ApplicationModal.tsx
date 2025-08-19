import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Alert,
  Chip
} from '@mui/material';
import {
  AttachFile as AttachFileIcon,
  Delete as DeleteIcon,
  Upload as UploadIcon
} from '@mui/icons-material';
import { Company } from '@/types';

interface ApplicationModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ApplicationData) => void;
  company: Company | null;
  savedFiles: SavedFile[];
}

export interface SavedFile {
  id: string;
  name: string;
  type: 'resume' | 'coverLetter' | 'portfolio';
  size: number;
  lastModified: number;
}

export interface ApplicationData {
  notes: string;
  attachments: {
    resume?: string;
    coverLetter?: string;
    portfolio?: string;
  };
}

export default function ApplicationModal({
  open,
  onClose,
  onSubmit,
  company,
  savedFiles
}: ApplicationModalProps) {
  const [notes, setNotes] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<{
    resume?: string;
    coverLetter?: string;
    portfolio?: string;
  }>({});
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, type: 'resume' | 'coverLetter' | 'portfolio') => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('PDF 파일만 업로드 가능합니다.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('파일 크기는 5MB 이하여야 합니다.');
      return;
    }

    setUploading(true);
    try {
      // Save file to IndexedDB using the fileManager
      const fileManager = (await import('@/lib/fileManager')).default;
      await fileManager.saveFile(file, type);
      
      setSelectedFiles(prev => ({
        ...prev,
        [type]: file.name
      }));
    } catch (error) {
      console.error('파일 업로드 실패:', error);
      alert('파일 업로드에 실패했습니다.');
    } finally {
      setUploading(false);
    }
  };

  const handleSelectExistingFile = (file: SavedFile) => {
    setSelectedFiles(prev => ({
      ...prev,
      [file.type]: file.name
    }));
  };

  const handleRemoveFile = (type: 'resume' | 'coverLetter' | 'portfolio') => {
    setSelectedFiles(prev => {
      const newFiles = { ...prev };
      delete newFiles[type];
      return newFiles;
    });
  };

  const handleSubmit = () => {
    onSubmit({
      notes,
      attachments: selectedFiles
    });
    
    // Reset form
    setNotes('');
    setSelectedFiles({});
  };

  const handleClose = () => {
    setNotes('');
    setSelectedFiles({});
    onClose();
  };

  if (!company) return null;

  const getFileTypeLabel = (type: string) => {
    switch (type) {
      case 'resume': return '이력서';
      case 'coverLetter': return '자기소개서';
      case 'portfolio': return '포트폴리오';
      default: return type;
    }
  };

  const getFilesByType = (type: 'resume' | 'coverLetter' | 'portfolio') => 
    savedFiles.filter(file => file.type === type);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {company.name}에 지원하기
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            회사 정보
          </Typography>
          <Typography variant="body2">위치: {company.location}</Typography>
          <Typography variant="body2">연봉: {company.salary}</Typography>
          <Typography variant="body2">채용기간: {company.period}</Typography>
        </Box>

        {/* 파일 업로드 섹션 */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            첨부파일
          </Typography>
          
          {(['resume', 'coverLetter', 'portfolio'] as const).map((type) => (
            <Box key={type} sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="subtitle2">
                  {getFileTypeLabel(type)}
                </Typography>
                <Box>
                  <input
                    accept="application/pdf"
                    style={{ display: 'none' }}
                    id={`file-upload-${type}`}
                    type="file"
                    onChange={(e) => handleFileUpload(e, type)}
                    disabled={uploading}
                  />
                  <label htmlFor={`file-upload-${type}`}>
                    <Button
                      variant="outlined"
                      component="span"
                      startIcon={<UploadIcon />}
                      size="small"
                      disabled={uploading}
                    >
                      새 파일
                    </Button>
                  </label>
                </Box>
              </Box>

              {/* 선택된 파일 */}
              {selectedFiles[type] && (
                <Box sx={{ mb: 1 }}>
                  <Chip
                    label={selectedFiles[type]}
                    onDelete={() => handleRemoveFile(type)}
                    color="primary"
                    variant="outlined"
                  />
                </Box>
              )}

              {/* 저장된 파일 목록 */}
              {getFilesByType(type).length > 0 && (
                <Box sx={{ maxHeight: 100, overflowY: 'auto' }}>
                  <List dense>
                    {getFilesByType(type).map((file) => (
                      <ListItem
                        key={file.id}
                        button
                        onClick={() => handleSelectExistingFile(file)}
                        selected={selectedFiles[type] === file.name}
                      >
                        <ListItemText
                          primary={file.name}
                          secondary={`${(file.size / 1024).toFixed(1)} KB`}
                          primaryTypographyProps={{ variant: 'body2' }}
                          secondaryTypographyProps={{ variant: 'caption' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
            </Box>
          ))}
        </Box>

        {/* 메모 섹션 */}
        <Box sx={{ mb: 2 }}>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="지원 메모 (선택사항)"
            placeholder="지원 동기, 특이사항 등을 기록해보세요..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Box>

        {/* 안내 메시지 */}
        <Alert severity="info" sx={{ mt: 2 }}>
          지원 완료 후 해당 회사는 지원한 회사 목록으로 이동됩니다.
        </Alert>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>
          취소
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={uploading}
        >
          {uploading ? '업로드 중...' : '지원하기'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}