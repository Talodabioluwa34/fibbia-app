import { describe, expect, it } from '@jest/globals';
import {
  classifyPrivateFile,
  filterAndSortPrivateFolders,
  filterAndSortPrivateItems,
  formatFileSize,
  formatMediaDuration,
  getPrivateItemBadge,
  PrivateFolder,
  PrivateItem,
} from '../privateFiles';

describe('Fibbia Private Space file and folder helpers', () => {
  it('classifies images, videos, audio, docs, books, scripts, and archives accurately', () => {
    expect(classifyPrivateFile('passport-scan.HEIC').category).toBe('photo');
    expect(classifyPrivateFile('clip.mov').category).toBe('video');
    expect(classifyPrivateFile('voice-note.m4a').category).toBe('audio');
    expect(classifyPrivateFile('afrobeats.mp3').category).toBe('audio');
    expect(classifyPrivateFile('contract.pdf').category).toBe('doc');
    expect(classifyPrivateFile('novel.epub').category).toBe('doc');
    expect(classifyPrivateFile('budget.xlsx').category).toBe('doc');
    expect(classifyPrivateFile('deck.pptx').category).toBe('doc');
    expect(classifyPrivateFile('report.docx').category).toBe('doc');
    expect(classifyPrivateFile('deploy.sh').category).toBe('script');
    expect(classifyPrivateFile('seed.json').category).toBe('script');
    expect(classifyPrivateFile('archive.zip').category).toBe('other');
  });

  it('formats file sizes, durations, and 4-char badges cleanly', () => {
    expect(getPrivateItemBadge({ category: 'doc', extension: 'docx' })).toBe('DOCX');
    expect(getPrivateItemBadge({ category: 'doc', extension: 'epub' })).toBe('EPUB');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(2_400_000)).toBe('2.3 MB');
    expect(formatMediaDuration(75)).toBe('1:15');
    expect(formatMediaDuration(5)).toBe('0:05');
  });

  it('sorts pinned items first and scopes folder vs global search cleanly', () => {
    const folders: PrivateFolder[] = [
      { id: 'f1', name: 'Receipts', tint: 'cobalt', pinned: false, createdAt: 1, updatedAt: 10 },
      { id: 'f2', name: 'Voice Notes', tint: 'emerald', pinned: true, createdAt: 1, updatedAt: 5 },
    ];
    expect(filterAndSortPrivateFolders(folders, '').map((f) => f.id)).toEqual(['f2', 'f1']);

    const items: PrivateItem[] = [
      {
        id: 'p1',
        folderId: null,
        name: 'tax-2026.pdf',
        category: 'doc',
        extension: 'pdf',
        mimeType: 'application/pdf',
        sizeBytes: 12000,
        uri: 'file:///tax.pdf',
        pinned: false,
        createdAt: 1,
        updatedAt: 20,
      },
      {
        id: 'p2',
        folderId: 'f1',
        name: 'setup.py',
        category: 'script',
        extension: 'py',
        mimeType: 'text/x-python',
        sizeBytes: 400,
        uri: 'file:///setup.py',
        pinned: true,
        createdAt: 2,
        updatedAt: 10,
      },
    ];

    expect(filterAndSortPrivateItems(items, '', 'all', null).map((i) => i.id)).toEqual(['p1']);
    expect(filterAndSortPrivateItems(items, '', 'all', 'f1').map((i) => i.id)).toEqual(['p2']);
    expect(filterAndSortPrivateItems(items, 'setup', 'all', null).map((i) => i.id)).toEqual([
      'p2',
    ]);
  });
});
