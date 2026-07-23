import React, { useState, FormEvent } from 'react';
import { ContentPost, Platform } from '../types';
import { Search, Info, AlertTriangle, Filter, Plus, Calendar, Sparkles, Check, Trash2, Edit, Upload, Image as ImageIcon, Link as LinkIcon } from 'lucide-react';

interface ContentListProps {
  posts: ContentPost[];
  onAddPost: (newPost: ContentPost) => void;
  onDeletePost: (id: string) => void;
  onEditPost: (editedPost: ContentPost) => void;
}

const PRESET_THUMBNAILS = [
  { label: 'Kuliner / Food', url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150' },
  { label: 'Fashion / OOTD', url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=150' },
  { label: 'Masjid / Religi', url: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?w=150' },
  { label: 'Wisata / Travel', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=150' },
  { label: 'Lentera / Malam', url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=150' },
  { label: 'Al-Qur\'an / Doa', url: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=150' },
];

export default function ContentList({ posts, onAddPost, onDeletePost, onEditPost }: ContentListProps) {
  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | 'all'>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  
  // Timeline State: '1week' (1-week post cutoff) vs 'realtime' (continuous live statistics)
  const [timelineMode, setTimelineMode] = useState<'1week' | 'realtime'>('1week');

  // Add content modal state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPlatform, setNewPlatform] = useState<Platform>('tiktok');
  const [newType, setNewType] = useState<'video' | 'reel' | 'carousel' | 'photo'>('video');
  const [newThumbnail, setNewThumbnail] = useState('');
  const [newViews1Week, setNewViews1Week] = useState('');
  const [newViewsReal, setNewViewsReal] = useState('');
  const [newLikesReal, setNewLikesReal] = useState('');
  const [newCommentsReal, setNewCommentsReal] = useState('');
  const [newSavesReal, setNewSavesReal] = useState('');
  const [newSharesReal, setNewSharesReal] = useState('');
  const [newEng1Week, setNewEng1Week] = useState('');
  const [newEngReal, setNewEngReal] = useState('');
  const [newFollowers1Week, setNewFollowers1Week] = useState('');
  const [newFollowersReal, setNewFollowersReal] = useState('');
  const [newIslamicEvent, setNewIslamicEvent] = useState('');
  const [newAnomaly, setNewAnomaly] = useState<'none' | 'drop' | 'mismatch'>('none');
  const [newAnomalyDesc, setNewAnomalyDesc] = useState('');

  // Auto-calculate ER for Add Modal
  const autoRecalculateAddER = (vReal: string, l: string, c: string, sa: string, sh: string) => {
    const views = Number(vReal) || 0;
    const likes = Number(l) || 0;
    const comments = Number(c) || 0;
    const saves = Number(sa) || 0;
    const shares = Number(sh) || 0;
    const totalInteractions = likes + comments + saves + shares;

    if (views > 0 && totalInteractions > 0) {
      const er = Number(((totalInteractions / views) * 100).toFixed(2));
      setNewEngReal(String(er));
      setNewEng1Week(String(Number((er * 0.95).toFixed(2))));
    }
  };

  // Bulk add modal states
  const [isBulkAddOpen, setIsBulkAddOpen] = useState(false);
  const [bulkPosts, setBulkPosts] = useState<any[]>([]);
  const [pastedText, setPastedText] = useState('');

  // Edit content state
  const [editingPost, setEditingPost] = useState<ContentPost | null>(null);

  // Helper to update fields in Edit Modal with automatic ER recalculation
  const handleUpdateEditField = (field: keyof ContentPost, val: any) => {
    setEditingPost(prev => {
      if (!prev) return null;
      const updated = { ...prev, [field]: val };

      if (field === 'viewsRealtime' || field === 'likesRealtime' || field === 'commentsRealtime' || field === 'savesRealtime' || field === 'sharesRealtime') {
        const views = updated.viewsRealtime || 1;
        const currentER = updated.engagementRealtime || 5.5;
        const l = updated.likesRealtime ?? Math.floor(views * (currentER / 100) * 0.8);
        const c = updated.commentsRealtime ?? Math.floor(views * (currentER / 100) * 0.1);
        const sa = updated.savesRealtime ?? Math.floor(views * (currentER / 100) * 0.07);
        const sh = updated.sharesRealtime ?? Math.floor(views * (currentER / 100) * 0.03);

        const total = l + c + sa + sh;
        if (views > 0 && total >= 0) {
          updated.engagementRealtime = Number(((total / views) * 100).toFixed(2));
        }
      }
      return updated;
    });
  };

  // Helper for reading file uploads as base64 Data URLs
  const handleFileUpload = (file: File, callback: (url: string) => void) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        callback(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Quick simulation template for bulk adding
  const handleSimulateBulk = () => {
    const simulated = [
      {
        tempId: `bulk-1-${Date.now()}`,
        title: "Kisah Inspiratif Keajaiban Istighfar Sebelum Sahur",
        platform: "tiktok" as Platform,
        type: "video" as const,
        views1Week: 185000,
        viewsRealtime: 215000,
        engagement1Week: 7.2,
        engagementRealtime: 7.8,
        followers1Week: 1450,
        followersRealtime: 1800,
        islamicEvent: "Ramadan 1447 H"
      },
      {
        tempId: `bulk-2-${Date.now()}`,
        title: "Panduan Doa Mustajab Menyambut Malam Lailatul Qadar",
        platform: "tiktok" as Platform,
        type: "video" as const,
        views1Week: 260000,
        viewsRealtime: 310000,
        engagement1Week: 8.5,
        engagementRealtime: 9.2,
        followers1Week: 3100,
        followersRealtime: 3800,
        islamicEvent: "Nuzulul Qur'an 1447 H"
      },
      {
        tempId: `bulk-3-${Date.now()}`,
        title: "Tren Outfit Syar'i Anggun Lebaran Idul Fitri",
        platform: "instagram" as Platform,
        type: "reel" as const,
        views1Week: 140000,
        viewsRealtime: 175000,
        engagement1Week: 5.6,
        engagementRealtime: 6.3,
        followers1Week: 1100,
        followersRealtime: 1450,
        islamicEvent: "Idul Fitri 1447 H"
      },
      {
        tempId: `bulk-4-${Date.now()}`,
        title: "Kriteria Sapi Kurban Terbaik Sesuai Syariat Islam",
        platform: "instagram" as Platform,
        type: "carousel" as const,
        views1Week: 115000,
        viewsRealtime: 130000,
        engagement1Week: 4.5,
        engagementRealtime: 4.9,
        followers1Week: 450,
        followersRealtime: 600,
        islamicEvent: "Idul Adha 1447 H"
      }
    ];
    setBulkPosts(simulated);
    setPastedText('');
  };

  // Auto-parse pasted titles from textarea
  const handlePastedTextChange = (text: string) => {
    setPastedText(text);
    if (!text.trim()) {
      setBulkPosts([]);
      return;
    }
    
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    const parsed = lines.map((line, idx) => {
      const isInstagram = line.toLowerCase().includes('instagram') || line.toLowerCase().includes('reel') || line.toLowerCase().includes('carousel') || line.toLowerCase().includes('ig') || line.toLowerCase().includes('outfit');
      const platform: Platform = isInstagram ? 'instagram' : 'tiktok';
      const type = isInstagram ? ('reel' as const) : ('video' as const);
      
      const views1Week = Math.floor(Math.random() * (170000 - 60000) + 60000);
      const viewsRealtime = Math.floor(views1Week * (Math.random() * (1.35 - 1.1) + 1.1));
      const engagement1Week = Number((Math.random() * (8.5 - 3.5) + 3.5).toFixed(1));
      const engagementRealtime = Number((engagement1Week + (Math.random() * (1.2 - (-0.4)) + (-0.4))).toFixed(1));
      const followers1Week = Math.floor(views1Week * (Math.random() * (0.012 - 0.005) + 0.005));
      const followersRealtime = Math.floor(followers1Week * (Math.random() * (1.35 - 1.1) + 1.1));

      // Guess Islamic event associations
      let islamicEvent = "";
      const lower = line.toLowerCase();
      if (lower.includes('ramadan') || lower.includes('puasa') || lower.includes('sahur')) {
        islamicEvent = "Ramadan 1447 H";
      } else if (lower.includes('fitri') || lower.includes('lebaran') || lower.includes('mudik') || lower.includes('idul fitri')) {
        islamicEvent = "Idul Fitri 1447 H";
      } else if (lower.includes('adha') || lower.includes('kurban') || lower.includes('haji') || lower.includes('sapi') || lower.includes('kambing')) {
        islamicEvent = "Idul Adha 1447 H";
      } else if (lower.includes('isra') || lower.includes('mi\'raj')) {
        islamicEvent = "Isra Mi'raj 1447 H";
      }
      
      return {
        tempId: `bulk-paste-${idx}-${Date.now()}`,
        title: line.trim(),
        platform,
        type,
        views1Week,
        viewsRealtime,
        engagement1Week,
        engagementRealtime,
        followers1Week,
        followersRealtime,
        islamicEvent
      };
    });
    setBulkPosts(parsed);
  };

  // Add blank row to bulk form
  const handleAddBulkRow = () => {
    setBulkPosts(prev => [
      ...prev,
      {
        tempId: `bulk-row-${Date.now()}-${Math.random()}`,
        title: '',
        platform: 'tiktok',
        type: 'video',
        views1Week: 100000,
        viewsRealtime: 120000,
        engagement1Week: 5.0,
        engagementRealtime: 5.5,
        followers1Week: 600,
        followersRealtime: 750,
        islamicEvent: ''
      }
    ]);
  };

  // Delete row in bulk form
  const handleRemoveBulkRow = (tempId: string) => {
    setBulkPosts(prev => prev.filter(p => p.tempId !== tempId));
  };

  // Update cell in bulk form
  const handleUpdateBulkRow = (tempId: string, field: string, value: any) => {
    setBulkPosts(prev => prev.map(p => {
      if (p.tempId === tempId) {
        return { ...p, [field]: value };
      }
      return p;
    }));
  };

  // Submit all bulk posts
  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validRows = bulkPosts.filter(p => p.title.trim().length > 0);
    if (validRows.length === 0) {
      alert("Silakan masukkan minimal 1 judul konten di baris tabel!");
      return;
    }

    validRows.forEach((bp, idx) => {
      const viewsReal = Number(bp.viewsRealtime) || 120000;
      const initialEng = Number(bp.engagementRealtime) || 5.5;

      const likes = bp.likesRealtime !== undefined ? Number(bp.likesRealtime) : Math.floor(viewsReal * (initialEng / 100) * 0.8);
      const comments = bp.commentsRealtime !== undefined ? Number(bp.commentsRealtime) : Math.floor(viewsReal * (initialEng / 100) * 0.1);
      const saves = bp.savesRealtime !== undefined ? Number(bp.savesRealtime) : Math.floor(viewsReal * (initialEng / 100) * 0.07);
      const shares = bp.sharesRealtime !== undefined ? Number(bp.sharesRealtime) : Math.floor(viewsReal * (initialEng / 100) * 0.03);

      const totalInteractions = likes + comments + saves + shares;
      const calculatedER = viewsReal > 0 && totalInteractions > 0 
        ? Number(((totalInteractions / viewsReal) * 100).toFixed(2))
        : initialEng;

      const post: ContentPost = {
        id: `custom-bulk-${Date.now()}-${idx}`,
        title: bp.title,
        platform: bp.platform,
        postedAt: new Date().toISOString().split('T')[0],
        thumbnail: bp.platform === 'tiktok' 
          ? 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150' 
          : 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=150',
        views1Week: Number(bp.views1Week) || 100000,
        viewsRealtime: viewsReal,
        likesRealtime: likes,
        commentsRealtime: comments,
        savesRealtime: saves,
        sharesRealtime: shares,
        engagement1Week: Number(bp.engagement1Week) || Number((calculatedER * 0.95).toFixed(2)),
        engagementRealtime: calculatedER,
        followers1Week: Number(bp.followers1Week) || 500,
        followersRealtime: Number(bp.followersRealtime) || 600,
        isFeatured: true,
        type: bp.type,
        islamicEvent: bp.islamicEvent ? {
          name: bp.islamicEvent,
          relevance: 'Ditambahkan secara kolektif.'
        } : undefined
      };
      onAddPost(post);
    });

    setIsBulkAddOpen(false);
    setBulkPosts([]);
    setPastedText('');
  };

  // Handle form submit to add custom post
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    const viewsReal = Number(newViewsReal) || 150000;
    const initialEng = Number(newEngReal) || 5.5;

    const likesReal = newLikesReal !== '' ? Number(newLikesReal) : Math.floor(viewsReal * (initialEng / 100) * 0.8);
    const commentsReal = newCommentsReal !== '' ? Number(newCommentsReal) : Math.floor(viewsReal * (initialEng / 100) * 0.1);
    const savesReal = newSavesReal !== '' ? Number(newSavesReal) : Math.floor(viewsReal * (initialEng / 100) * 0.07);
    const sharesReal = newSharesReal !== '' ? Number(newSharesReal) : Math.floor(viewsReal * (initialEng / 100) * 0.03);

    const totalInteractions = likesReal + commentsReal + savesReal + sharesReal;
    const computedER = viewsReal > 0 && totalInteractions > 0 
      ? Number(((totalInteractions / viewsReal) * 100).toFixed(2))
      : initialEng;

    const post: ContentPost = {
      id: `custom-${Date.now()}`,
      title: newTitle,
      platform: newPlatform,
      postedAt: new Date().toISOString().split('T')[0],
      thumbnail: newThumbnail.trim() 
        ? newThumbnail.trim() 
        : (newPlatform === 'tiktok' 
            ? 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150' 
            : 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=150'),
      views1Week: Number(newViews1Week) || Math.floor(viewsReal * 0.8),
      viewsRealtime: viewsReal,
      likesRealtime: likesReal,
      commentsRealtime: commentsReal,
      savesRealtime: savesReal,
      sharesRealtime: sharesReal,
      engagement1Week: Number(newEng1Week) || Number((computedER * 0.95).toFixed(2)),
      engagementRealtime: computedER,
      followers1Week: Number(newFollowers1Week) || 800,
      followersRealtime: Number(newFollowersReal) || 1000,
      isFeatured: true,
      type: newType,
      islamicEvent: newIslamicEvent ? {
        name: newIslamicEvent,
        relevance: 'Ditambahkan secara manual oleh pengguna sebagai momentum konten.'
      } : undefined,
      anomaly: newAnomaly !== 'none' ? {
        type: newAnomaly,
        severity: newAnomaly === 'drop' ? 'critical' : 'warning',
        description: newAnomalyDesc || 'Anomali terdeteksi otomatis pada konten ini.'
      } : undefined
    };

    onAddPost(post);
    setIsAddOpen(false);
    
    // Reset form
    setNewTitle('');
    setNewThumbnail('');
    setNewViews1Week('');
    setNewViewsReal('');
    setNewLikesReal('');
    setNewCommentsReal('');
    setNewSavesReal('');
    setNewSharesReal('');
    setNewEng1Week('');
    setNewEngReal('');
    setNewFollowers1Week('');
    setNewFollowersReal('');
    setNewIslamicEvent('');
    setNewAnomaly('none');
    setNewAnomalyDesc('');
  };

  // Filter posts
  const filteredPosts = posts.filter((post) => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlatform = selectedPlatform === 'all' || post.platform === selectedPlatform;
    const matchesType = selectedType === 'all' || post.type === selectedType;
    return matchesSearch && matchesPlatform && matchesType;
  });

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
    return num.toLocaleString('id-ID');
  };

  return (
    <div className="rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-6 shadow-sm" id="content-library-card">
      
      {/* Header and Timeline Toggle */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-50 dark:border-slate-800/40 pb-5">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Katalog & Performa Konten</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Daftar seluruh konten dengan detail KPI, klasifikasi momentum hari besar Islam, dan status anomali.
          </p>
        </div>

        {/* Timeline Toggle (2 Lini Masa) */}
        <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800/40 p-1 rounded-xl self-start">
          <button
            onClick={() => setTimelineMode('1week')}
            className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              timelineMode === '1week'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" /> Post 1 Minggu Pertama
          </button>
          <button
            onClick={() => setTimelineMode('realtime')}
            className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              timelineMode === 'realtime'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 animate-pulse" /> Realtime (Akumulatif)
          </button>
        </div>
      </div>

      {/* Filters bar */}
      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari judul konten atau momentum..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 py-2 pl-9 pr-4 text-sm outline-none focus:border-indigo-500 dark:focus:border-indigo-400 focus:bg-white dark:focus:bg-slate-900 text-slate-700 dark:text-slate-200"
            />
          </div>

          {/* Platform filter */}
          <div className="relative">
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value as Platform | 'all')}
              className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 outline-none focus:border-indigo-500"
            >
              <option value="all">Semua Platform</option>
              <option value="tiktok">TikTok Only</option>
              <option value="instagram">Instagram Only</option>
            </select>
          </div>

          {/* Type filter */}
          <div className="relative">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 outline-none focus:border-indigo-500"
            >
              <option value="all">Semua Format</option>
              <option value="video">TikTok Video</option>
              <option value="reel">Instagram Reel</option>
              <option value="carousel">Carousel</option>
              <option value="photo">Single Photo</option>
            </select>
          </div>
        </div>

        {/* Add Content Button Actions */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <button
            onClick={() => {
              handleSimulateBulk();
              setIsBulkAddOpen(true);
            }}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 shadow-sm transition-all"
          >
            <Plus className="h-4 w-4 text-indigo-500" /> Tambah Banyak (Bulk)
          </button>
          
          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all"
          >
            <Plus className="h-4 w-4" /> Tambah Konten Manual
          </button>
        </div>
      </div>

      {/* Content Table / List */}
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-50 dark:border-slate-800/40">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-slate-800/20 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-slate-100 dark:border-slate-800/50">
              <th className="p-4">Konten / Detail Post</th>
              <th className="p-4">Format</th>
              <th className="p-4 text-right">Views</th>
              <th className="p-4 text-right">Likes</th>
              <th className="p-4 text-right">Comments</th>
              <th className="p-4 text-right">Saves</th>
              <th className="p-4 text-right">Shares</th>
              <th className="p-4 text-right">Engagement</th>
              <th className="p-4 text-right">Followers</th>
              <th className="p-4">Momentum Hari Besar</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-slate-700 dark:text-slate-300">
            {filteredPosts.length === 0 ? (
              <tr>
                <td colSpan={11} className="p-8 text-center text-sm text-slate-400">
                  Tidak ditemukan konten yang cocok dengan filter pencarian.
                </td>
              </tr>
            ) : (
              filteredPosts.map((post) => {
                const hasAnomaly = !!post.anomaly;
                
                // Get metrics based on active timeline mode
                const views = timelineMode === '1week' ? post.views1Week : post.viewsRealtime;
                const eng = timelineMode === '1week' ? post.engagement1Week : post.engagementRealtime;
                const followers = timelineMode === '1week' ? post.followers1Week : post.followersRealtime;

                // Derive other metrics dynamically for consistent support across 1-week/realtime modes
                const likes = timelineMode === '1week' 
                  ? (post.likesRealtime ? Math.floor(post.likesRealtime * 0.8) : Math.floor(post.views1Week * (post.engagement1Week / 100) * 0.8))
                  : (post.likesRealtime ?? Math.floor(post.viewsRealtime * (post.engagementRealtime / 100) * 0.8));

                const comments = timelineMode === '1week'
                  ? (post.commentsRealtime ? Math.floor(post.commentsRealtime * 0.8) : Math.floor(post.views1Week * (post.engagement1Week / 100) * 0.1))
                  : (post.commentsRealtime ?? Math.floor(post.viewsRealtime * (post.engagementRealtime / 100) * 0.1));

                const saves = timelineMode === '1week'
                  ? (post.savesRealtime ? Math.floor(post.savesRealtime * 0.8) : Math.floor(post.views1Week * (post.engagement1Week / 100) * 0.07))
                  : (post.savesRealtime ?? Math.floor(post.viewsRealtime * (post.engagementRealtime / 100) * 0.07));

                const shares = timelineMode === '1week'
                  ? (post.sharesRealtime ? Math.floor(post.sharesRealtime * 0.8) : Math.floor(post.views1Week * (post.engagement1Week / 100) * 0.03))
                  : (post.sharesRealtime ?? Math.floor(post.viewsRealtime * (post.engagementRealtime / 100) * 0.03));

                return (
                  <tr
                    key={post.id}
                    className={`group hover:bg-slate-50/30 dark:hover:bg-slate-800/10 transition-colors ${
                      hasAnomaly ? 'bg-amber-50/10 dark:bg-amber-950/5' : ''
                    }`}
                  >
                    {/* Content / Detail Post */}
                    <td className="p-4 max-w-sm">
                      <div className="flex items-start gap-3">
                        <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-100 dark:border-slate-800 group/thumb">
                          <img
                            src={post.thumbnail}
                            alt={post.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                          <span className={`absolute bottom-0 right-0 rounded-tl-md px-1 py-0.5 text-[8px] font-bold text-white uppercase ${
                            post.platform === 'tiktok' ? 'bg-black' : 'bg-gradient-to-tr from-yellow-500 to-purple-600'
                          }`}>
                            {post.platform === 'tiktok' ? 'TT' : 'IG'}
                          </span>

                          {/* Quick Hover Thumbnail Overlay */}
                          <label
                            className="absolute inset-0 bg-black/75 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer z-10"
                            title="Klik untuk ganti gambar thumbnail"
                          >
                            <Upload className="h-3.5 w-3.5 text-white" />
                            <span className="text-[7px] text-white font-bold uppercase tracking-tight mt-0.5">Ganti</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  handleFileUpload(e.target.files[0], (url) => {
                                    onEditPost({ ...post, thumbnail: url });
                                  });
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-semibold text-sm line-clamp-1 text-slate-800 dark:text-slate-200">
                              {post.title}
                            </span>
                            {post.isFeatured && (
                              <span className="inline-block bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold text-[9px] px-1.5 py-0.2 rounded">
                                Unggulan
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400">
                            <span>Posted: {post.postedAt}</span>
                            {hasAnomaly && (
                              <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-medium">
                                <AlertTriangle className="h-3 w-3 animate-bounce" /> Anomali Terdeteksi
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Format */}
                    <td className="p-4 text-xs font-medium text-slate-500 capitalize">
                      {post.type}
                    </td>

                    {/* Views */}
                    <td className="p-4 text-right text-sm font-mono font-medium">
                      {formatNumber(views)}
                    </td>

                    {/* Likes */}
                    <td className="p-4 text-right text-sm font-mono font-medium text-slate-600 dark:text-slate-400">
                      {formatNumber(likes)}
                    </td>

                    {/* Comments */}
                    <td className="p-4 text-right text-sm font-mono font-medium text-slate-600 dark:text-slate-400">
                      {formatNumber(comments)}
                    </td>

                    {/* Saves */}
                    <td className="p-4 text-right text-sm font-mono font-medium text-slate-600 dark:text-slate-400">
                      {formatNumber(saves)}
                    </td>

                    {/* Shares */}
                    <td className="p-4 text-right text-sm font-mono font-medium text-slate-600 dark:text-slate-400">
                      {formatNumber(shares)}
                    </td>

                    {/* Engagement */}
                    <td className="p-4 text-right text-sm font-mono font-medium">
                      {eng}%
                    </td>

                    {/* Followers */}
                    <td className={`p-4 text-right text-sm font-mono font-medium ${
                      followers >= 0 
                        ? 'text-slate-700 dark:text-slate-300' 
                        : 'text-rose-600 dark:text-rose-400'
                    }`}>
                      {followers >= 0 ? '+' : ''}{formatNumber(followers)}
                    </td>

                    {/* Islamic Event Tagging */}
                    <td className="p-4">
                      {post.islamicEvent ? (
                        <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          {post.islamicEvent.name}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 font-mono">-</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => setEditingPost(post)}
                          className="text-slate-300 hover:text-indigo-600 dark:text-slate-600 dark:hover:text-indigo-400 p-1.5 rounded-lg hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 transition-all"
                          title="Edit konten"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onDeletePost(post.id)}
                          className="text-slate-300 hover:text-rose-600 dark:text-slate-600 dark:hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-50/50 dark:hover:bg-rose-950/20 transition-all"
                          title="Hapus konten"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Manual Add Content Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">Tambah Konten Baru Secara Manual</h4>
            <p className="text-xs text-slate-400 mt-1">
              Tambahkan detail performa konten Anda untuk mensimulasikan tren pertumbuhan, tagging keagamaan Islam, atau pemicuan anomali statistik.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase">Judul Konten</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Kumpulan Doa Mustajab di Hari Arafah"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900"
                />
              </div>

              {/* Thumbnail Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Thumbnail / Gambar Sampul Konten
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                  {/* Live Preview */}
                  <div className="relative h-16 w-16 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center">
                    {newThumbnail ? (
                      <img
                        src={newThumbnail}
                        alt="Preview thumbnail"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-400 text-center">
                        <ImageIcon className="h-5 w-5 stroke-1" />
                        <span className="text-[8px] mt-0.5">Preset / URL</span>
                      </div>
                    )}
                  </div>

                  {/* Controls */}
                  <div className="flex-1 w-full space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        placeholder="Paste URL gambar (https://...)"
                        value={newThumbnail}
                        onChange={(e) => setNewThumbnail(e.target.value)}
                        className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                      />
                      
                      {/* Upload File Button */}
                      <label className="shrink-0 flex items-center gap-1 cursor-pointer bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 font-bold px-3 py-1.5 rounded-lg border border-indigo-200/60 dark:border-indigo-800/40 text-xs transition-colors">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              handleFileUpload(e.target.files[0], setNewThumbnail);
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Preset Chips */}
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Atau Pilih Preset Gambar:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {PRESET_THUMBNAILS.map((preset, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setNewThumbnail(preset.url)}
                            className={`text-[10px] px-2 py-0.5 rounded-md font-medium border transition-colors ${
                              newThumbnail === preset.url
                                ? 'bg-indigo-600 text-white border-indigo-600 font-bold'
                                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Platform and Type */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Platform</label>
                  <select
                    value={newPlatform}
                    onChange={(e) => {
                      const plat = e.target.value as Platform;
                      setNewPlatform(plat);
                      setNewType(plat === 'tiktok' ? 'video' : 'reel');
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200"
                  >
                    <option value="tiktok">TikTok</option>
                    <option value="instagram">Instagram</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Format Post</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200"
                  >
                    {newPlatform === 'tiktok' ? (
                      <option value="video">TikTok Video</option>
                    ) : (
                      <>
                        <option value="reel">Instagram Reel</option>
                        <option value="carousel">Carousel</option>
                        <option value="photo">Single Photo</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* Views */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Views (1 Minggu Pertama)</label>
                  <input
                    type="number"
                    placeholder="e.g., 500000"
                    value={newViews1Week}
                    onChange={(e) => setNewViews1Week(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Views (Realtime Akumulatif)</label>
                  <input
                    type="number"
                    placeholder="e.g., 650000"
                    value={newViewsReal}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewViewsReal(val);
                      autoRecalculateAddER(val, newLikesReal, newCommentsReal, newSavesReal, newSharesReal);
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Rincian Metrik Interaksi (Likes, Comments, Saves, Shares) */}
              <div className="bg-slate-50/70 dark:bg-slate-800/20 p-3 rounded-xl border border-slate-100 dark:border-slate-800/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Metrik Interaksi Realtime</span>
                  <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-full border border-indigo-200/50 dark:border-indigo-800/40">
                    ✨ Kalkulasi Otomatis ER
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Likes</label>
                    <input
                      type="number"
                      placeholder="e.g., 25000"
                      value={newLikesReal}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewLikesReal(val);
                        autoRecalculateAddER(newViewsReal, val, newCommentsReal, newSavesReal, newSharesReal);
                      }}
                      className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Comments</label>
                    <input
                      type="number"
                      placeholder="e.g., 3200"
                      value={newCommentsReal}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewCommentsReal(val);
                        autoRecalculateAddER(newViewsReal, newLikesReal, val, newSavesReal, newSharesReal);
                      }}
                      className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Saves</label>
                    <input
                      type="number"
                      placeholder="e.g., 2100"
                      value={newSavesReal}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewSavesReal(val);
                        autoRecalculateAddER(newViewsReal, newLikesReal, newCommentsReal, val, newSharesReal);
                      }}
                      className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Shares</label>
                    <input
                      type="number"
                      placeholder="e.g., 950"
                      value={newSharesReal}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewSharesReal(val);
                        autoRecalculateAddER(newViewsReal, newLikesReal, newCommentsReal, newSavesReal, val);
                      }}
                      className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Engagement & Followers */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Engagement (1 Minggu) %</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g., 6.4"
                    value={newEng1Week}
                    onChange={(e) => setNewEng1Week(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase flex items-center justify-between">
                    <span>Engagement (Realtime) %</span>
                    <span className="text-[10px] text-indigo-500 font-normal">Auto-calculated</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g., 6.8"
                    value={newEngReal}
                    onChange={(e) => setNewEngReal(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/20 dark:bg-indigo-950/20 p-2.5 text-sm font-bold text-indigo-700 dark:text-indigo-300 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Follower Gain (1 Minggu)</label>
                  <input
                    type="number"
                    placeholder="e.g., 1200"
                    value={newFollowers1Week}
                    onChange={(e) => setNewFollowers1Week(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Follower Gain (Realtime)</label>
                  <input
                    type="number"
                    placeholder="e.g., 1500"
                    value={newFollowersReal}
                    onChange={(e) => setNewFollowersReal(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Religious momentum association */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase">Sangkutkan dengan Momentum Hari Besar Islam</label>
                <select
                  value={newIslamicEvent}
                  onChange={(e) => setNewIslamicEvent(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200"
                >
                  <option value="">Tidak Ada (Konten Umum)</option>
                  <option value="Isra Mi'raj 1447 H">Isra Mi'raj 1447 H</option>
                  <option value="Ramadan 1447 H">Ramadan 1447 H</option>
                  <option value="Nuzulul Qur'an 1447 H">Nuzulul Qur'an 1447 H</option>
                  <option value="Idul Fitri 1447 H">Idul Fitri 1447 H</option>
                  <option value="Idul Adha 1447 H">Idul Adha 1447 H</option>
                  <option value="Tahun Baru Islam 1448 H">Tahun Baru Islam 1448 H</option>
                  <option value="Maulid Nabi Muhammad SAW 1448 H">Maulid Nabi Muhammad SAW 1448 H</option>
                </select>
              </div>

              {/* Anomaly Trigger */}
              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800/60 pt-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Pemicu Anomali Statistik</label>
                  <select
                    value={newAnomaly}
                    onChange={(e) => setNewAnomaly(e.target.value as any)}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200"
                  >
                    <option value="none">Normal (Tidak Ada Anomali)</option>
                    <option value="drop">Views Drop Mendadak (Shadowban)</option>
                    <option value="mismatch">Views Tinggi tapi Followers Mandek</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Deskripsi Masalah Anomali</label>
                  <input
                    type="text"
                    placeholder="Wajib diisi jika memilih pemicu anomali"
                    disabled={newAnomaly === 'none'}
                    value={newAnomalyDesc}
                    onChange={(e) => setNewAnomalyDesc(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500 disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800/60 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-500 dark:text-slate-400"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 px-5 py-2 text-sm font-semibold text-white shadow-sm"
                >
                  Simpan Konten
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Edit Content Modal */}
      {editingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">Edit Detail Konten</h4>
            <p className="text-xs text-slate-400 mt-1">
              Sesuaikan detail performa konten Anda untuk memperbarui visualisasi tren, anomali, dan momentum hari besar secara realtime.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editingPost) {
                  onEditPost(editingPost);
                  setEditingPost(null);
                }
              }}
              className="mt-5 space-y-4"
            >
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase">Judul Konten</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Kumpulan Doa Mustajab di Hari Arafah"
                  value={editingPost.title}
                  onChange={(e) => setEditingPost(prev => prev ? { ...prev, title: e.target.value } : null)}
                  className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900"
                />
              </div>

              {/* Thumbnail Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Thumbnail / Gambar Sampul Konten
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                  {/* Live Preview */}
                  <div className="relative h-16 w-16 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center">
                    {editingPost.thumbnail ? (
                      <img
                        src={editingPost.thumbnail}
                        alt="Preview thumbnail"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-400 text-center">
                        <ImageIcon className="h-5 w-5 stroke-1" />
                        <span className="text-[8px] mt-0.5">Preset / URL</span>
                      </div>
                    )}
                  </div>

                  {/* Controls */}
                  <div className="flex-1 w-full space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        placeholder="Paste URL gambar (https://...)"
                        value={editingPost.thumbnail || ''}
                        onChange={(e) => setEditingPost(prev => prev ? { ...prev, thumbnail: e.target.value } : null)}
                        className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                      />
                      
                      {/* Upload File Button */}
                      <label className="shrink-0 flex items-center gap-1 cursor-pointer bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 font-bold px-3 py-1.5 rounded-lg border border-indigo-200/60 dark:border-indigo-800/40 text-xs transition-colors">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              handleFileUpload(e.target.files[0], (url) => {
                                setEditingPost(prev => prev ? { ...prev, thumbnail: url } : null);
                              });
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Preset Chips */}
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Atau Pilih Preset Gambar:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {PRESET_THUMBNAILS.map((preset, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setEditingPost(prev => prev ? { ...prev, thumbnail: preset.url } : null)}
                            className={`text-[10px] px-2 py-0.5 rounded-md font-medium border transition-colors ${
                              editingPost.thumbnail === preset.url
                                ? 'bg-indigo-600 text-white border-indigo-600 font-bold'
                                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Platform and Type */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Platform</label>
                  <select
                    value={editingPost.platform}
                    onChange={(e) => {
                      const plat = e.target.value as Platform;
                      setEditingPost(prev => prev ? {
                        ...prev,
                        platform: plat,
                        type: plat === 'tiktok' ? 'video' : 'reel'
                      } : null);
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200"
                  >
                    <option value="tiktok">TikTok</option>
                    <option value="instagram">Instagram</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Format Post</label>
                  <select
                    value={editingPost.type}
                    onChange={(e) => {
                      const type = e.target.value as any;
                      setEditingPost(prev => prev ? { ...prev, type } : null);
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200"
                  >
                    {editingPost.platform === 'tiktok' ? (
                      <option value="video">TikTok Video</option>
                    ) : (
                      <>
                        <option value="reel">Instagram Reel</option>
                        <option value="carousel">Carousel</option>
                        <option value="photo">Single Photo</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* Views */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Views (1 Minggu Pertama)</label>
                  <input
                    type="number"
                    placeholder="e.g., 500000"
                    value={editingPost.views1Week}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setEditingPost(prev => prev ? { ...prev, views1Week: val } : null);
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Views (Realtime Akumulatif)</label>
                  <input
                    type="number"
                    placeholder="e.g., 650000"
                    value={editingPost.viewsRealtime}
                    onChange={(e) => handleUpdateEditField('viewsRealtime', Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Rincian Metrik Interaksi (Likes, Comments, Saves, Shares) */}
              <div className="bg-slate-50/70 dark:bg-slate-800/20 p-3 rounded-xl border border-slate-100 dark:border-slate-800/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Metrik Interaksi Realtime</span>
                  <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-full border border-indigo-200/50 dark:border-indigo-800/40">
                    ✨ Auto-Hitung ER
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Likes</label>
                    <input
                      type="number"
                      placeholder="Likes"
                      value={editingPost.likesRealtime ?? ''}
                      onChange={(e) => handleUpdateEditField('likesRealtime', e.target.value === '' ? undefined : Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Comments</label>
                    <input
                      type="number"
                      placeholder="Comments"
                      value={editingPost.commentsRealtime ?? ''}
                      onChange={(e) => handleUpdateEditField('commentsRealtime', e.target.value === '' ? undefined : Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Saves</label>
                    <input
                      type="number"
                      placeholder="Saves"
                      value={editingPost.savesRealtime ?? ''}
                      onChange={(e) => handleUpdateEditField('savesRealtime', e.target.value === '' ? undefined : Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Shares</label>
                    <input
                      type="number"
                      placeholder="Shares"
                      value={editingPost.sharesRealtime ?? ''}
                      onChange={(e) => handleUpdateEditField('sharesRealtime', e.target.value === '' ? undefined : Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Engagement & Followers */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Engagement (1 Minggu) %</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g., 6.4"
                    value={editingPost.engagement1Week}
                    onChange={(e) => handleUpdateEditField('engagement1Week', Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase flex items-center justify-between">
                    <span>Engagement (Realtime) %</span>
                    <span className="text-[10px] text-indigo-500 font-semibold">Terkalkulasi Otomatis</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g., 6.8"
                    value={editingPost.engagementRealtime}
                    onChange={(e) => handleUpdateEditField('engagementRealtime', Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/20 dark:bg-indigo-950/20 p-2.5 text-sm font-bold text-indigo-700 dark:text-indigo-300 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Follower Gain (1 Minggu)</label>
                  <input
                    type="number"
                    placeholder="e.g., 1200"
                    value={editingPost.followers1Week}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setEditingPost(prev => prev ? { ...prev, followers1Week: val } : null);
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Follower Gain (Realtime)</label>
                  <input
                    type="number"
                    placeholder="e.g., 1500"
                    value={editingPost.followersRealtime}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setEditingPost(prev => prev ? { ...prev, followersRealtime: val } : null);
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Religious momentum association */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase">Sangkutkan dengan Momentum Hari Besar Islam</label>
                <select
                  value={editingPost.islamicEvent?.name || ''}
                  onChange={(e) => {
                    const name = e.target.value;
                    setEditingPost(prev => {
                      if (!prev) return null;
                      if (!name) {
                        const { islamicEvent, ...rest } = prev;
                        return rest;
                      }
                      return {
                        ...prev,
                        islamicEvent: {
                          name,
                          relevance: prev.islamicEvent?.relevance || 'Ditambahkan secara manual oleh pengguna sebagai momentum konten.'
                        }
                      };
                    });
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200"
                >
                  <option value="">Tidak Ada (Konten Umum)</option>
                  <option value="Isra Mi'raj 1447 H">Isra Mi'raj 1447 H</option>
                  <option value="Ramadan 1447 H">Ramadan 1447 H</option>
                  <option value="Nuzulul Qur'an 1447 H">Nuzulul Qur'an 1447 H</option>
                  <option value="Idul Fitri 1447 H">Idul Fitri 1447 H</option>
                  <option value="Idul Adha 1447 H">Idul Adha 1447 H</option>
                  <option value="Tahun Baru Islam 1448 H">Tahun Baru Islam 1448 H</option>
                  <option value="Maulid Nabi Muhammad SAW 1448 H">Maulid Nabi Muhammad SAW 1448 H</option>
                </select>
              </div>

              {/* Anomaly Trigger */}
              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800/60 pt-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Pemicu Anomali Statistik</label>
                  <select
                    value={editingPost.anomaly?.type || 'none'}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditingPost(prev => {
                        if (!prev) return null;
                        if (val === 'none') {
                          const { anomaly, ...rest } = prev;
                          return rest;
                        }
                        return {
                          ...prev,
                          anomaly: {
                            type: val as any,
                            severity: val === 'drop' ? 'critical' : 'warning',
                            description: prev.anomaly?.description || 'Anomali terdeteksi otomatis pada konten ini.'
                          }
                        };
                      });
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200"
                  >
                    <option value="none">Normal (Tidak Ada Anomali)</option>
                    <option value="drop">Views Drop Mendadak (Shadowban)</option>
                    <option value="mismatch">Views Tinggi tapi Followers Mandek</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Deskripsi Masalah Anomali</label>
                  <input
                    type="text"
                    placeholder="Wajib diisi jika memilih pemicu anomali"
                    disabled={!editingPost.anomaly}
                    value={editingPost.anomaly?.description || ''}
                    onChange={(e) => {
                      const desc = e.target.value;
                      setEditingPost(prev => {
                        if (!prev || !prev.anomaly) return prev;
                        return {
                          ...prev,
                          anomaly: {
                            ...prev.anomaly,
                            description: desc
                          }
                        };
                      });
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500 disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800/60 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-500 dark:text-slate-400"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 px-5 py-2 text-sm font-semibold text-white shadow-sm"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Add Content Modal */}
      {isBulkAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-5xl rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-4">
              <div>
                <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">Tambah Beberapa Konten Sekaligus (Bulk Add)</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Metode cepat menambahkan beberapa postingan media sosial. Simulasikan template data atau paste baris judul konten untuk diproses otomatis.
                </p>
              </div>
              <button 
                onClick={() => setIsBulkAddOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 bg-slate-50 dark:bg-slate-800 rounded-lg"
              >
                <Plus className="h-5 w-5 rotate-45" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left sidebar: paste lists */}
              <div className="lg:col-span-4 space-y-4">
                <div className="p-4 bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/40 rounded-xl">
                  <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300">Cara 1: Paste Judul Konten (Otomatis)</h5>
                  <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                    Tempel daftar judul konten Anda (satu judul per baris). Sistem akan memilah platform, format, dan metrik realistis secara otomatis.
                  </p>
                  <textarea
                    rows={6}
                    placeholder="Contoh:&#10;Kumpulan Doa Ramadan harian&#10;Inspirasi Baju Koko Anak Lebaran&#10;Tips Khatam Al-Qur'an 30 hari"
                    value={pastedText}
                    onChange={(e) => handlePastedTextChange(e.target.value)}
                    className="mt-3 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-xs outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200 font-mono"
                  />
                </div>

                <div className="p-4 bg-indigo-50/20 dark:bg-indigo-950/5 border border-indigo-100/50 dark:border-indigo-950/20 rounded-xl">
                  <h5 className="text-xs font-bold text-indigo-800 dark:text-indigo-400">Cara 2: Simulasikan Template Islami</h5>
                  <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                    Ingin testing cepat? Klik tombol di bawah untuk memuat 4 draf konten bertema Ramadan, Idul Fitri, & Idul Adha dengan performa tinggi.
                  </p>
                  <button
                    type="button"
                    onClick={handleSimulateBulk}
                    className="mt-3 w-full flex items-center justify-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-3 text-xs shadow-sm transition-all"
                  >
                    <Sparkles className="h-3.5 w-3.5 animate-pulse" /> Isi Otomatis 4 Template
                  </button>
                </div>
              </div>

              {/* Right panel: spreadsheet grid form */}
              <div className="lg:col-span-8 flex flex-col h-full min-h-[380px]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Review Data Grid ({bulkPosts.length} Konten)</span>
                  <button
                    type="button"
                    onClick={handleAddBulkRow}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 px-3 py-1.5 text-xs font-bold text-indigo-500"
                  >
                    <Plus className="h-3.5 w-3.5" /> Tambah Baris Baru
                  </button>
                </div>

                <div className="flex-1 overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-xl max-h-[320px]">
                  <table className="w-full text-left border-collapse min-w-[700px] text-xs">
                    <thead>
                      <tr className="bg-slate-50/50 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 font-bold border-b border-slate-100 dark:border-slate-800">
                        <th className="p-3">Judul Konten (Wajib)</th>
                        <th className="p-3 w-28">Platform</th>
                        <th className="p-3 w-24">Format</th>
                        <th className="p-3 w-24">Views 1-Wk</th>
                        <th className="p-3 w-20">Eng 1-Wk %</th>
                        <th className="p-3 w-24">Momentum Islami</th>
                        <th className="p-3 w-12 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 bg-white dark:bg-slate-900">
                      {bulkPosts.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                            Belum ada baris konten. Paste judul di kiri, gunakan simulasi, atau klik "Tambah Baris Baru".
                          </td>
                        </tr>
                      ) : (
                        bulkPosts.map((row, rIdx) => (
                          <tr key={row.tempId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                            {/* Title */}
                            <td className="p-2">
                              <input
                                type="text"
                                placeholder="Judul konten..."
                                value={row.title}
                                onChange={(e) => handleUpdateBulkRow(row.tempId, 'title', e.target.value)}
                                className="w-full rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 px-2.5 py-1.5 focus:border-indigo-500 text-slate-700 dark:text-slate-200 outline-none"
                                required
                              />
                            </td>
                            
                            {/* Platform */}
                            <td className="p-2">
                              <select
                                value={row.platform}
                                onChange={(e) => {
                                  const plat = e.target.value as Platform;
                                  handleUpdateBulkRow(row.tempId, 'platform', plat);
                                  handleUpdateBulkRow(row.tempId, 'type', plat === 'tiktok' ? 'video' : 'reel');
                                }}
                                className="w-full rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 px-1 py-1.5 text-slate-700 dark:text-slate-300"
                              >
                                <option value="tiktok">TikTok</option>
                                <option value="instagram">Instagram</option>
                              </select>
                            </td>

                            {/* Format Type */}
                            <td className="p-2">
                              <select
                                value={row.type}
                                onChange={(e) => handleUpdateBulkRow(row.tempId, 'type', e.target.value)}
                                className="w-full rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 px-1 py-1.5 text-slate-700 dark:text-slate-300"
                              >
                                {row.platform === 'tiktok' ? (
                                  <>
                                    <option value="video">TikTok Video</option>
                                    <option value="photo">TikTok Photo</option>
                                  </>
                                ) : (
                                  <>
                                    <option value="reel">Insta Reel</option>
                                    <option value="carousel">Carousel</option>
                                    <option value="photo">Single Photo</option>
                                  </>
                                )}
                              </select>
                            </td>

                            {/* Views 1-Week */}
                            <td className="p-2">
                              <input
                                type="number"
                                value={row.views1Week}
                                onChange={(e) => {
                                  const views1W = Number(e.target.value);
                                  handleUpdateBulkRow(row.tempId, 'views1Week', views1W);
                                  handleUpdateBulkRow(row.tempId, 'viewsRealtime', Math.floor(views1W * 1.2));
                                }}
                                className="w-full rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 px-2 py-1.5 text-slate-700 dark:text-slate-200 outline-none"
                              />
                            </td>

                            {/* Engagement 1-Week */}
                            <td className="p-2">
                              <input
                                type="number"
                                step="0.1"
                                value={row.engagement1Week}
                                onChange={(e) => {
                                  const eng1W = Number(e.target.value);
                                  handleUpdateBulkRow(row.tempId, 'engagement1Week', eng1W);
                                  handleUpdateBulkRow(row.tempId, 'engagementRealtime', Number((eng1W + 0.4).toFixed(1)));
                                }}
                                className="w-full rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 px-2 py-1.5 text-slate-700 dark:text-slate-200 outline-none"
                              />
                            </td>

                            {/* Islamic Event */}
                            <td className="p-2">
                              <select
                                value={row.islamicEvent}
                                onChange={(e) => handleUpdateBulkRow(row.tempId, 'islamicEvent', e.target.value)}
                                className="w-full rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 px-1 py-1.5 text-slate-700 dark:text-slate-300"
                              >
                                <option value="">Umum (Bukan Hari Raya)</option>
                                <option value="Isra Mi'raj 1447 H">Isra Mi'raj</option>
                                <option value="Ramadan 1447 H">Ramadan</option>
                                <option value="Nuzulul Qur'an 1447 H">Nuzulul Qur'an</option>
                                <option value="Idul Fitri 1447 H">Idul Fitri</option>
                                <option value="Idul Adha 1447 H">Idul Adha</option>
                                <option value="Tahun Baru Islam 1448 H">Tahun Baru Islam</option>
                              </select>
                            </td>

                            {/* Remove action */}
                            <td className="p-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveBulkRow(row.tempId)}
                                className="p-1 text-slate-400 hover:text-rose-500 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/20"
                                title="Hapus baris"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Submit Actions */}
                <div className="flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800/60 pt-4 mt-auto">
                  <span className="text-[11px] text-slate-400 mr-auto">
                    * Thumbnail & metrik realtime diatur otomatis menggunakan baseline cerdas.
                  </span>
                  
                  <button
                    type="button"
                    onClick={() => {
                      setIsBulkAddOpen(false);
                      setBulkPosts([]);
                      setPastedText('');
                    }}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-500"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkSubmit}
                    disabled={bulkPosts.length === 0}
                    className="rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <Check className="h-4 w-4" /> Publikasikan Semua ({bulkPosts.filter(p => p.title.trim().length > 0).length} Konten)
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
