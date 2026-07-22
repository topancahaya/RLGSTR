import { ContentPost, PlatformDailyData, IslamicEvent, AnomalyAlert } from '../types';

// Schedule of major Islamic Holidays/Events (approximate dates for 2025 - 2026)
export const ISLAMIC_EVENTS: IslamicEvent[] = [
  {
    id: 'isra-miraj-2026',
    name: 'Isra Mi\'raj 1447 H',
    hijriDate: '27 Rajab 1447 H',
    gregorianDate: '2026-02-14',
    description: 'Peringatan perjalanan spiritual malam hari Nabi Muhammad SAW dari Masjidil Haram ke Masjidil Aqsa lalu ke Sidratul Muntaha.',
    suggestedContentHook: 'Bagikan konten reflektif bertema mukjizat, pentingnya shalat 5 waktu, atau perjalanan spiritual dengan visual sinematik nan menenangkan.'
  },
  {
    id: 'ramadan-2026',
    name: 'Awal Ramadan 1447 H',
    hijriDate: '1 Ramadan 1447 H',
    gregorianDate: '2026-02-18', // Ramadan starts around late Feb / early March 2026
    description: 'Bulan suci penuh berkah di mana umat Islam diwajibkan berpuasa dari terbit fajar hingga terbenam matahari.',
    suggestedContentHook: 'Siapkan konten tips produktivitas saat puasa, resep sahur & berbuka praktis, serta quotes religi harian yang highly shareable.'
  },
  {
    id: 'nuzulul-quran-2026',
    name: 'Nuzulul Qur\'an 1447 H',
    hijriDate: '17 Ramadan 1447 H',
    gregorianDate: '2026-03-06',
    description: 'Peringatan turunnya ayat pertama Al-Qur\'an kepada Nabi Muhammad SAW di Gua Hira.',
    suggestedContentHook: 'Buat infografis keutamaan Al-Qur\'an, rekomendasi tadarus online, atau video edukasi sejarah Al-Qur\'an.'
  },
  {
    id: 'idul-fitri-2026',
    name: 'Hari Raya Idul Fitri 1447 H',
    hijriDate: '1 Syawal 1447 H',
    gregorianDate: '2026-03-20', // Approx March 20, 2026
    description: 'Hari kemenangan umat Islam setelah sebulan penuh berpuasa di bulan Ramadan.',
    suggestedContentHook: 'Sajikan konten ucapan selamat Idul Fitri interaktif, OOTD lebaran, tips silaturahmi, serta giveaway khusus edisi hari kemenangan.'
  },
  {
    id: 'idul-adha-2026',
    name: 'Hari Raya Idul Adha 1447 H',
    hijriDate: '10 Dzulhijjah 1447 H',
    gregorianDate: '2026-05-27', // Approx May 27, 2026
    description: 'Hari Raya Kurban untuk memperingati keikhlasan Nabi Ibrahim AS dan Nabi Ismail AS.',
    suggestedContentHook: 'Buat konten edukasi pembagian hewan kurban, resep olahan daging kambing/sapi, atau pesan moral tentang pengorbanan dan keikhlasan.'
  },
  {
    id: 'tahun-baru-islam-2026',
    name: 'Tahun Baru Islam 1448 H',
    hijriDate: '1 Muharram 1448 H',
    gregorianDate: '2026-06-16', // Approx June 16, 2026
    description: 'Awal tahun baru dalam kalender Hijriah, momentum tepat untuk hijrah menjadi lebih baik.',
    suggestedContentHook: 'Buat infografis resolusi spiritual baru, doa awal & akhir tahun, serta recap perjalanan spiritual setahun terakhir.'
  },
  {
    id: 'maulid-nabi-2026',
    name: 'Maulid Nabi Muhammad SAW 1448 H',
    hijriDate: '12 Rabiul Awal 1448 H',
    gregorianDate: '2026-09-24',
    description: 'Peringatan hari kelahiran Nabi Agung Muhammad SAW pembawa rahmat bagi semesta alam.',
    suggestedContentHook: 'Gunakan momentum ini untuk membagikan konten berisi sirah nabawiyah, akhlak mulia Rasulullah, dan kumpulan shalawat penyejuk hati.'
  }
];

// Helper to generate dynamic mock daily data for a 1-year timeline (from July 2025 to July 2026)
export function generateDailyData(): PlatformDailyData[] {
  const data: PlatformDailyData[] = [];
  const startDate = new Date('2025-07-20');
  const endDate = new Date('2026-07-20');
  
  let tempDate = new Date(startDate);
  
  // Starting values
  let tkViews = 150000;
  let igViews = 120000;
  let tkFollowers = 450000;
  let igFollowers = 380000;
  
  while (tempDate <= endDate) {
    const dateStr = tempDate.toISOString().split('T')[0];
    
    // Growth factors with some seasonal adjustments (e.g. higher views during Ramadan and Eid in Feb-March 2026)
    const month = tempDate.getMonth();
    const isHolidaySeason = month === 1 || month === 2 || month === 3; // Feb to April (Ramadan & Eid)
    const seasonality = isHolidaySeason ? 1.45 : 1.0;
    
    // Add random daily noise
    const tkNoise = (Math.random() - 0.45) * 12000;
    const igNoise = (Math.random() - 0.45) * 10000;
    
    const dailyTkViews = Math.max(20000, Math.floor((120000 + (tempDate.getDate() % 7) * 18000 + tkNoise) * seasonality));
    const dailyIgViews = Math.max(15000, Math.floor((100000 + (tempDate.getDate() % 5) * 15000 + igNoise) * seasonality));
    
    // Engagement rates typically fluctuate
    const dailyTkEng = parseFloat((4.5 + Math.sin(tempDate.getDate()) * 1.5 + (isHolidaySeason ? 1.8 : 0)).toFixed(2));
    const dailyIgEng = parseFloat((3.8 + Math.cos(tempDate.getDate()) * 1.2 + (isHolidaySeason ? 1.2 : 0)).toFixed(2));
    
    // Followers growth
    const tkFollowerGain = Math.floor((300 + Math.random() * 800) * (isHolidaySeason ? 1.8 : 1));
    const igFollowerGain = Math.floor((250 + Math.random() * 650) * (isHolidaySeason ? 1.5 : 1));
    
    tkFollowers += tkFollowerGain;
    igFollowers += igFollowerGain;
    
    data.push({
      date: dateStr,
      tiktokViews: dailyTkViews,
      tiktokEngagement: dailyTkEng,
      tiktokFollowers: tkFollowers,
      instagramViews: dailyIgViews,
      instagramEngagement: dailyIgEng,
      instagramFollowers: igFollowers
    });
    
    tempDate.setDate(tempDate.getDate() + 1);
  }
  
  return data;
}

export const DAILY_STATS_YEAR = generateDailyData();

// Mock data for individual content posts
export const CONTENT_POSTS: ContentPost[] = [
  {
    id: 'post-tk-1',
    title: '5 Tips Persiapan Sahur Anti Lemas ala Anak Kos',
    platform: 'tiktok',
    postedAt: '2026-02-19',
    thumbnail: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150',
    views1Week: 1250000,
    viewsRealtime: 1420000,
    engagement1Week: 8.4,
    engagementRealtime: 8.6,
    followers1Week: 3400,
    followersRealtime: 3900,
    likesRealtime: 110000,
    commentsRealtime: 8500,
    savesRealtime: 12000,
    sharesRealtime: 9800,
    likes1Week: 95000,
    comments1Week: 7200,
    saves1Week: 10500,
    shares1Week: 8200,
    isFeatured: true,
    type: 'video',
    islamicEvent: {
      name: 'Ramadan 1447 H',
      relevance: 'Sangat relevan dengan momentum awal Ramadan. Tren tontonan tinggi menjelang jam sahur (02:00 - 04:00 WIB).'
    }
  },
  {
    id: 'post-ig-1-twin',
    title: '5 Tips Persiapan Sahur Anti Lemas ala Anak Kos',
    platform: 'instagram',
    postedAt: '2026-02-19',
    thumbnail: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150',
    views1Week: 380000,
    viewsRealtime: 410000,
    engagement1Week: 6.2,
    engagementRealtime: 6.5,
    followers1Week: 980,
    followersRealtime: 1100,
    likesRealtime: 24000,
    commentsRealtime: 1200,
    savesRealtime: 3800,
    sharesRealtime: 1900,
    likes1Week: 21000,
    comments1Week: 1100,
    saves1Week: 3400,
    shares1Week: 1600,
    isFeatured: true,
    type: 'reel',
    islamicEvent: {
      name: 'Ramadan 1447 H',
      relevance: 'Diunggah bersamaan di Instagram Reels. Memperoleh keterikatan audiens yang solid khususnya melalui fitur Share.'
    }
  },
  {
    id: 'post-tk-2',
    title: 'OOTD Mudik Lebaran Nyaman tapi Tetap Kece ✨',
    platform: 'tiktok',
    postedAt: '2026-03-15',
    thumbnail: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=150',
    views1Week: 890000,
    viewsRealtime: 1650000,
    engagement1Week: 11.2,
    engagementRealtime: 12.1,
    followers1Week: 4800,
    followersRealtime: 9200,
    likesRealtime: 180000,
    commentsRealtime: 12000,
    savesRealtime: 15000,
    sharesRealtime: 13000,
    likes1Week: 96000,
    comments1Week: 6400,
    saves1Week: 8200,
    shares1Week: 6800,
    isFeatured: true,
    type: 'video',
    islamicEvent: {
      name: 'Idul Fitri 1447 H',
      relevance: 'Viral di fase puncak persiapan mudik lebaran. Konversi followers sangat tinggi karena relevansi visual.'
    }
  },
  {
    id: 'post-ig-2-twin',
    title: 'OOTD Mudik Lebaran Nyaman tapi Tetap Kece ✨',
    platform: 'instagram',
    postedAt: '2026-03-15',
    thumbnail: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=150',
    views1Week: 410000,
    viewsRealtime: 460000,
    engagement1Week: 8.1,
    engagementRealtime: 8.4,
    followers1Week: 1400,
    followersRealtime: 1750,
    likesRealtime: 32000,
    commentsRealtime: 1950,
    savesRealtime: 4800,
    sharesRealtime: 3100,
    likes1Week: 28000,
    comments1Week: 1700,
    saves1Week: 4100,
    shares1Week: 2600,
    isFeatured: true,
    type: 'reel',
    islamicEvent: {
      name: 'Idul Fitri 1447 H',
      relevance: 'Gaya busana syar\'i modern sangat digemari audiens Instagram menjelang lebaran.'
    }
  },
  {
    id: 'post-ig-1',
    title: 'Panduan Shalat Tarawih Sendiri di Rumah',
    platform: 'instagram',
    postedAt: '2026-02-21',
    thumbnail: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=150',
    views1Week: 420000,
    viewsRealtime: 435000,
    engagement1Week: 6.9,
    engagementRealtime: 7.0,
    followers1Week: 1800,
    followersRealtime: 1950,
    likesRealtime: 25000,
    commentsRealtime: 1800,
    savesRealtime: 3100,
    sharesRealtime: 2400,
    likes1Week: 24000,
    comments1Week: 1700,
    saves1Week: 2900,
    shares1Week: 2300,
    isFeatured: false,
    type: 'carousel',
    islamicEvent: {
      name: 'Ramadan 1447 H',
      relevance: 'Menyediakan nilai edukasi yang tinggi selama bulan suci. Banyak disimpan (saves) dan dibagikan (shares).'
    }
  },
  {
    id: 'post-tk-1-twin',
    title: 'Panduan Shalat Tarawih Sendiri di Rumah',
    platform: 'tiktok',
    postedAt: '2026-02-21',
    thumbnail: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=150',
    views1Week: 550000,
    viewsRealtime: 580000,
    engagement1Week: 7.2,
    engagementRealtime: 7.4,
    followers1Week: 2100,
    followersRealtime: 2300,
    likesRealtime: 38000,
    commentsRealtime: 2200,
    savesRealtime: 4500,
    sharesRealtime: 3400,
    likes1Week: 35000,
    comments1Week: 2000,
    saves1Week: 4100,
    shares1Week: 3100,
    isFeatured: false,
    type: 'photo',
    islamicEvent: {
      name: 'Ramadan 1447 H',
      relevance: 'Diunggah dalam bentuk TikTok Photo Slide. Menghasilkan retensi yang mengejutkan karena durasi membaca panduan.'
    }
  },
  {
    id: 'post-ig-2',
    title: 'Maaf Lahir Batin 🙏 Keluarga Besar SocioScope',
    platform: 'instagram',
    postedAt: '2026-03-20',
    thumbnail: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=150',
    views1Week: 310000,
    viewsRealtime: 320000,
    engagement1Week: 1.2, // ANOMALY! Very low engagement for high views on Eid Al-Fitr
    engagementRealtime: 1.3,
    followers1Week: -120, // Negative follower growth
    followersRealtime: -110,
    likesRealtime: 3500,
    commentsRealtime: 210,
    savesRealtime: 120,
    sharesRealtime: 80,
    likes1Week: 3400,
    comments1Week: 200,
    saves1Week: 110,
    shares1Week: 70,
    isFeatured: true,
    type: 'photo',
    islamicEvent: {
      name: 'Idul Fitri 1447 H',
      relevance: 'Ucapan lebaran standar. Kurang orisinalitas sehingga memicu penurunan engagement drastis.'
    },
    anomaly: {
      type: 'drop',
      severity: 'critical',
      description: 'Penurunan Engagement Rate ekstrim (hanya 1.2%) & penurunan Followers (-120) pasca publikasi. Desain terlalu template/generic.'
    }
  },
  {
    id: 'post-tk-3',
    title: 'Mukjizat Isra Mi\'raj & Pelajaran Shalat 5 Waktu',
    platform: 'tiktok',
    postedAt: '2026-02-13',
    thumbnail: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=150',
    views1Week: 450000,
    viewsRealtime: 510000,
    engagement1Week: 7.8,
    engagementRealtime: 8.1,
    followers1Week: 1200,
    followersRealtime: 1400,
    likesRealtime: 36000,
    commentsRealtime: 2100,
    savesRealtime: 4200,
    sharesRealtime: 1900,
    likes1Week: 31000,
    comments1Week: 1800,
    saves1Week: 3400,
    shares1Week: 1500,
    isFeatured: false,
    type: 'video',
    islamicEvent: {
      name: 'Isra Mi\'raj 1447 H',
      relevance: 'Momentum sehari sebelum Isra Mi\'raj. Engagement stabil dan mendatangkan audiens yang loyal.'
    }
  },
  {
    id: 'post-ig-3',
    title: 'Resep Rendang Daging Kurban Empuk Selembut Sutra',
    platform: 'instagram',
    postedAt: '2026-05-28',
    thumbnail: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=150',
    views1Week: 780000,
    viewsRealtime: 890000,
    engagement1Week: 14.5, // High engagement
    engagementRealtime: 15.2,
    followers1Week: 6400,
    followersRealtime: 7100,
    likesRealtime: 110000,
    commentsRealtime: 9800,
    savesRealtime: 22000,
    sharesRealtime: 14000,
    likes1Week: 95000,
    comments1Week: 8200,
    saves1Week: 18500,
    shares1Week: 12000,
    isFeatured: true,
    type: 'reel',
    islamicEvent: {
      name: 'Idul Adha 1447 H',
      relevance: 'Sangat dicari saat melimpahnya daging kurban. Memanfaatkan format Reel untuk memperlihatkan keempukan daging secara instan.'
    }
  },
  {
    id: 'post-tk-3-twin',
    title: 'Resep Rendang Daging Kurban Empuk Selembut Sutra',
    platform: 'tiktok',
    postedAt: '2026-05-28',
    thumbnail: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=150',
    views1Week: 1100000,
    viewsRealtime: 1250000,
    engagement1Week: 12.4,
    engagementRealtime: 12.8,
    followers1Week: 7500,
    followersRealtime: 8900,
    likesRealtime: 145000,
    commentsRealtime: 11000,
    savesRealtime: 24000,
    sharesRealtime: 18000,
    likes1Week: 120000,
    comments1Week: 9500,
    saves1Week: 21000,
    shares1Week: 15000,
    isFeatured: true,
    type: 'video',
    islamicEvent: {
      name: 'Idul Adha 1447 H',
      relevance: 'Video tutorial resep andalan sahur kurban dilaunching juga di TikTok, memperoleh jutaan views.'
    }
  },
  {
    id: 'post-tk-4',
    title: 'Review Jujur Kambing Kurban Jumbo di Depok',
    platform: 'tiktok',
    postedAt: '2026-05-25',
    thumbnail: 'https://images.unsplash.com/photo-1601370819801-1f1945634090?w=150',
    views1Week: 1400000, // ANOMALY! Huge views but zero followers
    viewsRealtime: 1850000,
    engagement1Week: 2.1,
    engagementRealtime: 2.2,
    followers1Week: 5, // Almost no follower conversion
    followersRealtime: 8,
    likesRealtime: 32000,
    commentsRealtime: 4200,
    savesRealtime: 1500,
    sharesRealtime: 1100,
    likes1Week: 24000,
    comments1Week: 3100,
    saves1Week: 1100,
    shares1Week: 800,
    isFeatured: true,
    type: 'video',
    islamicEvent: {
      name: 'Idul Adha 1447 H',
      relevance: 'Konten review komparatif harga hewan kurban.'
    },
    anomaly: {
      type: 'mismatch',
      severity: 'warning',
      description: 'Views meledak tinggi (1.8M+) namun konversi follower sangat minim (<10). Penonton mengabaikan profil pasca menonton.'
    }
  },
  {
    id: 'post-ig-4',
    title: 'Resolusi Hijrah Finansial Syariah di Tahun Baru Islam',
    platform: 'instagram',
    postedAt: '2026-06-16',
    thumbnail: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=150',
    views1Week: 220000,
    viewsRealtime: 240000,
    engagement1Week: 6.2,
    engagementRealtime: 6.4,
    followers1Week: 950,
    followersRealtime: 1050,
    likesRealtime: 13000,
    commentsRealtime: 950,
    savesRealtime: 1800,
    sharesRealtime: 750,
    likes1Week: 11500,
    comments1Week: 820,
    saves1Week: 1600,
    shares1Week: 680,
    isFeatured: false,
    type: 'carousel',
    islamicEvent: {
      name: 'Tahun Baru Islam 1448 H',
      relevance: 'Edukasi keuangan berbasis nilai Islam. Menarik segmen profesional muda muslim.'
    }
  },
  {
    id: 'post-tk-5',
    title: 'Aktivitas Harian Anti Lemas Saat Puasa!',
    platform: 'tiktok',
    postedAt: '2026-02-28',
    thumbnail: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=150',
    views1Week: 150000, // ANOMALY! Sudden massive drop in views
    viewsRealtime: 155000,
    engagement1Week: 8.9,
    engagementRealtime: 9.1,
    followers1Week: 1200,
    followersRealtime: 1250,
    likesRealtime: 12000,
    commentsRealtime: 920,
    savesRealtime: 1400,
    sharesRealtime: 1100,
    likes1Week: 11500,
    comments1Week: 890,
    saves1Week: 1350,
    shares1Week: 1050,
    isFeatured: true,
    type: 'video',
    islamicEvent: {
      name: 'Ramadan 1447 H',
      relevance: 'Tips kebugaran selama berpuasa.'
    },
    anomaly: {
      type: 'drop',
      severity: 'warning',
      description: 'Views drop mendadak dibanding rata-rata konten video TikTok biasanya (~800k). Kemungkinan terkena pembatasan algoritma shadowban.'
    }
  },
  {
    id: 'post-ig-5-twin',
    title: 'Aktivitas Harian Anti Lemas Saat Puasa!',
    platform: 'instagram',
    postedAt: '2026-02-28',
    thumbnail: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=150',
    views1Week: 95000,
    viewsRealtime: 110000,
    engagement1Week: 4.8,
    engagementRealtime: 5.2,
    followers1Week: 420,
    followersRealtime: 550,
    likesRealtime: 5200,
    commentsRealtime: 410,
    savesRealtime: 650,
    sharesRealtime: 320,
    likes1Week: 4500,
    comments1Week: 380,
    saves1Week: 580,
    shares1Week: 290,
    isFeatured: true,
    type: 'reel',
    islamicEvent: {
      name: 'Ramadan 1447 H',
      relevance: 'Diunggah bersamaan di Instagram Reels dengan format video pendek.'
    }
  },
  {
    id: 'post-ig-5',
    title: 'Lentera Hati: Hikmah Kelahiran Sang Pencerah 🌸',
    platform: 'instagram',
    postedAt: '2026-09-24',
    thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=150',
    views1Week: 180000,
    viewsRealtime: 190000,
    engagement1Week: 5.5,
    engagementRealtime: 5.7,
    followers1Week: 420,
    followersRealtime: 460,
    likesRealtime: 9200,
    commentsRealtime: 650,
    savesRealtime: 810,
    sharesRealtime: 410,
    likes1Week: 8600,
    comments1Week: 610,
    saves1Week: 750,
    shares1Week: 380,
    isFeatured: false,
    type: 'photo',
    islamicEvent: {
      name: 'Maulid Nabi Muhammad SAW 1448 H',
      relevance: 'Visual estetis ucapan Maulid dengan tipografi elegan.'
    }
  },
  {
    id: 'post-tk-5-twin',
    title: 'Lentera Hati: Hikmah Kelahiran Sang Pencerah 🌸',
    platform: 'tiktok',
    postedAt: '2026-09-24',
    thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=150',
    views1Week: 320000,
    viewsRealtime: 350000,
    engagement1Week: 6.2,
    engagementRealtime: 6.5,
    followers1Week: 820,
    followersRealtime: 960,
    likesRealtime: 18200,
    commentsRealtime: 1450,
    savesRealtime: 2100,
    sharesRealtime: 1210,
    likes1Week: 16800,
    comments1Week: 1300,
    saves1Week: 1900,
    shares1Week: 1050,
    isFeatured: false,
    type: 'video',
    islamicEvent: {
      name: 'Maulid Nabi Muhammad SAW 1448 H',
      relevance: 'Diunggah bersamaan di TikTok Video dengan format video pendek.'
    }
  }
];

// Active anomaly alerts generated from posts
export const ANOMALY_ALERTS: AnomalyAlert[] = [
  {
    id: 'alert-1',
    postId: 'post-ig-2',
    postTitle: 'Maaf Lahir Batin 🙏 Keluarga Besar SocioScope',
    platform: 'instagram',
    metric: 'engagement',
    type: 'drop',
    severity: 'critical',
    description: 'Postingan ucapan Idul Fitri mengalami anjloknya engagement rate (1.2% vs standar 5.5%). Respon audiens sangat pasif.',
    detectedAt: '2026-03-21T09:00:00Z',
    resolved: false
  },
  {
    id: 'alert-2',
    postId: 'post-tk-4',
    postTitle: 'Review Jujur Kambing Kurban Jumbo di Depok',
    platform: 'tiktok',
    metric: 'followers',
    type: 'mismatch',
    severity: 'warning',
    description: 'Views mencapai 1.8M+ tetapi konversi follower hanya bertambah 5-8 akun. Konten tidak memberikan alasan bagi pemirsa untuk mengikuti profil.',
    detectedAt: '2026-05-26T14:30:00Z',
    resolved: false
  },
  {
    id: 'alert-3',
    postId: 'post-tk-5',
    postTitle: 'Aktivitas Harian Anti Lemas Saat Puasa!',
    platform: 'tiktok',
    metric: 'views',
    type: 'drop',
    severity: 'warning',
    description: 'Views drop mendadak (150k vs benchmark 1.1M views). Ada potensi indikasi shadowban ringan atau optimasi kata kunci judul yang kurang tepat.',
    detectedAt: '2026-03-01T11:15:00Z',
    resolved: false
  }
];
