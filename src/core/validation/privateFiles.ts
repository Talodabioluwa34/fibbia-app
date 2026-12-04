import { BankTint } from './banks';

export type PrivateFileCategory =
  | 'photo'
  | 'video'
  | 'audio'
  | 'doc'
  | 'script'
  | 'other';

export interface PrivateFolder {
  id: string;
  name: string;
  tint: BankTint;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface PrivateItem {
  id: string;
  folderId: string | null;
  name: string;
  category: PrivateFileCategory;
  extension: string;
  mimeType: string;
  sizeBytes: number | null;
  durationSeconds?: number | null;
  uri: string;
  textContent?: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
}

export type PrivateFolderDraft = Omit<PrivateFolder, 'id' | 'createdAt' | 'updatedAt'>;
export type PrivateItemDraft = Omit<PrivateItem, 'id' | 'createdAt' | 'updatedAt'>;

const PHOTO_EXTS = new Set([
  'jpg',
  'jpeg',
  'png',
  'heic',
  'heif',
  'webp',
  'gif',
  'bmp',
  'tiff',
  'avif',
  'svg',
]);

const VIDEO_EXTS = new Set([
  'mp4',
  'mov',
  'm4v',
  'mkv',
  'avi',
  'webm',
  '3gp',
  'wmv',
  'flv',
]);

const AUDIO_EXTS = new Set([
  'm4a',
  'mp3',
  'wav',
  'aac',
  'ogg',
  'flac',
  'opus',
  'wma',
  'aiff',
  'caf',
]);

const DOC_EXTS = new Set([
  'pdf',
  'epub',
  'doc',
  'docx',
  'ppt',
  'pptx',
  'xls',
  'xlsx',
  'rtf',
  'pages',
  'numbers',
  'key',
  'odt',
  'ods',
  'odp',
]);

const SCRIPT_EXTS = new Set([
  'txt',
  'md',
  'markdown',
  'json',
  'csv',
  'js',
  'jsx',
  'ts',
  'tsx',
  'py',
  'sh',
  'bash',
  'zsh',
  'sql',
  'yaml',
  'yml',
  'xml',
  'html',
  'css',
  'env',
  'ini',
  'log',
  'toml',
]);

export const PRIVATE_FILTER_OPTIONS: { id: 'all' | PrivateFileCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'photo', label: 'Photos' },
  { id: 'video', label: 'Videos' },
  { id: 'audio', label: 'Audio' },
  { id: 'doc', label: 'Docs' },
  { id: 'script', label: 'Scripts' },
];

export const CATEGORY_TINT_MAP: Record<PrivateFileCategory, BankTint> = {
  photo: 'orange',
  video: 'plum',
  audio: 'emerald',
  doc: 'cobalt',
  script: 'sand',
  other: 'slate',
};

export function extractFileExtension(filename: string): string {
  const clean = filename.trim().split('?')[0] ?? '';
  const dotIdx = clean.lastIndexOf('.');
  if (dotIdx <= 0 || dotIdx === clean.length - 1) return '';
  return clean.slice(dotIdx + 1).toLowerCase();
}

export function classifyPrivateFile(
  filename: string,
  mimeType?: string | null,
): { category: PrivateFileCategory; extension: string } {
  const ext = extractFileExtension(filename);
  const mime = (mimeType ?? '').toLowerCase();

  if (PHOTO_EXTS.has(ext) || mime.startsWith('image/')) {
    return { category: 'photo', extension: ext || 'img' };
  }
  if (VIDEO_EXTS.has(ext) || mime.startsWith('video/')) {
    return { category: 'video', extension: ext || 'vid' };
  }
  if (AUDIO_EXTS.has(ext) || mime.startsWith('audio/')) {
    return { category: 'audio', extension: ext || 'aud' };
  }
  if (
    DOC_EXTS.has(ext) ||
    mime.includes('pdf') ||
    mime.includes('epub') ||
    mime.includes('wordprocessingml') ||
    mime.includes('spreadsheetml') ||
    mime.includes('presentationml') ||
    mime.includes('msword') ||
    mime.includes('ms-excel') ||
    mime.includes('ms-powerpoint')
  ) {
    return { category: 'doc', extension: ext || 'doc' };
  }
  if (
    SCRIPT_EXTS.has(ext) ||
    mime.startsWith('text/') ||
    mime.includes('json') ||
    mime.includes('javascript') ||
    mime.includes('xml')
  ) {
    return { category: 'script', extension: ext || 'txt' };
  }
  return { category: 'other', extension: ext || 'file' };
}

export function getPrivateItemBadge(item: Pick<PrivateItem, 'category' | 'extension'>): string {
  const ext = item.extension.trim().toUpperCase();
  if (ext) return ext.slice(0, 4);
  switch (item.category) {
    case 'photo':
      return 'IMG';
    case 'video':
      return 'VID';
    case 'audio':
      return 'AUD';
    case 'doc':
      return 'DOC';
    case 'script':
      return 'TXT';
    default:
      return 'FILE';
  }
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(1)} GB`;
}

export function formatMediaDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function filterAndSortPrivateFolders(
  folders: PrivateFolder[],
  query: string,
): PrivateFolder[] {
  const q = query.trim().toLowerCase();
  const filtered = folders.filter((f) => (!q ? true : f.name.toLowerCase().includes(q)));
  return [...filtered].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });
}

export function filterAndSortPrivateItems(
  items: PrivateItem[],
  query: string,
  categoryFilter: 'all' | PrivateFileCategory,
  activeFolderId: string | null,
): PrivateItem[] {
  const q = query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    // When searching globally from root, include matches across all folders; otherwise scope to active folder
    if (!q && item.folderId !== activeFolderId) return false;
    if (q && activeFolderId !== null && item.folderId !== activeFolderId) return false;
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.extension.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      (item.textContent?.toLowerCase().includes(q) ?? false)
    );
  });

  return [...filtered].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });
}
