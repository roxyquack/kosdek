import { PrismaClient } from '@prisma/client';
import { campusDefaults } from '../lib/campus.mjs';
import { hashPassword } from '../lib/password.mjs';

const prisma = new PrismaClient();
const demoEnabled = process.env.DEMO_MODE !== 'false';

const listings = [
  ['pondok-seraya', 'Pondok Seraya', 'Jl. Seraya Atas, Lubuk Baja', 350, 850000, 'CAMPUR', 3, 3, [0, 1, 2, 3, 5, 7], [0, 2, 3], 'Kamar terang dengan meja belajar, lemari pakaian, dan jendela besar. Dekat warung makan dan minimarket yang bisa dijangkau dengan berjalan kaki.'],
  ['kos-taman-pelita', 'Kos Taman Pelita', 'Komplek Taman Pelita, Lubuk Baja', 480, 950000, 'PUTRI', 2, 6, [0, 1, 2, 3, 6], [2, 3], 'Kos putri di lingkungan perumahan yang tenang. Setiap kamar memiliki meja belajar dan kamar mandi pribadi.'],
  ['rumah-kos-nagoya', 'Rumah Kos Nagoya', 'Jl. Bunga Raya, Nagoya', 650, 1100000, 'PUTRA', 4, 19, [0, 1, 2, 4, 5, 7], [0, 1], 'Kamar berperabot lengkap di area Nagoya dengan pilihan tempat makan dan akses angkutan umum. Tersedia dapur bersama.'],
  ['graha-kos-baloi', 'Graha Kos Baloi', 'Jl. Baloi Garden, Lubuk Baja', 870, 750000, 'CAMPUR', 1, 42, [0, 3, 5, 7], [0, 2], 'Pilihan hemat dengan area duduk dan dapur bersama. Kamar dilengkapi kasur, lemari, dan meja kecil.'],
  ['kos-cempaka', 'Kos Cempaka', 'Jl. Cempaka, Batu Ampar', 1080, 1250000, 'PUTRI', 2, 5, [0, 1, 2, 3, 5, 6], [2, 3], 'Kamar nyaman untuk kuliah dan belajar, dengan kamar mandi dalam dan akses dapur bersama.'],
  ['puri-kos-kampung-pelita', 'Puri Kos Kampung Pelita', 'Jl. Kampung Pelita, Lubuk Baja', 1440, 700000, 'PUTRA', 0, 38, [0, 3, 5, 7], [0, 1], 'Kos sederhana dekat kedai makan lokal dan laundry. Hubungi pemilik untuk masuk daftar tunggu.'],
  ['kos-anggrek', 'Kos Anggrek', 'Jl. Anggrek Sari, Batam Kota', 1880, 1025000, 'CAMPUR', 3, 11, [0, 1, 2, 3, 4, 7], [1, 3], 'Kamar dengan ventilasi baik dan parkir motor. Lokasi mudah dijangkau dari jalan utama.'],
  ['teras-kos-sukajadi', 'Teras Kos Sukajadi', 'Jl. Sukajadi, Batam Kota', 2450, 1400000, 'CAMPUR', 0, 16, [0, 1, 2, 4, 5, 6], [1, 2, 3], 'Kamar dengan furnitur sederhana, akses dapur, dan teras bersama. Dekat halte serta pusat kebutuhan sehari-hari.'],
];

const reviews = [
  ['Nadia R.', 'Informatics ’24', '8 months', 5, 'Jalan kaki ke kampus gampang, lumayan hemat ongkos. Wi-Fi juga stabil buat kelas online.'],
  ['Ayu P.', 'Management ’23', '1 year', 5, 'Lingkungannya tenang. Pemiliknya responsif waktu AC perlu dibersihkan.'],
  ['Reza A.', 'Information Systems ’24', '6 months', 4, 'Tempat makan dekat dan dapurnya membantu banget. Kalau malam jalan depannya kadang ramai.'],
  ['Fikri M.', 'Accounting ’25', '4 months', 4, 'Harga pas buat mahasiswa. Dapurnya cukup untuk masak sederhana.'],
  ['Sinta L.', 'English Education ’23', '10 months', 5, 'Kamarnya nyaman dan cukup terang buat belajar siang hari.'],
  ['Rian D.', 'Management ’24', '7 months', 4, 'Parkir motor gampang. Ibu kos biasanya cepat balas kalau ada pertanyaan.'],
  ['Vina T.', 'Informatics ’25', '5 months', 4, 'Kamar dan kamar mandinya bersih. Enak kalau sering naik motor ke kampus.'],
  ['Daniel H.', 'Engineering ’23', '1 year', 5, 'Terasnya nyaman buat istirahat sore setelah kuliah.'],
];

try {
  await prisma.systemSettings.upsert({ where: { id: 1 }, create: campusDefaults, update: {} });

  if (demoEnabled && !(await prisma.seedState.findUnique({ where: { id: 1 } }))) {
    await prisma.$transaction(async (tx) => {
      await tx.seedState.create({ data: { id: 1 } });
      const accounts = [
        ['student-demo', 'Alya Pratama', 'student@kosdek.demo', 'STUDENT'],
        ['admin-demo', 'Dimas Santoso', 'admin@kosdek.demo', 'ADMIN'],
        ['system-demo', 'Nadia Wijaya', 'system@kosdek.demo', 'SYSTEM_TEAM'],
      ];
      for (const [id, name, email, role] of accounts) {
        await tx.user.create({ data: { id, name, email, role, passwordHash: hashPassword('KosdekDemo2026!') } });
      }

      const angles = [0.35, 1.6, 2.5, 4.3, 5.5, 3.1, 1.9, 4.9];
      for (const [index, row] of listings.entries()) {
        const [id, name, address, distanceMeters, priceMonthly, genderType, availableRooms, days, utilities, rules, description] = row;
        const [residentName, major, duration, rating, comment] = reviews[index];
        const photos = ['/images/room-' + index + '.webp'];
        if (utilities.includes(2)) photos.push('/images/bathroom.webp');
        if (utilities.includes(5)) photos.push('/images/kitchen.webp');
        await tx.kosListing.create({
          data: {
            id, name, address, distanceMeters, priceMonthly, priceYearly: priceMonthly * 11,
            genderType, availableRooms, description, ownerWhatsapp: '62800000000' + (index + 1),
            latitude: campusDefaults.campusLat + Math.cos(angles[index]) * distanceMeters / 111195,
            longitude: campusDefaults.campusLng + Math.sin(angles[index]) * distanceMeters / 111169,
            utilities: utilities.map((tag) => campusDefaults.utilityTags[tag]),
            rules: rules.map((tag) => campusDefaults.ruleTags[tag]),
            images: photos, createdByAdminId: 'admin-demo',
            lastVerifiedAt: new Date(Date.now() - days * 86400000),
            reviews: { create: { residentName, residentInfo: major + ' • ' + duration, rating, comment, addedByAdminId: 'admin-demo' } },
          },
        });
      }
      await tx.kosReview.create({ data: { kosId: 'pondok-seraya', residentName: 'Farhan A.', residentInfo: 'Management ’25 • 5 months', rating: 5, comment: 'Gang masuknya tenang dan tetap dekat dari kampus.', addedByAdminId: 'admin-demo' } });
      await tx.listingFeedback.createMany({ data: [
        { kosId: 'pondok-seraya', type: 'CONFIRM_ACCURATE', submittedByUserId: 'student-demo' },
        { kosId: 'graha-kos-baloi', type: 'REPORT_OUTDATED', reason: 'Rooms are full' },
      ] });
      await tx.siteFeedback.createMany({ data: [
        { wasHelpful: true, comment: 'The walking distances made it easy to narrow down my options.', visitNumber: 2 },
        { wasHelpful: true, comment: 'Filter untuk kamar mandi dalam sangat membantu.', visitNumber: 3 },
        { wasHelpful: false, comment: 'More listings around Batu Ampar, please.', visitNumber: 2 },
        { wasHelpful: true, visitNumber: 3 },
        { wasHelpful: true, comment: 'I found a room before orientation!', visitNumber: 2 },
      ] });
      await tx.auditLog.create({ data: { actorId: 'admin-demo', action: 'Seeded demo listings', targetEntity: 'Kos listings', details: { listings: listings.length } } });
    }, { timeout: 15000 });
  }
  const email = process.env.SYSTEM_TEAM_EMAIL?.trim().toLowerCase();
  const password = process.env.SYSTEM_TEAM_PASSWORD;
  if (email && password) {
    if (password.length < 12) throw new Error('SYSTEM_TEAM_PASSWORD must have at least 12 characters.');
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.role !== 'SYSTEM_TEAM') throw new Error('SYSTEM_TEAM_EMAIL belongs to a different role.');
    if (!existing) await prisma.user.create({ data: { email, name: process.env.SYSTEM_TEAM_NAME || 'System Team', passwordHash: hashPassword(password), role: 'SYSTEM_TEAM' } });
  }
} finally {
  await prisma.$disconnect();
}
