import Dexie, { Table } from 'dexie';

export interface StoredFile {
  id?: number;
  name: string;
  type: 'resume' | 'coverLetter' | 'portfolio';
  size: number;
  lastModified: number;
  data: ArrayBuffer;
  createdAt: Date;
}

class FileDatabase extends Dexie {
  files!: Table<StoredFile>;

  constructor() {
    super('GoToJobFiles');
    this.version(1).stores({
      files: '++id, name, type, size, lastModified, createdAt'
    });
  }
}

class FileManager {
  private db: FileDatabase;

  constructor() {
    this.db = new FileDatabase();
  }

  async saveFile(file: File, type: 'resume' | 'coverLetter' | 'portfolio'): Promise<number> {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const storedFile: StoredFile = {
        name: file.name,
        type: type,
        size: file.size,
        lastModified: file.lastModified,
        data: arrayBuffer,
        createdAt: new Date()
      };

      const id = await this.db.files.add(storedFile);
      return id as number;
    } catch (error) {
      console.error('Failed to save file:', error);
      throw new Error('파일 저장에 실패했습니다.');
    }
  }

  async getFile(id: number): Promise<StoredFile | undefined> {
    try {
      return await this.db.files.get(id);
    } catch (error) {
      console.error('Failed to get file:', error);
      return undefined;
    }
  }

  async getFilesByType(type: 'resume' | 'coverLetter' | 'portfolio'): Promise<StoredFile[]> {
    try {
      return await this.db.files.where('type').equals(type).toArray();
    } catch (error) {
      console.error('Failed to get files by type:', error);
      return [];
    }
  }

  async getAllFiles(): Promise<StoredFile[]> {
    try {
      return await this.db.files.toArray();
    } catch (error) {
      console.error('Failed to get all files:', error);
      return [];
    }
  }

  async deleteFile(id: number): Promise<void> {
    try {
      await this.db.files.delete(id);
    } catch (error) {
      console.error('Failed to delete file:', error);
      throw new Error('파일 삭제에 실패했습니다.');
    }
  }

  async deleteFilesByType(type: 'resume' | 'coverLetter' | 'portfolio'): Promise<void> {
    try {
      await this.db.files.where('type').equals(type).delete();
    } catch (error) {
      console.error('Failed to delete files by type:', error);
      throw new Error('파일 삭제에 실패했습니다.');
    }
  }

  async clearAllFiles(): Promise<void> {
    try {
      await this.db.files.clear();
    } catch (error) {
      console.error('Failed to clear all files:', error);
      throw new Error('모든 파일 삭제에 실패했습니다.');
    }
  }

  async getFileAsBlob(id: number): Promise<Blob | null> {
    try {
      const file = await this.getFile(id);
      if (!file) return null;

      return new Blob([file.data], { type: 'application/pdf' });
    } catch (error) {
      console.error('Failed to get file as blob:', error);
      return null;
    }
  }

  async downloadFile(id: number): Promise<void> {
    try {
      const file = await this.getFile(id);
      if (!file) {
        throw new Error('파일을 찾을 수 없습니다.');
      }

      const blob = new Blob([file.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download file:', error);
      throw new Error('파일 다운로드에 실패했습니다.');
    }
  }

  // 파일 크기 제한 검사
  validateFile(file: File): { valid: boolean; error?: string } {
    const MAX_SIZE = 5 * 1024 * 1024; // 5MB
    
    if (file.type !== 'application/pdf') {
      return { valid: false, error: 'PDF 파일만 업로드 가능합니다.' };
    }

    if (file.size > MAX_SIZE) {
      return { valid: false, error: '파일 크기는 5MB 이하여야 합니다.' };
    }

    return { valid: true };
  }

  // 저장 공간 사용량 확인
  async getStorageUsage(): Promise<{ totalSize: number; fileCount: number }> {
    try {
      const files = await this.getAllFiles();
      const totalSize = files.reduce((sum, file) => sum + file.size, 0);
      return { totalSize, fileCount: files.length };
    } catch (error) {
      console.error('Failed to get storage usage:', error);
      return { totalSize: 0, fileCount: 0 };
    }
  }
}

const fileManager = new FileManager();
export default fileManager;