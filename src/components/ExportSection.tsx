import { useState } from 'react';
import { ContentPost, PlatformDailyData } from '../types';
import { Download, FileText, CheckCircle, Loader2 } from 'lucide-react';
import { jsPDF } from 'jspdf';

interface ExportSectionProps {
  posts: ContentPost[];
  dailyData: PlatformDailyData[];
  dateRange: { start: string; end: string };
  selectedPlatform: 'all' | 'tiktok' | 'instagram';
}

export default function ExportSection({ posts, dailyData, dateRange, selectedPlatform }: ExportSectionProps) {
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isExportingCSV, setIsExportingCSV] = useState(false);
  const [showStatus, setShowStatus] = useState<string | null>(null);

  // Trigger Status Popup
  const triggerStatus = (msg: string) => {
    setShowStatus(msg);
    setTimeout(() => setShowStatus(null), 3000);
  };

  // Helper functions for interaction metric calculations
  function getLikes(post: ContentPost): number {
    if (post.likesRealtime !== undefined && post.likesRealtime <= post.viewsRealtime) {
      return post.likesRealtime;
    }
    return Math.floor(post.viewsRealtime * (post.engagementRealtime / 100) * 0.8);
  }

  function getComments(post: ContentPost): number {
    if (post.commentsRealtime !== undefined && post.commentsRealtime <= post.viewsRealtime) {
      return post.commentsRealtime;
    }
    return Math.floor(post.viewsRealtime * (post.engagementRealtime / 100) * 0.1);
  }

  function getSaves(post: ContentPost): number {
    if (post.savesRealtime !== undefined && post.savesRealtime <= post.viewsRealtime) {
      return post.savesRealtime;
    }
    return Math.floor(post.viewsRealtime * (post.engagementRealtime / 100) * 0.07);
  }

  function getShares(post: ContentPost): number {
    if (post.sharesRealtime !== undefined && post.sharesRealtime <= post.viewsRealtime) {
      return post.sharesRealtime;
    }
    return Math.floor(post.viewsRealtime * (post.engagementRealtime / 100) * 0.03);
  }

  function calculateER(post: ContentPost): number {
    if (!post || !post.viewsRealtime || post.viewsRealtime === 0) return 0;
    const likes = getLikes(post);
    const comments = getComments(post);
    const saves = getSaves(post);
    const shares = getShares(post);
    const totalInteractions = likes + comments + saves + shares;
    const er = (totalInteractions / post.viewsRealtime) * 100;
    return Number(er.toFixed(2));
  }

  // 1. Export content stats to CSV Format
  const handleExportCSV = () => {
    setIsExportingCSV(true);
    try {
      // Create CSV content headers with UTF-8 BOM
      let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
      csvContent += "ID,Judul Konten,Platform,Format,Tanggal Unggah,Views (1-Week),Views (Realtime),Likes,Comments,Shares,Saves,Engagement Rate ER (%),Follower Gain (1-Week),Follower Gain (Realtime),Momentum Islami,Status Anomali\n";

      // Filter posts based on active selections
      const filtered = posts.filter(post => selectedPlatform === 'all' || post.platform === selectedPlatform);

      filtered.forEach((post) => {
        const titleEscaped = post.title.replace(/"/g, '""');
        const islamicEvent = post.islamicEvent ? post.islamicEvent.name : "N/A";
        const anomaly = post.anomaly ? post.anomaly.description.replace(/"/g, '""') : "Normal";
        
        const likes = getLikes(post);
        const comments = getComments(post);
        const shares = getShares(post);
        const saves = getSaves(post);
        const er = calculateER(post);

        csvContent += `"${post.id}","${titleEscaped}","${post.platform}","${post.type}","${post.postedAt}",${post.views1Week},${post.viewsRealtime},${likes},${comments},${shares},${saves},${er},${post.followers1Week},${post.followersRealtime},"${islamicEvent}","${anomaly}"\n`;
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `RLGSTR_Laporan_Bulanan_${dateRange.start}_ke_${dateRange.end}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      triggerStatus("CSV Laporan berhasil diunduh dengan metrik interaksi lengkap!");
    } catch (err) {
      console.error(err);
    } finally {
      setIsExportingCSV(false);
    }
  };

  // 2. Export beautifully designed multi-page PDF utilizing native jsPDF drawing
  const handleExportPDF = () => {
    setIsExportingPDF(true);
    try {
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4'
      });

      const filtered = posts.filter(post => selectedPlatform === 'all' || post.platform === selectedPlatform);
      
      // Calculate total metrics
      const totalViews = filtered.reduce((sum, p) => sum + p.viewsRealtime, 0);
      const totalFollowers = filtered.reduce((sum, p) => sum + p.followersRealtime, 0);
      const avgEng = filtered.length > 0 ? parseFloat((filtered.reduce((sum, p) => sum + p.engagementRealtime, 0) / filtered.length).toFixed(2)) : 0;

      // Cover / Header
      doc.setFillColor(15, 23, 42); // slate 900
      doc.rect(0, 0, 210, 42, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text("SocioScope Analytics Report", 14, 18);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text("LAPORAN BULANAN STATISTIK & PERFORMA MEDIA SOSIAL", 14, 25);
      doc.text(`Periode Laporan: ${dateRange.start} s/d ${dateRange.end} | Platform: ${selectedPlatform.toUpperCase()}`, 14, 30);

      // Section 1: Ringkasan Metrik KPI
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text("1. Ringkasan Performa KPI Utama", 14, 55);

      doc.setDrawColor(226, 232, 240); // slate 200
      doc.setFillColor(248, 250, 252); // slate 50
      doc.roundedRect(14, 62, 55, 25, 3, 3, 'FD');
      doc.roundedRect(77, 62, 55, 25, 3, 3, 'FD');
      doc.roundedRect(141, 62, 55, 25, 3, 3, 'FD');

      // Card Views
      doc.setTextColor(100, 116, 139);
      doc.setFontSize(9);
      doc.text("TOTAL PENAYANGAN (VIEWS)", 18, 68);
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text(totalViews.toLocaleString('id-ID'), 18, 78);

      // Card Engagement
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text("RATA-RATA ENGAGEMENT", 81, 68);
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text(`${avgEng}%`, 81, 78);

      // Card Followers
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text("PENGIKUT BARU (FOLLOWERS)", 145, 68);
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text(`+${totalFollowers.toLocaleString('id-ID')}`, 145, 78);

      // Section 2: Daftar Postingan & Performa
      doc.setFontSize(14);
      doc.text("2. Detail Publikasi Konten & Momentum Islami", 14, 102);

      // Simple Post Table drawing
      doc.setFillColor(241, 245, 249); // slate 100
      doc.rect(14, 108, 182, 7, 'F');
      
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text("Judul Konten", 16, 113);
      doc.text("Plat.", 90, 113);
      doc.text("Format", 104, 113);
      doc.text("Views", 124, 113);
      doc.text("Eng. Rate", 152, 113);
      doc.text("Momentum Islami", 172, 113);

      let currentY = 120;
      doc.setFont('helvetica', 'normal');
      
      filtered.slice(0, 10).forEach((post) => {
        // Draw line divider
        doc.setDrawColor(241, 245, 249);
        doc.line(14, currentY + 1, 196, currentY + 1);

        doc.setTextColor(15, 23, 42);
        // Truncate title
        const shortTitle = post.title.length > 40 ? post.title.substring(0, 40) + '...' : post.title;
        doc.text(shortTitle, 16, currentY);
        doc.text(post.platform.toUpperCase(), 90, currentY);
        doc.text(post.type.toUpperCase(), 104, currentY);
        doc.text(post.viewsRealtime.toLocaleString('id-ID'), 124, currentY);
        doc.text(`${post.engagementRealtime}%`, 152, currentY);
        doc.text(post.islamicEvent ? post.islamicEvent.name : "-", 172, currentY);
        
        currentY += 8;
      });

      // Section 3: Ringkasan Analisis & Rekomendasi Taktis
      if (currentY > 190) {
        doc.addPage();
        currentY = 25;
      } else {
        currentY += 10;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text("3. Rekomendasi Taktis & Catatan Anomali", 14, currentY);
      
      currentY += 7;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      
      const anomalies = filtered.filter(p => !!p.anomaly);
      if (anomalies.length > 0) {
        doc.setFillColor(254, 243, 199); // amber 100
        doc.roundedRect(14, currentY, 182, 18, 2, 2, 'F');
        doc.setTextColor(120, 53, 4); // amber 900
        doc.setFont('helvetica', 'bold');
        doc.text("PERINGATAN ANOMALI STATISTIK:", 18, currentY + 6);
        doc.setFont('helvetica', 'normal');
        doc.text(`Ditemukan ${anomalies.length} anomali pada konten unggulan Anda. Mohon evaluasi keselarasan format dan ketiadaan CTA di penutup video.`, 18, currentY + 12);
        currentY += 25;
      } else {
        doc.setFillColor(220, 252, 231); // emerald 100
        doc.roundedRect(14, currentY, 182, 18, 2, 2, 'F');
        doc.setTextColor(21, 128, 61); // emerald 800
        doc.setFont('helvetica', 'bold');
        doc.text("STATUS AUDIT KONTEN:", 18, currentY + 6);
        doc.setFont('helvetica', 'normal');
        doc.text("Seluruh statistik konten beroperasi dalam tingkat benchmark normal. Tidak ditemukan penurunan engagement kritis.", 18, currentY + 12);
        currentY += 25;
      }

      // Footer disclaimer
      doc.setTextColor(148, 163, 184);
      doc.setFontSize(8);
      doc.text("Dokumen ini dihasilkan secara otomatis oleh SocioScope Dashboard Analytics. Rahasia dan Terbatas.", 14, 280);

      doc.save(`SocioScope_Laporan_KPI_${dateRange.start}_ke_${dateRange.end}.pdf`);
      triggerStatus("PDF Laporan berhasil diunduh!");
    } catch (err) {
      console.error(err);
    } finally {
      setIsExportingPDF(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-6 shadow-sm" id="export-section-card">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Ekspor Laporan Bulanan</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Dapatkan file cetak PDF atau data mentah CSV untuk dilampirkan dalam slide presentasi bulanan Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* CSV Export Button */}
          <button
            onClick={handleExportCSV}
            disabled={isExportingCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 shadow-sm transition-all disabled:opacity-50"
          >
            {isExportingCSV ? (
              <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Ekspor CSV
          </button>

          {/* PDF Export Button */}
          <button
            onClick={handleExportPDF}
            disabled={isExportingPDF}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all disabled:opacity-50"
          >
            {isExportingPDF ? (
              <Loader2 className="h-4 w-4 animate-spin text-white" />
            ) : (
              <FileText className="h-4 w-4" />
            )}
            Unduh Laporan PDF
          </button>
        </div>
      </div>

      {/* Export status notification toast */}
      {showStatus && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 px-4 py-3 text-sm font-semibold shadow-xl border border-slate-800 animate-slide-up">
          <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>{showStatus}</span>
        </div>
      )}
    </div>
  );
}
