import { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Chip,
  Stack,
  Typography,
  IconButton
} from '@mui/material';
import { Search as SearchIcon, Refresh as RefreshIcon } from '@mui/icons-material';

interface SearchBarProps {
  onSearch: (keywords: string[]) => void;
  isLoading: boolean;
}

const DEFAULT_KEYWORDS = ['1년이하 개발자', 'backend'];

export default function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [keywords, setKeywords] = useState<string[]>(DEFAULT_KEYWORDS);
  const [inputValue, setInputValue] = useState('');

  const handleAddKeyword = () => {
    if (inputValue.trim() && !keywords.includes(inputValue.trim())) {
      const newKeywords = [...keywords, inputValue.trim()];
      setKeywords(newKeywords);
      setInputValue('');
    }
  };

  const handleRemoveKeyword = (keyword: string) => {
    const newKeywords = keywords.filter(k => k !== keyword);
    setKeywords(newKeywords);
  };

  const handleSearch = () => {
    onSearch(keywords);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddKeyword();
    }
  };

  return (
    <Box sx={{ p: 3, backgroundColor: 'background.paper', borderRadius: 2, mb: 3 }}>
      <Typography variant="h6" gutterBottom>
        검색 키워드 설정
      </Typography>
      
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="검색할 키워드 입력 (예: React, Node.js)"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <Button
          variant="outlined"
          onClick={handleAddKeyword}
          disabled={!inputValue.trim()}
        >
          추가
        </Button>
      </Box>

      <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mb: 2 }}>
        {keywords.map((keyword) => (
          <Chip
            key={keyword}
            label={keyword}
            onDelete={() => handleRemoveKeyword(keyword)}
            color="primary"
            variant="outlined"
          />
        ))}
      </Stack>

      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
        <Button
          variant="contained"
          startIcon={<SearchIcon />}
          onClick={handleSearch}
          disabled={isLoading || keywords.length === 0}
          sx={{ minWidth: 140 }}
        >
          {isLoading ? '검색중...' : '실제 채용정보 검색'}
        </Button>
        <IconButton
          color="primary"
          onClick={handleSearch}
          disabled={isLoading}
          title="새로고침"
        >
          <RefreshIcon />
        </IconButton>
      </Box>
    </Box>
  );
}