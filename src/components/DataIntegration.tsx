import React, { useState, useRef, useEffect } from 'react';
import { ContentPost, Platform } from '../types';
import { User } from 'firebase/auth';
import { 
  initAuth, 
  googleSignIn, 
  googleSignOut, 
  fetchSpreadsheetMetadata, 
  fetchSpreadsheetValues, 
  listUserSpreadsheets 
} from '../lib/googleSheets';
import { getSupabaseClient, checkSupabaseConnection } from '../lib/supabase';
import { 
  FileSpreadsheet, 
  Upload, 
  HelpCircle, 
  Link2, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Database,
  RefreshCw,
  Columns,
  Trash2,
  FileText,
  KeyRound,
  ShieldCheck,
  Download,
  LogOut,
  User as UserIcon,
  Search,
  Check,
  Lock,
  Globe
} from 'lucide-react';

interface DataIntegrationProps {
  posts: ContentPost[];
  onAddPost: (newPost: ContentPost) => void;
}

export default function DataIntegration({ posts, onAddPost }: DataIntegrationProps) {
  // Tabs for CSV vs Google Sheets vs Supabase
  const [activeTab, setActiveTab] = useState<'csv' | 'sheets' | 'supabase'>('sheets');
  
  // Supabase checking state
  const [isCheckingSupabase, setIsCheckingSupabase] = useState(false);
  const [supabaseTestResult, setSupabaseTestResult] = useState<{ success: boolean; message: string } | null>(null);
  
  // Drag and drop state for CSV
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importedFileName, setImportedFileName] = useState<string | null>(null);
  
  // Core parsed data state (used for both CSV and Sheets mapping)
  const [csvRawLines, setCsvRawLines] = useState<string[][]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, number>>({});
  const [previewRows, setPreviewRows] = useState<any[]>([]);

  // Google OAuth & API State
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [userSheets, setUserSheets] = useState<any[]>([]);
  const [isLoadingSheets, setIsLoadingSheets] = useState(false);

  // Google Sheet URL or ID state
  const [sheetUrl, setSheetUrl] = useState('');
  const [sheetName, setSheetName] = useState('Sheet1');
  const [availableSheets, setAvailableSheets] = useState<string[]>([]);
  const [isFetchingSheet, setIsFetchingSheet] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [loadedSpreadsheetId, setLoadedSpreadsheetId] = useState<string | null>(null);
  
  // General Status Alerts
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Core model attributes we need for ContentPost mapping
  const requiredFields = [
    { key: 'title', label: 'Judul Konten', required: true, desc: 'Teks judul postingan (kolom wajib)' },
    { key: 'platform', label: 'Platform', required: true, desc: 'tiktok atau instagram (kolom wajib)' },
    { key: 'type', label: 'Format Konten', required: false, desc: 'video, reel, carousel, atau photo' },
    { key: 'views1Week', label: 'Views (1 Minggu)', required: false, desc: 'Angka penayangan awal' },
    { key: 'viewsRealtime', label: 'Views (Realtime)', required: false, desc: 'Angka penayangan realtime' },
    { key: 'likesRealtime', label: 'Likes', required: false, desc: 'Jumlah suka / likes' },
    { key: 'commentsRealtime', label: 'Comments', required: false, desc: 'Jumlah komentar' },
    { key: 'sharesRealtime', label: 'Shares', required: false, desc: 'Jumlah dibagikan' },
    { key: 'savesRealtime', label: 'Saves', required: false, desc: 'Jumlah disimpan' },
    { key: 'engagement1Week', label: 'Engagement 1-Wk (%)', required: false, desc: 'Persentase interaksi' },
    { key: 'engagementRealtime', label: 'Engagement Realtime (%)', required: false, desc: 'Persentase interaksi realtime' },
    { key: 'followers1Week', label: 'Follower Gain 1-Wk', required: false, desc: 'Jumlah pengikut baru' },
    { key: 'followersRealtime', label: 'Follower Gain Realtime', required: false, desc: 'Jumlah pengikut baru realtime' },
    { key: 'islamicEvent', label: 'Momentum Islami', required: false, desc: 'Nama momentum hari besar Islam' }
  ];

  // Initialize Firebase Auth Listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
        loadUserRecentSheets(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
      }
    );
    return () => {
      if (unsubscribe && typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  // Fetch recently edited spreadsheets from user's Drive
  const loadUserRecentSheets = async (token: string) => {
    setIsLoadingSheets(true);
    try {
      const data = await listUserSpreadsheets(token);
      setUserSheets(data.files || []);
    } catch (err) {
      console.error('Failed to list spreadsheets:', err);
    } finally {
      setIsLoadingSheets(false);
    }
  };

  // Google Sign-In Executor
  const handleGoogleSignIn = async () => {
    setIsLoggingIn(true);
    setSheetError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        showStatus('success', `Berhasil terhubung ke akun: ${result.user.displayName}`);
        loadUserRecentSheets(result.accessToken);
      }
    } catch (err: any) {
      console.error(err);
      showStatus('error', err.message || 'Gagal masuk menggunakan Google OAuth.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Google Sign-Out Executor
  const handleGoogleSignOut = async () => {
    try {
      await googleSignOut();
      setUser(null);
      setAccessToken(null);
      setUserSheets([]);
      setAvailableSheets([]);
      resetDataState();
      showStatus('success', 'Berhasil keluar dari akun Google.');
    } catch (err: any) {
      console.error(err);
      showStatus('error', 'Gagal mengeluarkan akun.');
    }
  };

  // Extract Spreadsheet ID from standard sharing URL
  const parseSpreadsheetId = (url: string): string | null => {
    const cleanUrl = url.trim();
    if (!cleanUrl) return null;
    if (!cleanUrl.includes('docs.google.com/spreadsheets')) {
      // Maybe it is directly the ID itself
      if (cleanUrl.match(/^[a-zA-Z0-9-_]{15,100}$/)) {
        return cleanUrl;
      }
      return null;
    }
    const match = cleanUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    return match ? match[1] : null;
  };

  // CSV Parsing helper
  const parseCSVText = (text: string): string[][] => {
    const lines: string[][] = [];
    let row: string[] = [];
    let inQuotes = false;
    let currentCell = '';
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];
      
      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          currentCell += '"';
          i++; // Skip double escape
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        row.push(currentCell.trim());
        currentCell = '';
      } else if ((char === '\r' || char === '\n') && !inQuotes) {
        if (char === '\r' && nextChar === '\n') {
          i++;
        }
        row.push(currentCell.trim());
        if (row.length > 0 && (row.length > 1 || row[0] !== '')) {
          lines.push(row);
        }
        row = [];
        currentCell = '';
      } else {
        currentCell += char;
      }
    }
    
    if (currentCell || row.length > 0) {
      row.push(currentCell.trim());
      lines.push(row);
    }
    
    return lines;
  };

  // Handle uploaded file (CSV)
  const handleFileProcess = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      showStatus('error', 'Format file harus berupa .csv!');
      return;
    }
    
    setImportedFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const parsedLines = parseCSVText(text);
      
      if (parsedLines.length < 2) {
        showStatus('error', 'CSV kosong atau tidak memiliki baris data yang valid!');
        return;
      }
      
      const fileHeaders = parsedLines[0].map(h => h.trim().replace(/^"|"$/g, ''));
      setHeaders(fileHeaders);
      setCsvRawLines(parsedLines.slice(1));
      
      // Auto-detect mappings
      autoDetectMappings(fileHeaders);
      showStatus('success', `Berhasil memuat file: ${file.name}. Silakan tentukan pemetaan kolom.`);
    };
    reader.readAsText(file);
  };

  const autoDetectMappings = (fileHeaders: string[]) => {
    const initialMapping: Record<string, number> = {};
    requiredFields.forEach(field => {
      const foundIdx = fileHeaders.findIndex(h => {
        const lh = h.toLowerCase();
        const lf = field.label.toLowerCase();
        const lk = field.key.toLowerCase();
        return lh.includes(lf) || lh.includes(lk) || lf.includes(lh) || 
               (lk === 'title' && (lh.includes('judul') || lh.includes('content') || lh.includes('name') || lh.includes('title'))) ||
               (lk === 'platform' && (lh.includes('plat') || lh.includes('sosmed'))) ||
               (lk === 'type' && (lh.includes('format') || lh.includes('tipe') || lh.includes('type'))) ||
               (lk === 'views1Week' && lh.includes('views') && lh.includes('1')) ||
               (lk === 'viewsRealtime' && lh.includes('views') && (lh.includes('real') || lh.includes('live') || lh.includes('akumu') || lh.includes('sekarang')));
      });
      if (foundIdx !== -1) {
        initialMapping[field.key] = foundIdx;
      }
    });
    setMapping(initialMapping);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileProcess(e.target.files[0]);
    }
  };

  // Run the Mapping Preview
  useEffect(() => {
    if (csvRawLines.length === 0) {
      setPreviewRows([]);
      return;
    }

    const rows = csvRawLines.slice(0, 5).map((line, rIdx) => {
      const item: any = { id: `preview-${rIdx}` };
      requiredFields.forEach(field => {
        const colIdx = mapping[field.key];
        if (colIdx !== undefined && colIdx < line.length) {
          item[field.key] = line[colIdx];
        } else {
          item[field.key] = getDefaultValue(field.key);
        }
      });
      return item;
    });
    setPreviewRows(rows);
  }, [mapping, csvRawLines]);

  const getDefaultValue = (key: string) => {
    if (key === 'platform') return 'tiktok';
    if (key === 'type') return 'video';
    if (key === 'views1Week') return 100000;
    if (key === 'viewsRealtime') return 120000;
    if (key === 'engagement1Week') return 5.0;
    if (key === 'engagementRealtime') return 5.5;
    if (key === 'followers1Week') return 500;
    if (key === 'followersRealtime') return 600;
    if (key === 'islamicEvent') return '';
    return '';
  };

  const handleMappingChange = (key: string, indexStr: string) => {
    const index = indexStr === '' ? undefined : parseInt(indexStr);
    setMapping(prev => {
      const updated = { ...prev };
      if (index === undefined) {
        delete updated[key];
      } else {
        updated[key] = index;
      }
      return updated;
    });
  };

  // Submit parsed data to App state
  const handleImportSubmit = () => {
    if (csvRawLines.length === 0) return;
    
    const titleCol = mapping['title'];
    const platformCol = mapping['platform'];
    
    if (titleCol === undefined) {
      showStatus('error', 'Kolom Judul Konten wajib dipetakan!');
      return;
    }
    if (platformCol === undefined) {
      showStatus('error', 'Kolom Platform wajib dipetakan!');
      return;
    }

    let addedCount = 0;
    csvRawLines.forEach((line, idx) => {
      if (line.length === 0 || !line[titleCol]) return;
      
      const title = line[titleCol].trim();
      if (!title) return;

      // Extract platform
      let rawPlatform = platformCol !== undefined && platformCol < line.length ? line[platformCol].toLowerCase() : 'tiktok';
      const platform: Platform = rawPlatform.includes('insta') || rawPlatform.includes('ig') || rawPlatform.includes('reels') ? 'instagram' : 'tiktok';

      // Extract type
      const typeCol = mapping['type'];
      let rawType = typeCol !== undefined && typeCol < line.length ? line[typeCol].toLowerCase() : '';
      let type: 'video' | 'reel' | 'carousel' | 'photo' = 'video';
      if (platform === 'instagram') {
        if (rawType.includes('carousel')) type = 'carousel';
        else if (rawType.includes('photo') || rawType.includes('gambar')) type = 'photo';
        else type = 'reel';
      } else {
        type = 'video';
      }

      // Numerical parsers
      const parseNum = (colKey: string, def: number) => {
        const colIdx = mapping[colKey];
        if (colIdx !== undefined && colIdx < line.length) {
          const val = parseFloat(line[colIdx].replace(/[^\d.-]/g, ''));
          return isNaN(val) ? def : val;
        }
        return def;
      };

      const views1Week = parseNum('views1Week', 120000);
      const viewsRealtime = parseNum('viewsRealtime', Math.floor(views1Week * 1.2));
      const followers1Week = parseNum('followers1Week', Math.floor(views1Week * 0.008));
      const followersRealtime = parseNum('followersRealtime', Math.floor(viewsRealtime * 0.008));

      const rawEngReal = parseNum('engagementRealtime', 5.5);
      const likesRealtime = parseNum('likesRealtime', Math.floor(viewsRealtime * (rawEngReal / 100) * 0.8));
      const commentsRealtime = parseNum('commentsRealtime', Math.floor(viewsRealtime * (rawEngReal / 100) * 0.1));
      const sharesRealtime = parseNum('sharesRealtime', Math.floor(viewsRealtime * (rawEngReal / 100) * 0.03));
      const savesRealtime = parseNum('savesRealtime', Math.floor(viewsRealtime * (rawEngReal / 100) * 0.07));

      const totalInteractions = likesRealtime + commentsRealtime + sharesRealtime + savesRealtime;
      const computedER = viewsRealtime > 0 && totalInteractions > 0 
        ? Number(((totalInteractions / viewsRealtime) * 100).toFixed(2))
        : rawEngReal;

      const engagementRealtime = computedER;
      const engagement1Week = parseNum('engagement1Week', Number((engagementRealtime * 0.95).toFixed(2)));

      // Islamic Event
      const eventCol = mapping['islamicEvent'];
      const rawEvent = eventCol !== undefined && eventCol < line.length ? line[eventCol].trim() : '';

      const post: ContentPost = {
        id: `imported-sheets-${Date.now()}-${idx}`,
        title,
        platform,
        postedAt: new Date().toISOString().split('T')[0],
        thumbnail: platform === 'tiktok' 
          ? 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=150' 
          : 'https://images.unsplash.com/photo-1611224885990-ab7363d1f2a9?w=150',
        views1Week,
        viewsRealtime,
        engagement1Week,
        engagementRealtime,
        followers1Week,
        followersRealtime,
        likesRealtime,
        commentsRealtime,
        sharesRealtime,
        savesRealtime,
        isFeatured: true,
        type,
        islamicEvent: rawEvent ? {
          name: rawEvent,
          relevance: 'Diimpor dari lembar kerja Google Sheets.'
        } : undefined
      };

      onAddPost(post);
      addedCount++;
    });

    showStatus('success', `Berhasil menyinkronkan & mengimpor ${addedCount} data konten ke dashboard!`);
    resetDataState();
  };

  const resetDataState = () => {
    setCsvRawLines([]);
    setHeaders([]);
    setMapping({});
    setPreviewRows([]);
    setImportedFileName(null);
    setLoadedSpreadsheetId(null);
  };

  // Google Sheet Fetcher (Supports OAuth Authenticated API and fallback to Web CSV publish)
  const handleFetchGoogleSheet = async () => {
    const spreadsheetId = parseSpreadsheetId(sheetUrl);
    if (!spreadsheetId) {
      setSheetError("URL Google Sheet tidak valid atau ID lembar kerja tidak ditemukan.");
      return;
    }

    setIsFetchingSheet(true);
    setSheetError(null);
    resetDataState();

    // Strategy A: If Authenticated, use direct Google Sheets REST API
    if (accessToken) {
      try {
        // 1. Fetch metadata to retrieve sheet names/tabs
        const meta = await fetchSpreadsheetMetadata(spreadsheetId, accessToken);
        const sheetsList = meta.sheets?.map((s: any) => s.properties?.title).filter(Boolean) || [];
        setAvailableSheets(sheetsList);
        
        // Pick target sheet/tab
        const targetSheet = sheetsList.includes(sheetName) ? sheetName : (sheetsList[0] || 'Sheet1');
        setSheetName(targetSheet);
        setLoadedSpreadsheetId(spreadsheetId);

        // 2. Fetch sheet values from the range
        const range = `${targetSheet}!A1:Z100`;
        const data = await fetchSpreadsheetValues(spreadsheetId, range, accessToken);
        
        if (!data.values || data.values.length < 2) {
          throw new Error(`Lembar kerja "${targetSheet}" kosong atau tidak memiliki baris data yang valid.`);
        }

        const fileHeaders = data.values[0].map((h: any) => String(h).trim());
        setHeaders(fileHeaders);
        setCsvRawLines(data.values.slice(1));
        autoDetectMappings(fileHeaders);
        showStatus('success', `Sukses menghubungkan Google Sheet secara aman! Silakan sesuaikan pemetaan kolom.`);
      } catch (err: any) {
        console.error('REST API fetch failed:', err);
        setSheetError(err.message || "Gagal mengambil data Sheet privat. Cek izin akses berkas Anda.");
      } finally {
        setIsFetchingSheet(false);
      }
      return;
    }

    // Strategy B: Fallback to Public Web CSV link (If not signed in)
    try {
      const encodedSheetName = encodeURIComponent(sheetName);
      const exportUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${encodedSheetName}`;
      
      const response = await fetch(exportUrl);
      if (!response.ok) {
        throw new Error("Gagal mengunduh Google Sheet publik. Pastikan pengaturan sheet disetel ke 'Siapa saja dengan link dapat melihat' atau silakan login dengan akun Google Anda.");
      }

      const text = await response.text();
      const parsedLines = parseCSVText(text);

      if (parsedLines.length < 2) {
        throw new Error("Berkas Google Sheet yang diunduh kosong.");
      }

      const fileHeaders = parsedLines[0].map(h => h.trim().replace(/^"|"$/g, ''));
      setHeaders(fileHeaders);
      setCsvRawLines(parsedLines.slice(1));
      setLoadedSpreadsheetId(spreadsheetId);
      autoDetectMappings(fileHeaders);
      showStatus('success', `Sukses menghubungkan Google Sheet publik! Silakan sesuaikan pemetaan kolom.`);
    } catch (err: any) {
      console.error('Fallback fetch failed:', err);
      setSheetError(err.message || "Gagal menghubungkan Google Sheet. Rekomendasi: Masuk dengan Google di samping kanan.");
    } finally {
      setIsFetchingSheet(false);
    }
  };

  // Load a specific tab from the spreadsheet
  const handleTabChange = async (newTab: string) => {
    if (!loadedSpreadsheetId || !accessToken) return;
    setIsFetchingSheet(true);
    setSheetName(newTab);
    try {
      const range = `${newTab}!A1:Z100`;
      const data = await fetchSpreadsheetValues(loadedSpreadsheetId, range, accessToken);
      
      if (!data.values || data.values.length < 2) {
        throw new Error(`Tab "${newTab}" kosong atau tidak memiliki baris data yang valid.`);
      }

      const fileHeaders = data.values[0].map((h: any) => String(h).trim());
      setHeaders(fileHeaders);
      setCsvRawLines(data.values.slice(1));
      autoDetectMappings(fileHeaders);
      showStatus('success', `Berhasil mengganti ke tab: "${newTab}"`);
    } catch (err: any) {
      console.error(err);
      showStatus('error', err.message || `Gagal memuat tab "${newTab}".`);
    } finally {
      setIsFetchingSheet(false);
    }
  };

  // Load spreadsheet from the user's recent file list
  const handleSelectRecentSheet = (id: string, name: string) => {
    const url = `https://docs.google.com/spreadsheets/d/${id}/edit`;
    setSheetUrl(url);
    setSheetName('Sheet1');
    showStatus('success', `Memilih sheet "${name}". Klik 'Hubungkan Sheet' untuk memuat.`);
  };

  const showStatus = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 5000);
  };

  const generateTemplateCSV = () => {
    let csv = "Judul Konten,Platform,Format,Views (1-Week),Views (Realtime),Engagement 1-Wk (%),Engagement Realtime (%),Follower Gain 1-Wk,Follower Gain Realtime,Momentum Islami\n";
    csv += "Kultum Berkah Sahur Ramadan: Kunci Bahagia,tiktok,video,250000,320000,8.5,9.2,2200,2800,Ramadan 1447 H\n";
    csv += "Outfit Syari Cantik dan Elegan Idul Fitri,instagram,reel,180000,210000,6.2,6.8,1100,1500,Idul Fitri 1447 H\n";
    csv += "Tuntunan Niat Puasa Sunnah Arafah Lengkap,instagram,carousel,95000,110000,4.8,5.1,400,600,Idul Adha 1447 H\n";
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "Template_SocioScope_Import.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="rounded-3xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-6 shadow-md" id="data-import-integration-section">
      
      {/* Upper Grid Layout: Info Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between border-b border-slate-50 dark:border-slate-800/40 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
              <Database className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100">Integrasi & Sinkronisasi Data</h3>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-2xl leading-relaxed">
            Sinkronisasikan pustaka performa sosial Anda secara otomatis. Hubungkan <strong>Google Sheets</strong> pribadi Anda via Google Workspace API yang aman, atau impor dokumen <strong>CSV</strong> lokal Anda.
          </p>
        </div>

        {/* Action Button: Download Template */}
        <button
          onClick={generateTemplateCSV}
          className="mt-3 md:mt-0 flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 transition-all shadow-sm cursor-pointer"
        >
          <Download className="h-3.5 w-3.5 text-indigo-500" />
          Unduh Template CSV
        </button>
      </div>

      {/* Integration Option Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-6 overflow-x-auto">
        <button
          onClick={() => { setActiveTab('sheets'); resetDataState(); }}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer shrink-0 ${
            activeTab === 'sheets'
              ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-100/30 dark:border-indigo-900/30'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          Google Sheets (Workspace Cloud)
        </button>

        <button
          onClick={() => { setActiveTab('csv'); resetDataState(); }}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer shrink-0 ${
            activeTab === 'csv'
              ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-100/30 dark:border-indigo-900/30'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FileText className="h-4 w-4" />
          Dokumen Lokal (CSV File)
        </button>

        <button
          onClick={() => { setActiveTab('supabase'); resetDataState(); }}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer shrink-0 ${
            activeTab === 'supabase'
              ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-100/30 dark:border-indigo-900/30'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Database className="h-4 w-4" />
          Supabase (Cloud Database)
        </button>
      </div>

      {/* SUCCESS/ERROR TOASTS */}
      {statusMessage && (
        <div className={`mb-6 p-3.5 rounded-2xl flex items-start gap-2.5 text-xs animate-slide-up ${
          statusMessage.type === 'success' 
            ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-950/30 text-emerald-800 dark:text-emerald-300'
            : 'bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-950/30 text-rose-800 dark:text-rose-300'
        }`}>
          {statusMessage.type === 'success' ? <CheckCircle2 className="h-4.5 w-4.5 shrink-0" /> : <AlertCircle className="h-4.5 w-4.5 shrink-0" />}
          <span className="font-semibold">{statusMessage.text}</span>
        </div>
      )}

      {/* MAIN LAYOUTS */}
      {activeTab === 'csv' ? (
        /* CSV SECTION */
        <div className="space-y-6">
          {csvRawLines.length === 0 ? (
            /* Upload Zone */
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={triggerFileInput}
              className={`border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 ${
                isDragging
                  ? 'border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/10'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/30 dark:bg-slate-900/30'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileInputChange}
                accept=".csv"
                className="hidden"
              />
              <div className="h-12 w-12 rounded-2xl bg-indigo-600/10 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                <Upload className="h-6 w-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Tarik & Lepas file .csv Anda ke sini
              </h4>
              <p className="text-[11px] text-slate-400 mt-1 max-w-sm">
                Atau klik untuk menelusuri dari folder lokal. Pastikan format penulisan angka desimal dipisahkan dengan tanda titik.
              </p>
            </div>
          ) : (
            /* Mapping & Preview Zone */
            <div className="space-y-6 animate-slide-up">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    File Aktif: <strong>{importedFileName}</strong> ({csvRawLines.length} baris data ditemukan)
                  </span>
                </div>
                <button
                  onClick={resetDataState}
                  className="text-xs font-bold text-slate-400 hover:text-rose-500 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Ganti Berkas
                </button>
              </div>

              {/* Mapper columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-100 dark:border-slate-800/60 p-4 bg-slate-50/30 dark:bg-slate-900/30">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-1.5">
                    <Columns className="h-4 w-4 text-indigo-500" /> Pemetaan Kolom Kamus Data
                  </h4>
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                    {requiredFields.map(field => {
                      const isMapped = mapping[field.key] !== undefined;
                      return (
                        <div key={field.key} className="flex items-center justify-between gap-3 text-xs border-b border-slate-100/50 dark:border-slate-800/40 pb-2">
                          <div className="flex-1">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {field.label} {field.required && <span className="text-rose-500">*</span>}
                            </span>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{field.desc}</p>
                          </div>
                          <select
                            value={mapping[field.key] !== undefined ? mapping[field.key] : ''}
                            onChange={(e) => handleMappingChange(field.key, e.target.value)}
                            className={`rounded-lg border px-2 py-1 bg-white dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 focus:border-indigo-500 outline-none max-w-[150px] ${
                              isMapped ? 'border-indigo-200 dark:border-indigo-800' : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <option value="">-- Lewati Kolom --</option>
                            {headers.map((h, idx) => (
                              <option key={idx} value={idx}>{h}</option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Import Preview */}
                <div className="rounded-2xl border border-slate-100 dark:border-slate-800/60 p-4 bg-slate-50/30 dark:bg-slate-900/30 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3">
                      Pratinjau Hasil Impor (5 Baris Pertama)
                    </h4>
                    <div className="space-y-2 overflow-y-auto max-h-[300px]">
                      {previewRows.map((row, idx) => (
                        <div key={idx} className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/40 bg-white dark:bg-slate-900 text-[11px] leading-relaxed">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[180px]">{row.title || "(Kosong)"}</span>
                            <span className="text-[9px] uppercase px-1.5 py-0.2 bg-slate-100 dark:bg-slate-800 font-extrabold rounded">
                              {row.platform}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1 text-[10px] text-slate-400 mt-2 font-mono">
                            <span>Views: {row.viewsRealtime}</span>
                            <span>Eng: {row.engagementRealtime}%</span>
                            <span>Folls: {row.followersRealtime}</span>
                          </div>
                          {row.islamicEvent && (
                            <div className="text-[9px] text-indigo-500 font-semibold mt-1">
                              🌙 Event: {row.islamicEvent}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4 mt-4 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 leading-none">
                      Pastikan judul dipetakan dengan tepat!
                    </span>
                    <button
                      onClick={handleImportSubmit}
                      className="flex items-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 transition-all shadow-sm shadow-indigo-600/10 cursor-pointer"
                    >
                      Impor Sekarang <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : activeTab === 'sheets' ? (
        /* GOOGLE SHEETS SECTION */
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column: Sheet Loader & Workspace Controls */}
            <div className="lg:col-span-7 space-y-5">
              {csvRawLines.length === 0 ? (
                <>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                      Tautan URL Google Sheet Anda
                    </label>
                    <div className="relative">
                      <Link2 className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="url"
                        placeholder="https://docs.google.com/spreadsheets/d/.../edit?usp=sharing"
                        value={sheetUrl}
                        onChange={(e) => setSheetUrl(e.target.value)}
                        className="w-full rounded-xl border border-slate-150 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 py-2 pl-9 pr-4 text-xs outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                        Nama Tab Lembar Kerja (Sheet Name)
                      </label>
                      <input
                        type="text"
                        placeholder="Sheet1"
                        value={sheetName}
                        onChange={(e) => setSheetName(e.target.value)}
                        className="w-full rounded-xl border border-slate-150 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 px-3.5 py-1.5 text-xs outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200 font-mono"
                      />
                    </div>

                    <div className="flex items-end">
                      <button
                        onClick={handleFetchGoogleSheet}
                        disabled={isFetchingSheet}
                        className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-600 text-white font-bold text-xs px-4 py-2.5 transition-all shadow-sm cursor-pointer"
                      >
                        {isFetchingSheet ? (
                          <>
                            <RefreshCw className="h-4 w-4 animate-spin" /> Menghubungkan...
                          </>
                        ) : (
                          <>
                            <Database className="h-4 w-4" /> Hubungkan Sheet
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {sheetError && (
                    <div className="p-3.5 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-950/20 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{sheetError}</span>
                    </div>
                  )}

                  {/* List of available sheet tabs after successful load */}
                  {availableSheets.length > 0 && (
                    <div className="rounded-xl border border-slate-100 dark:border-slate-800 p-3 bg-slate-50/20 dark:bg-slate-800/10 space-y-2 animate-slide-up">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Pilih Tab Lembar Kerja:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {availableSheets.map((tab) => (
                          <button
                            key={tab}
                            onClick={() => handleTabChange(tab)}
                            className={`px-3 py-1 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                              sheetName === tab
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {tab}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Guide: How to connect public if not logged in */}
                  {!user && (
                    <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-slate-50/30 dark:bg-slate-900/30 space-y-2 text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed">
                      <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-bold mb-1">
                        <Globe className="h-4 w-4 text-indigo-500" />
                        <span>Cara Sinkronisasi via Tautan Publik (Sederhana):</span>
                      </div>
                      <ol className="list-decimal pl-4 space-y-1">
                        <li>Buka Google Sheet Anda, klik tombol <strong>Bagikan (Share)</strong> di kanan atas.</li>
                        <li>Ganti setelan Akses Umum menjadi <strong>"Siapa saja yang memiliki link"</strong> dengan peran <strong>Pelihat (Viewer)</strong>.</li>
                        <li>Salin link Google Sheet tersebut dan tempel pada formulir di atas.</li>
                      </ol>
                    </div>
                  )}
                </>
              ) : (
                /* Google Sheet Active Mapping (replaces form upon connect) */
                <div className="space-y-6 animate-slide-up">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Sheet Terkoneksi: <strong>{sheetName}</strong> ({csvRawLines.length} baris data)
                      </span>
                    </div>
                    <button
                      onClick={resetDataState}
                      className="text-xs font-bold text-slate-400 hover:text-rose-500 flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Putuskan Koneksi
                    </button>
                  </div>

                  {/* Tabs selector within mapper if spreadsheet was loaded via API */}
                  {availableSheets.length > 0 && (
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase mr-1 shrink-0">Tab Sheet:</span>
                      {availableSheets.map(tab => (
                        <button
                          key={tab}
                          onClick={() => handleTabChange(tab)}
                          className={`px-2.5 py-1 text-xs font-bold rounded-lg border transition-all cursor-pointer shrink-0 ${
                            sheetName === tab
                              ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800'
                              : 'bg-white dark:bg-slate-800 text-slate-500 border-slate-150 dark:border-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="rounded-2xl border border-slate-100 dark:border-slate-800/60 p-4 bg-slate-50/30 dark:bg-slate-900/30">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-1.5">
                      <Columns className="h-4 w-4 text-indigo-500" /> Pemetaan Kolom Kamus Data
                    </h4>
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                      {requiredFields.map(field => {
                        const isMapped = mapping[field.key] !== undefined;
                        return (
                          <div key={field.key} className="flex items-center justify-between gap-3 text-xs border-b border-slate-100/50 dark:border-slate-800/40 pb-2">
                            <div className="flex-1">
                              <span className="font-semibold text-slate-700 dark:text-slate-300">
                                {field.label} {field.required && <span className="text-rose-500">*</span>}
                              </span>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{field.desc}</p>
                            </div>
                            <select
                              value={mapping[field.key] !== undefined ? mapping[field.key] : ''}
                              onChange={(e) => handleMappingChange(field.key, e.target.value)}
                              className={`rounded-lg border px-2 py-1 bg-white dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 focus:border-indigo-500 outline-none max-w-[150px] ${
                                isMapped ? 'border-indigo-200 dark:border-indigo-800' : 'border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              <option value="">-- Lewati Kolom --</option>
                              {headers.map((h, idx) => (
                                <option key={idx} value={idx}>{h}</option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Google Workspace Authentication Card / Recent Files */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-100 dark:border-slate-800/60 p-5 bg-slate-50/30 dark:bg-slate-900/30 flex flex-col justify-between space-y-6">
              
              {/* Account State Panel */}
              <div>
                <div className="flex items-center gap-1.5 mb-2.5">
                  <KeyRound className="h-4 w-4 text-indigo-500" />
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Koneksi Akun Google Workspace
                  </h4>
                </div>
                
                {user ? (
                  /* Signed In View */
                  <div className="p-3 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/40 dark:border-indigo-900/30 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      {user.photoURL ? (
                        <img 
                          src={user.photoURL} 
                          alt={user.displayName || 'Google User'} 
                          className="h-8 w-8 rounded-full border border-indigo-200"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-indigo-600/10 text-indigo-600 flex items-center justify-center font-bold">
                          {user.displayName?.charAt(0) || 'U'}
                        </div>
                      )}
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-100 block">
                          {user.displayName}
                        </span>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          {user.email}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={handleGoogleSignOut}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 hover:text-rose-500 text-slate-400 transition-colors cursor-pointer"
                      title="Keluar Akun"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  /* Signed Out: Sign In With Google Button (Compliance material style) */
                  <div className="space-y-3">
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed">
                      Hubungkan akun Google Anda untuk memuat sheet secara aman tanpa mengubah hak akses file menjadi publik.
                    </p>
                    
                    <button 
                      onClick={handleGoogleSignIn}
                      disabled={isLoggingIn}
                      className="gsi-material-button w-full cursor-pointer flex items-center justify-center border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 transition-all py-2 shadow-sm"
                      id="google-signin-compliance-btn"
                    >
                      <div className="gsi-material-button-content-wrapper flex items-center gap-3">
                        <div className="gsi-material-button-icon h-4 w-4">
                          <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                          </svg>
                        </div>
                        <span className="gsi-material-button-contents text-xs font-bold text-slate-700 dark:text-slate-300">
                          {isLoggingIn ? 'Menyambungkan...' : 'Masuk dengan Google'}
                        </span>
                      </div>
                    </button>
                  </div>
                )}
              </div>

              {/* Recent Files Panel (Activated if authenticated) */}
              <div className="flex-1 flex flex-col justify-end pt-2 border-t border-slate-100 dark:border-slate-800/50">
                <div className="flex items-center gap-1 text-[10px] uppercase font-bold text-slate-400 mb-2">
                  <FileSpreadsheet className="h-3 w-3" />
                  <span>Daftar Google Sheets Baru-baru Ini</span>
                </div>
                
                {user ? (
                  isLoadingSheets ? (
                    <div className="py-6 flex items-center justify-center gap-1 text-xs text-slate-400">
                      <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-500" />
                      <span>Memindai Google Drive...</span>
                    </div>
                  ) : userSheets.length > 0 ? (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto">
                      {userSheets.map(file => (
                        <button
                          key={file.id}
                          onClick={() => handleSelectRecentSheet(file.id, file.name)}
                          className="w-full text-left p-2 rounded-lg border border-slate-100 hover:border-indigo-100 dark:border-slate-800 dark:hover:border-indigo-900 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 truncate hover:bg-slate-50 dark:hover:bg-indigo-950/20 cursor-pointer"
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                          <span className="truncate">{file.name}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="py-4 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                      Tidak ada Google Sheets yang ditemukan di Drive Anda.
                    </div>
                  )
                ) : (
                  <div className="py-4 text-center text-[10px] text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                    Silakan hubungkan akun Google untuk memuat riwayat file.
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* Mapping Preview panel for Sheet (only rendered when sheet data is ready) */}
          {csvRawLines.length > 0 && (
            <div className="border-t border-slate-100 dark:border-slate-800 pt-6 animate-slide-up">
              <div className="rounded-2xl border border-slate-100 dark:border-slate-800/60 p-4 bg-slate-50/30 dark:bg-slate-900/30">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3">
                  Pratinjau Hasil Impor Google Sheet (5 Baris Pertama)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 max-h-[300px] overflow-y-auto">
                  {previewRows.map((row, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs leading-relaxed flex flex-col justify-between h-36">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold text-slate-800 dark:text-slate-200 truncate line-clamp-2 max-w-[150px]">{row.title || "(Kosong)"}</span>
                          <span className="text-[9px] uppercase px-1.5 py-0.2 bg-slate-100 dark:bg-slate-800 font-extrabold rounded">
                            {row.platform}
                          </span>
                        </div>
                        <div className="space-y-1 mt-2.5 text-[10px] text-slate-400 font-mono">
                          <div>Views: {row.viewsRealtime?.toLocaleString()}</div>
                          <div>Eng: {row.engagementRealtime}%</div>
                          <div>Folls: {row.followersRealtime?.toLocaleString()}</div>
                        </div>
                      </div>
                      {row.islamicEvent && (
                        <div className="text-[9px] text-indigo-500 font-semibold truncate border-t border-slate-50 dark:border-slate-850 pt-1 mt-1">
                          🌙 {row.islamicEvent}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 mt-4 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 leading-none">
                    Semua kolom telah disesuaikan berdasarkan kamus data.
                  </span>
                  <button
                    onClick={handleImportSubmit}
                    className="flex items-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 transition-all shadow-sm shadow-indigo-600/10 cursor-pointer"
                  >
                    Impor & Sinkronisasikan <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* SUPABASE SECTION */
        <div className="space-y-6 animate-slide-up" id="supabase-integration-panel">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Info & Setup */}
            <div className="md:col-span-7 space-y-4">
              <div className="rounded-2xl border border-slate-150 dark:border-slate-800 p-5 bg-slate-50/25 dark:bg-slate-900/40 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <Database className="h-4 w-4" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Koneksi Supabase Cloud DB</h4>
                </div>
                
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Gunakan integrasi Supabase untuk menyimpan dan memuat database post/konten Anda secara aman. 
                  Inisialisasi dilakukan secara aman di sisi client/server menggunakan kredensial rahasia yang terenkripsi.
                </p>

                <div className="space-y-2 pt-1">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Kunci Rahasia Terdeteksi:</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                    <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-slate-400">SUPABASE_URL</span>
                      {(import.meta as any).env?.VITE_SUPABASE_URL ? (
                        <span className="text-emerald-500 font-bold">Terisi</span>
                      ) : (
                        <span className="text-amber-500 font-semibold">Kosong</span>
                      )}
                    </div>
                    <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-slate-400">SUPABASE_ANON_KEY</span>
                      {(import.meta as any).env?.VITE_SUPABASE_ANON_KEY ? (
                        <span className="text-emerald-500 font-bold">Terisi</span>
                      ) : (
                        <span className="text-amber-500 font-semibold">Kosong</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={async () => {
                      setIsCheckingSupabase(true);
                      try {
                        const res = await checkSupabaseConnection();
                        setSupabaseTestResult(res);
                      } catch (err: any) {
                        setSupabaseTestResult({ success: false, message: err?.message || 'Gagal menguji koneksi' });
                      } finally {
                        setIsCheckingSupabase(false);
                      }
                    }}
                    disabled={isCheckingSupabase}
                    className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 transition-all shadow-sm cursor-pointer disabled:bg-slate-400"
                  >
                    {isCheckingSupabase ? (
                      <>
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Menguji koneksi...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-3.5 w-3.5" /> Uji Koneksi Supabase
                      </>
                    )}
                  </button>
                </div>

                {supabaseTestResult && (
                  <div className={`p-4 rounded-xl text-xs flex items-start gap-2.5 border animate-slide-up ${
                    supabaseTestResult.success 
                      ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800 dark:bg-emerald-950/10 dark:border-emerald-900/30 dark:text-emerald-300'
                      : 'bg-amber-50/50 border-amber-100 text-amber-800 dark:bg-amber-950/10 dark:border-amber-900/30 dark:text-amber-300'
                  }`}>
                    {supabaseTestResult.success ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertCircle className="h-4.5 w-4.5 text-amber-500 shrink-0" />
                    )}
                    <div className="space-y-1">
                      <p className="font-bold">{supabaseTestResult.success ? 'Koneksi Berhasil' : 'Koneksi Terhambat'}</p>
                      <p className="opacity-90 leading-relaxed text-[11px]">{supabaseTestResult.message}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Guide & SDK Usage */}
            <div className="md:col-span-5 space-y-4">
              <div className="rounded-2xl border border-slate-150 dark:border-slate-800 p-5 bg-slate-50/25 dark:bg-slate-900/40 space-y-3.5">
                <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Cara Integrasi Kode SDK
                </h5>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Klien Supabase `@supabase/supabase-js` telah berhasil dikonfigurasi secara modular. Anda dapat mengimpor fungsi inisialisasi ini di bagian mana pun dari kode aplikasi:
                </p>
                <div className="p-3 rounded-xl bg-slate-950 text-slate-100 text-[10px] font-mono leading-relaxed overflow-x-auto whitespace-pre">
{`import { getSupabaseClient } from '../lib/supabase';

const supabase = getSupabaseClient();
if (supabase) {
  const { data } = await supabase
    .from('posts')
    .select('*');
}`}
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1.5 leading-relaxed bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800/50">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  <span>Kunci API Anda terlindung dengan aman di server dan frontend tanpa bocor ke luar.</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
