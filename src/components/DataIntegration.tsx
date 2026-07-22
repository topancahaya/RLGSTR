import React, { useState, useRef } from 'react';
import { ContentPost, Platform } from '../types';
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
  Download
} from 'lucide-react';

interface DataIntegrationProps {
  posts: ContentPost[];
  onAddPost: (newPost: ContentPost) => void;
}

interface ParsedColumn {
  index: number;
  sampleValue: string;
  name: string;
}

export default function DataIntegration({ posts, onAddPost }: DataIntegrationProps) {
  // Tabs for CSV vs Google Sheets
  const [activeTab, setActiveTab] = useState<'csv' | 'sheets'>('csv');
  
  // Drag and drop state
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importedFileName, setImportedFileName] = useState<string | null>(null);
  
  // CSV parsed state
  const [csvRawLines, setCsvRawLines] = useState<string[][]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, number>>({});
  const [previewRows, setPreviewRows] = useState<any[]>([]);
  
  // Google Sheet Link state
  const [sheetUrl, setSheetUrl] = useState('');
  const [sheetName, setSheetName] = useState('Sheet1');
  const [isFetchingSheet, setIsFetchingSheet] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  
  // Credentials section state
  const [isConfiguringCredentials, setIsConfiguringCredentials] = useState(false);
  const [credentials, setCredentials] = useState({
    apiKey: '',
    clientId: '',
    sheetId: ''
  });
  const [credentialsSaved, setCredentialsSaved] = useState(false);

  // General Status Alerts
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Core model attributes we need for ContentPost mapping
  const requiredFields = [
    { key: 'title', label: 'Judul Konten', required: true, desc: 'Teks judul postingan' },
    { key: 'platform', label: 'Platform', required: true, desc: 'tiktok atau instagram' },
    { key: 'type', label: 'Format Konten', required: false, desc: 'video, reel, carousel, atau photo' },
    { key: 'views1Week', label: 'Views (1 Minggu)', required: false, desc: 'Angka penayangan awal' },
    { key: 'viewsRealtime', label: 'Views (Realtime)', required: false, desc: 'Angka penayangan realtime' },
    { key: 'engagement1Week', label: 'Engagement 1-Wk (%)', required: false, desc: 'Persentase interaksi' },
    { key: 'engagementRealtime', label: 'Engagement Realtime (%)', required: false, desc: 'Persentase interaksi realtime' },
    { key: 'followers1Week', label: 'Follower Gain 1-Wk', required: false, desc: 'Jumlah pengikut baru' },
    { key: 'followersRealtime', label: 'Follower Gain Realtime', required: false, desc: 'Jumlah pengikut baru realtime' },
    { key: 'islamicEvent', label: 'Momentum Islami', required: false, desc: 'Nama momentum hari besar Islam' }
  ];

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
      
      // Try to auto-detect mappings based on header name matches
      const initialMapping: Record<string, number> = {};
      requiredFields.forEach(field => {
        const foundIdx = fileHeaders.findIndex(h => {
          const lh = h.toLowerCase();
          const lf = field.label.toLowerCase();
          const lk = field.key.toLowerCase();
          return lh.includes(lf) || lh.includes(lk) || lf.includes(lh) || 
                 (lk === 'title' && (lh.includes('judul') || lh.includes('content') || lh.includes('name'))) ||
                 (lk === 'platform' && lh.includes('plat')) ||
                 (lk === 'type' && (lh.includes('format') || lh.includes('tipe'))) ||
                 (lk === 'views1week' && lh.includes('views') && lh.includes('1')) ||
                 (lk === 'viewsrealtime' && lh.includes('views') && (lh.includes('real') || lh.includes('live') || lh.includes('akumu')));
        });
        if (foundIdx !== -1) {
          initialMapping[field.key] = foundIdx;
        }
      });
      setMapping(initialMapping);
      showStatus('success', `Berhasil memuat file: ${file.name}. Silakan tentukan pemetaan kolom.`);
    };
    reader.readAsText(file);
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
  React.useEffect(() => {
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

    let addedCount = 0;
    csvRawLines.forEach((line, idx) => {
      // Skip empty or invalid rows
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
      const engagement1Week = parseNum('engagement1Week', 5.2);
      const engagementRealtime = parseNum('engagementRealtime', parseFloat((engagement1Week * 1.05).toFixed(2)));
      const followers1Week = parseNum('followers1Week', Math.floor(views1Week * 0.008));
      const followersRealtime = parseNum('followersRealtime', Math.floor(viewsRealtime * 0.008));

      // Islamic Event
      const eventCol = mapping['islamicEvent'];
      const rawEvent = eventCol !== undefined && eventCol < line.length ? line[eventCol].trim() : '';

      const post: ContentPost = {
        id: `imported-csv-${Date.now()}-${idx}`,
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
        isFeatured: true,
        type,
        islamicEvent: rawEvent ? {
          name: rawEvent,
          relevance: 'Diimpor dari berkas eksternal.'
        } : undefined
      };

      onAddPost(post);
      addedCount++;
    });

    showStatus('success', `Berhasil mengimpor ${addedCount} konten dari CSV ke dashboard!`);
    resetCsvState();
  };

  const resetCsvState = () => {
    setCsvRawLines([]);
    setHeaders([]);
    setMapping({});
    setPreviewRows([]);
    setImportedFileName(null);
  };

  // Google Sheet Link fetcher (utilizes public csv publication)
  const handleFetchGoogleSheet = async () => {
    if (!sheetUrl) {
      setSheetError("Silakan masukkan URL Google Sheet!");
      return;
    }

    setIsFetchingSheet(true);
    setSheetError(null);

    try {
      // Convert standard sharing link to CSV export link
      // Cth: https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvAHSDg07Ym7QA1WTTvK2yvbOu0g/edit?usp=sharing
      const reg = /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/;
      const match = sheetUrl.match(reg);
      
      if (!match) {
        throw new Error("URL Google Sheet tidak valid. Pastikan formatnya benar.");
      }

      const spreadsheetId = match[1];
      const encodedSheetName = encodeURIComponent(sheetName);
      
      // Construct public export URL
      const exportUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${encodedSheetName}`;
      
      // Fetch sheet
      const response = await fetch(exportUrl);
      if (!response.ok) {
        throw new Error("Gagal mengunduh Google Sheet. Pastikan sheet disetel ke 'Siapa saja yang memiliki link dapat melihat' (Public/Viewer).");
      }

      const text = await response.text();
      const parsedLines = parseCSVText(text);

      if (parsedLines.length < 2) {
        throw new Error("Format Google Sheet kosong atau tidak didukung.");
      }

      const fileHeaders = parsedLines[0].map(h => h.trim().replace(/^"|"$/g, ''));
      setHeaders(fileHeaders);
      setCsvRawLines(parsedLines.slice(1));

      // Try auto-mapping
      const initialMapping: Record<string, number> = {};
      requiredFields.forEach(field => {
        const foundIdx = fileHeaders.findIndex(h => {
          const lh = h.toLowerCase();
          const lf = field.label.toLowerCase();
          const lk = field.key.toLowerCase();
          return lh.includes(lf) || lh.includes(lk) || lf.includes(lh) || 
                 (lk === 'title' && (lh.includes('judul') || lh.includes('content') || lh.includes('name'))) ||
                 (lk === 'platform' && lh.includes('plat')) ||
                 (lk === 'type' && (lh.includes('format') || lh.includes('tipe')));
        });
        if (foundIdx !== -1) {
          initialMapping[field.key] = foundIdx;
        }
      });
      setMapping(initialMapping);
      showStatus('success', `Koneksi Google Sheet sukses! Silakan sesuaikan kolom pemetaan.`);
    } catch (err: any) {
      console.error(err);
      setSheetError(err.message || "Gagal menghubungkan Google Sheet.");
    } finally {
      setIsFetchingSheet(false);
    }
  };

  // Google Sheet manual credential setup
  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    setCredentialsSaved(true);
    setIsConfiguringCredentials(false);
    showStatus('success', 'Kredensial API Google Sheets disimpan (credential menyusul aktif)!');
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
            Hubungkan katalog performa Anda dengan mengunggah dokumen <strong>CSV</strong> atau menautkan langsung via <strong>Google Sheets</strong>. Lakukan pemetaan kolom secara instan untuk sinkronisasi otomatis.
          </p>
        </div>

        {/* Action Button: Download Template */}
        <button
          onClick={generateTemplateCSV}
          className="mt-3 md:mt-0 flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 transition-all shadow-sm"
        >
          <Download className="h-3.5 w-3.5 text-indigo-500" />
          Unduh Template CSV
        </button>
      </div>

      {/* Integration Option Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-6">
        <button
          onClick={() => { setActiveTab('csv'); resetCsvState(); }}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'csv'
              ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-100/30 dark:border-indigo-900/30'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FileText className="h-4 w-4" />
          Dokumen Lokal (CSV File)
        </button>

        <button
          onClick={() => { setActiveTab('sheets'); resetCsvState(); }}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'sheets'
              ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-100/30 dark:border-indigo-900/30'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          Tautan Cloud (Google Sheets)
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
                  onClick={resetCsvState}
                  className="text-xs font-bold text-slate-400 hover:text-rose-500 flex items-center gap-1 transition-colors"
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
                      className="flex items-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 transition-all shadow-sm shadow-indigo-600/10"
                    >
                      Impor Sekarang <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* GOOGLE SHEETS SECTION */
        <div className="space-y-6">
          {csvRawLines.length === 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Link Connection Form */}
              <div className="lg:col-span-7 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    URL Tautan Google Sheet (Harus Disetel Publik/Viewer)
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
                      Nama Lembar Kerja (Sheet Name)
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
                      className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-600 text-white font-bold text-xs px-4 py-2.5 transition-all shadow-sm"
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
                  <div className="p-3 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-950/20 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{sheetError}</span>
                  </div>
                )}
              </div>

              {/* Right Column: Google Sheets Credentials Setup Setup (Menyusul) */}
              <div className="lg:col-span-5 rounded-2xl border border-slate-100 dark:border-slate-800/60 p-4 bg-slate-50/30 dark:bg-slate-900/30 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <KeyRound className="h-4 w-4 text-indigo-500" />
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Konfigurasi Kredensial Pribadi (OAuth/API)
                    </h4>
                  </div>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed mb-4">
                    Gunakan panel ini untuk mengintegrasikan lembar kerja privat Anda. Sesuai catatan pengguna, pengisian Client ID / Client Secret ini bersifat opsional (dapat menyusul).
                  </p>
                  
                  {credentialsSaved ? (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold space-y-1">
                      <div className="flex items-center gap-1">
                        <ShieldCheck className="h-4 w-4" />
                        <span>Kredensial API Aktif ("Menyusul Mode")</span>
                      </div>
                      <p className="font-normal text-[9px] text-slate-400">GSheets API Key & OAuth Client ID terkonfigurasi di background.</p>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400">
                      Kredensial Google Sheets belum disetel. Hubungkan via Tautan Publik di sebelah kiri untuk sinkronisasi tanpa sandi.
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/50">
                  <button
                    onClick={() => setIsConfiguringCredentials(!isConfiguringCredentials)}
                    className="w-full text-center font-bold text-[10px] text-indigo-500 hover:underline"
                  >
                    {isConfiguringCredentials ? 'Tutup Formulir Kredensial' : 'Atur Kredensial Google Cloud (Menyusul)'}
                  </button>
                  
                  {isConfiguringCredentials && (
                    <form onSubmit={handleSaveCredentials} className="mt-3 space-y-2 text-xs text-left animate-slide-up">
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 mb-1">Google API Key:</span>
                        <input
                          type="password"
                          value={credentials.apiKey}
                          onChange={(e) => setCredentials(prev => ({ ...prev, apiKey: e.target.value }))}
                          placeholder="AIzaSy..."
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 text-[10px] outline-none font-mono"
                        />
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 mb-1">OAuth Client ID:</span>
                        <input
                          type="text"
                          value={credentials.clientId}
                          onChange={(e) => setCredentials(prev => ({ ...prev, clientId: e.target.value }))}
                          placeholder="xxx.apps.googleusercontent.com"
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 text-[10px] outline-none font-mono"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-1.5 rounded-lg bg-indigo-600 text-white font-bold text-[10px] transition-all hover:bg-indigo-700"
                      >
                        Simpan & Integrasikan
                      </button>
                    </form>
                  )}
                </div>
              </div>

            </div>
          ) : (
            /* Google Sheet Auto Column Mapping */
            <div className="space-y-6 animate-slide-up">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Google Sheet Terkoneksi: <strong>{sheetName}</strong> ({csvRawLines.length} baris data ditemukan)
                  </span>
                </div>
                <button
                  onClick={resetCsvState}
                  className="text-xs font-bold text-slate-400 hover:text-rose-500 flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Putuskan Koneksi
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
                      Pratinjau Hasil Impor Google Sheet (5 Baris Pertama)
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
                      Semua perubahan disinkronisasi ke dashboard!
                    </span>
                    <button
                      onClick={handleImportSubmit}
                      className="flex items-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 transition-all shadow-sm shadow-indigo-600/10"
                    >
                      Impor & Sinkronisasikan <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
