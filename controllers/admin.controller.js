const { ruangan: Ruangan, daftar_tamu: DaftarTamu, user: User } = require('../models');
const { Op, fn, col, literal } = require('sequelize');
const ExcelJS = require('exceljs');
const bcrypt = require('bcrypt');

function toTitleCase(str) {
    return str
        .toLowerCase()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

const adminController = {

    dashboard: async (req, res) => {
        const { start, end, room } = req.query;

        const whereDate = start && end ? {
            createdAt: {
                [Op.between]: [start + ' 00:00:00', end + ' 23:59:59']
            }
        } : {};

        const whereRoom = room && room !== 'all'
            ? { id_ruangan: room }
            : {};

        const total = await DaftarTamu.count({
            where: { ...whereDate, ...whereRoom }
        });

        const populerRaw = await DaftarTamu.findAll({
            attributes: [
                'id_ruangan',
                [fn('COUNT', col('id_ruangan')), 'total']
            ],
            group: ['id_ruangan'],
            order: [[literal('total'), 'DESC']],
            limit: 1,
            raw: true
        });

        let populer = null;
        if (populerRaw.length > 0) {
            populer = await Ruangan.findByPk(populerRaw[0].id_ruangan);
            populer.total = populerRaw[0].total;
        }

        const chart = await DaftarTamu.findAll({
            attributes: [
                [fn('DATE', col('createdAt')), 'day'],
                [fn('COUNT', col('id_daftar_tamu')), 'total']
            ],
            where: { ...whereDate, ...whereRoom },
            group: [fn('DATE', col('createdAt'))],
            order: [[fn('DATE', col('createdAt')), 'ASC']]
        });

        const ruangan = await Ruangan.findAll();

        const daysCount = chart.length;
        const rataRata = daysCount > 0 
            ? Math.round(total / daysCount) 
            : 0;

        const statRuangan = await DaftarTamu.findAll({
            attributes: [
                'id_ruangan',
                [fn('COUNT', col('daftar_tamu.id_ruangan')), 'total']
            ],
            include: [{
                model: Ruangan,
                attributes: ['nama_ruangan']
            }],
            group: ['daftar_tamu.id_ruangan', 'ruangan.id_ruangan'],
            order: [[literal('total'), 'DESC']],
            raw: false
        });

        // Statistik berdasarkan Status Pengunjung
        const statStatus = await DaftarTamu.findAll({
            attributes: [
                'status_pengunjung',
                [fn('COUNT', col('id_daftar_tamu')), 'total']
            ],
            where: { ...whereDate, ...whereRoom },
            group: ['status_pengunjung'],
            order: [[literal('total'), 'DESC']],
            raw: true
        });

        // Statistik berdasarkan Jenis Kelamin
        const statJenisKelamin = await DaftarTamu.findAll({
            attributes: [
                'jenis_kelamin',
                [fn('COUNT', col('id_daftar_tamu')), 'total']
            ],
            where: { ...whereDate, ...whereRoom },
            group: ['jenis_kelamin'],
            order: [[literal('total'), 'DESC']],
            raw: true
        });

        // Convert chart data untuk JSON serialization
        const chartData = chart.map(c => ({
            day: c.get ? c.get('day') : c.day,
            total: c.get ? c.get('total') : c.total
        }));

        res.render('admin/dashboard', {
            total,
            populer,
            chart: chartData,
            ruangan,
            rataRata,
            statRuangan,
            statStatus,
            statJenisKelamin,
            currentPage: 'dashboard'
        });
    },

    getAllRuangan: async (req, res) => {
        const ruangan = await Ruangan.findAll();
        res.render('admin/ruangan', { ruangan, currentPage: 'ruangan' });
    },

    viewTambah: (req, res) => {
        res.render('admin/tambah_ruangan', { currentPage: 'tambah' });
    },

    storeRuangan: async (req, res) => {
        const { nama_ruangan, password_ruangan } = req.body;

        await Ruangan.create({
            nama_ruangan: toTitleCase(
                nama_ruangan
                    .trim()
                    .replace(/\s+/g, ' ')
            ),
            password_ruangan
        });

        res.redirect('/admin/ruangan');
    },

    viewEdit: async (req, res) => {
        const ruangan = await Ruangan.findByPk(req.params.id);
        res.render('admin/edit_ruangan', { ruangan, currentPage: 'ruangan' });
    },

    updateRuangan: async (req, res) => {
        const { nama_ruangan, password_ruangan } = req.body;

        await Ruangan.update({
            nama_ruangan: toTitleCase(
                nama_ruangan
                    .trim()
                    .replace(/\s+/g, ' ')
            ),
            password_ruangan
        }, {
            where: { id_ruangan: req.params.id }
        });

        res.redirect('/admin/ruangan');
    },

    deleteRuangan: async (req, res) => {
        await Ruangan.destroy({
            where: { id_ruangan: req.params.id }
        });
        res.redirect('/admin/ruangan');
    },

    getVisitorsByRoom: async (req, res) => {
        const { id } = req.params;
        const { dateStart, dateEnd } = req.query;
        
        const ruangan = await Ruangan.findByPk(id);
        
        if (!ruangan) {
            return res.redirect('/admin/dashboard');
        }

        // Build where condition untuk filter tanggal
        const whereCondition = { id_ruangan: id };
        
        if (dateStart || dateEnd) {
            const dateFilter = {};
            
            if (dateStart) {
                // Mulai dari awal hari (00:00:00)
                const startDate = new Date(dateStart + 'T00:00:00');
                dateFilter[Op.gte] = startDate;
            }
            
            if (dateEnd) {
                // Sampai akhir hari (23:59:59)
                const endDate = new Date(dateEnd + 'T23:59:59');
                dateFilter[Op.lte] = endDate;
            }
            
            // Jika ada filter tanggal, tambahkan ke whereCondition
            if (Object.keys(dateFilter).length > 0) {
                whereCondition.createdAt = dateFilter;
            }
        }

        const visitors = await DaftarTamu.findAll({
            where: whereCondition,
            include: [{
                model: Ruangan,
                attributes: ['nama_ruangan']
            }],
            order: [['createdAt', 'DESC']]
        });

        // Statistik untuk grafik - Tren harian (dengan filter tanggal)
        const chartData = await DaftarTamu.findAll({
            attributes: [
                [fn('DATE', col('createdAt')), 'day'],
                [fn('COUNT', col('id_daftar_tamu')), 'total']
            ],
            where: whereCondition,
            group: [fn('DATE', col('createdAt'))],
            order: [[fn('DATE', col('createdAt')), 'ASC']]
        });

        // Statistik berdasarkan Status (dengan filter tanggal)
        const statStatus = await DaftarTamu.findAll({
            attributes: [
                'status_pengunjung',
                [fn('COUNT', col('id_daftar_tamu')), 'total']
            ],
            where: whereCondition,
            group: ['status_pengunjung'],
            order: [[literal('total'), 'DESC']],
            raw: true
        });

        // Statistik berdasarkan Jenis Kelamin (dengan filter tanggal)
        const statJenisKelamin = await DaftarTamu.findAll({
            attributes: [
                'jenis_kelamin',
                [fn('COUNT', col('id_daftar_tamu')), 'total']
            ],
            where: whereCondition,
            group: ['jenis_kelamin'],
            order: [[literal('total'), 'DESC']],
            raw: true
        });

        // Convert chart data untuk JSON serialization
        const chartDataFormatted = chartData.map(c => ({
            day: c.get ? c.get('day') : c.day,
            total: c.get ? c.get('total') : c.total
        }));

        res.render('admin/kunjungan_ruangan', {
            ruangan,
            visitors,
            chart: chartDataFormatted,
            statStatus,
            statJenisKelamin,
            dateStart: dateStart || '',
            dateEnd: dateEnd || '',
            currentPage: 'dashboard'
        });
    },

    exportRuanganToExcel: async (req, res) => {
        const { id } = req.params;
        
        const ruangan = await Ruangan.findByPk(id);
        
        if (!ruangan) {
            return res.redirect('/admin/dashboard');
        }

        const visitors = await DaftarTamu.findAll({
            where: { id_ruangan: id },
            include: [{
                model: Ruangan,
                attributes: ['nama_ruangan']
            }],
            order: [['createdAt', 'DESC']]
        });

        // Create workbook and worksheet
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Laporan Kunjungan');

        // Helper function untuk format tanggal
        const formatTanggal = (date) => {
            const d = new Date(date);
            const day = String(d.getDate()).padStart(2, '0');
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const year = d.getFullYear();
            return `${day}/${month}/${year}`;
        };

        // Helper function untuk format waktu
        const formatWaktu = (date) => {
            const d = new Date(date);
            const hours = String(d.getHours()).padStart(2, '0');
            const minutes = String(d.getMinutes()).padStart(2, '0');
            const seconds = String(d.getSeconds()).padStart(2, '0');
            return `${hours}:${minutes}:${seconds}`;
        };

        // Helper function untuk border
        const addBorder = (cell) => {
            cell.border = {
                top: { style: 'thin', color: { argb: 'FFCCCCCC' } },
                left: { style: 'thin', color: { argb: 'FFCCCCCC' } },
                bottom: { style: 'thin', color: { argb: 'FFCCCCCC' } },
                right: { style: 'thin', color: { argb: 'FFCCCCCC' } }
            };
        };

        // Header - Judul Laporan
        worksheet.addRow(['LAPORAN DATA KUNJUNGAN']);
        worksheet.mergeCells(1, 1, 1, 9);
        const titleRow = worksheet.getRow(1);
        titleRow.font = { bold: true, size: 16, color: { argb: 'FF1F2937' } };
        titleRow.alignment = { vertical: 'middle', horizontal: 'center' };
        titleRow.height = 30;
        titleRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE5E7EB' }
        };
        addBorder(titleRow.getCell(1));

        // Header - Nama Ruangan
        worksheet.addRow(['Ruangan: ' + ruangan.nama_ruangan]);
        worksheet.mergeCells(2, 1, 2, 9);
        const ruanganRow = worksheet.getRow(2);
        ruanganRow.font = { bold: true, size: 12, color: { argb: 'FF374151' } };
        ruanganRow.alignment = { vertical: 'middle', horizontal: 'left' };
        ruanganRow.height = 22;
        ruanganRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFF3F4F6' }
        };
        addBorder(ruanganRow.getCell(1));

        // Header - Informasi Laporan
        const now = new Date();
        const tanggalExport = formatTanggal(now) + ' ' + formatWaktu(now);
        worksheet.addRow(['Tanggal Export: ' + tanggalExport + ' | Total Data: ' + visitors.length + ' pengunjung']);
        worksheet.mergeCells(3, 1, 3, 9);
        const infoRow = worksheet.getRow(3);
        infoRow.font = { size: 10, color: { argb: 'FF6B7280' } };
        infoRow.alignment = { vertical: 'middle', horizontal: 'left' };
        infoRow.height = 20;
        addBorder(infoRow.getCell(1));

        // Empty row untuk spacing
        worksheet.addRow([]);
        worksheet.getRow(4).height = 5;

        // Column headers
        const headerRow = worksheet.addRow([
            'No',
            'Nama Pengunjung',
            'Jenis Kelamin',
            'Status',
            'Tujuan',
            'Lembaga/Instansi',
            'Alamat',
            'Tanggal Kunjungan',
            'Waktu Kunjungan'
        ]);

        // Style header row
        headerRow.font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } };
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF1E40AF' }
        };
        headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
        headerRow.height = 25;

        // Set column widths
        worksheet.getColumn(1).width = 6;   // No
        worksheet.getColumn(2).width = 28;  // Nama Pengunjung
        worksheet.getColumn(3).width = 14;  // Jenis Kelamin
        worksheet.getColumn(4).width = 16;  // Status
        worksheet.getColumn(5).width = 32;  // Tujuan
        worksheet.getColumn(6).width = 28;  // Lembaga
        worksheet.getColumn(7).width = 40;  // Alamat
        worksheet.getColumn(8).width = 18;  // Tanggal
        worksheet.getColumn(9).width = 14;  // Waktu

        // Add borders to header cells
        headerRow.eachCell((cell) => {
            addBorder(cell);
        });

        // Add data rows
        visitors.forEach((visitor, index) => {
            const tanggal = new Date(visitor.createdAt);
            const tanggalStr = formatTanggal(tanggal);
            const waktuStr = formatWaktu(tanggal);

            const dataRow = worksheet.addRow([
                index + 1,
                visitor.nama_pengunjung || '-',
                visitor.jenis_kelamin || '-',
                visitor.status_pengunjung || '-',
                visitor.tujuan || '-',
                visitor.lembaga || '-',
                visitor.alamat || '-',
                tanggalStr,
                waktuStr
            ]);

            // Style data rows
            dataRow.height = 20;
            dataRow.font = { size: 10, color: { argb: 'FF1F2937' } };
            dataRow.alignment = { vertical: 'middle' };
            dataRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' }; // No column centered
            dataRow.getCell(8).alignment = { vertical: 'middle', horizontal: 'center' }; // Tanggal centered
            dataRow.getCell(9).alignment = { vertical: 'middle', horizontal: 'center' }; // Waktu centered

            // Alternate row colors
            if (index % 2 === 0) {
                dataRow.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFFFFFFF' }
                };
            } else {
                dataRow.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFF9FAFB' }
                };
            }

            // Add borders to all cells
            dataRow.eachCell((cell) => {
                addBorder(cell);
            });
        });

        // Footer - Empty row
        worksheet.addRow([]);
        const footerRowNum = worksheet.rowCount + 1;

        // Footer - Catatan
        const catatanRow = worksheet.addRow(['Catatan: Laporan ini dihasilkan secara otomatis dari sistem Buku Tamu Perpustakaan']);
        worksheet.mergeCells(catatanRow.number, 1, catatanRow.number, 9);
        catatanRow.font = { size: 9, italic: true, color: { argb: 'FF9CA3AF' } };
        catatanRow.alignment = { vertical: 'middle', horizontal: 'left' };
        catatanRow.height = 18;

        // Set filename dengan format yang lebih formal
        const tanggalFile = formatTanggal(now).replace(/\//g, '-');
        const fileName = `Laporan_Kunjungan_${ruangan.nama_ruangan.replace(/\s+/g, '_')}_${tanggalFile}.xlsx`;

        // Set response headers
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileName)}"`);

        // Write to response
        await workbook.xlsx.write(res);
        res.end();
    },

    exportAllRuanganToExcel: async (req, res) => {
        // Get all visitors from all rooms
        const visitors = await DaftarTamu.findAll({
            include: [{
                model: Ruangan,
                attributes: ['nama_ruangan']
            }],
            order: [['createdAt', 'DESC']]
        });

        // Get all rooms for summary
        const allRuangan = await Ruangan.findAll();
        const totalVisitors = visitors.length;

        // Create workbook and worksheet
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Laporan Semua Ruangan');

        // Helper function untuk format tanggal
        const formatTanggal = (date) => {
            const d = new Date(date);
            const day = String(d.getDate()).padStart(2, '0');
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const year = d.getFullYear();
            return `${day}/${month}/${year}`;
        };

        // Helper function untuk format waktu
        const formatWaktu = (date) => {
            const d = new Date(date);
            const hours = String(d.getHours()).padStart(2, '0');
            const minutes = String(d.getMinutes()).padStart(2, '0');
            const seconds = String(d.getSeconds()).padStart(2, '0');
            return `${hours}:${minutes}:${seconds}`;
        };

        // Helper function untuk border
        const addBorder = (cell) => {
            cell.border = {
                top: { style: 'thin', color: { argb: 'FFCCCCCC' } },
                left: { style: 'thin', color: { argb: 'FFCCCCCC' } },
                bottom: { style: 'thin', color: { argb: 'FFCCCCCC' } },
                right: { style: 'thin', color: { argb: 'FFCCCCCC' } }
            };
        };

        // Header - Judul Laporan
        worksheet.addRow(['LAPORAN DATA KUNJUNGAN SEMUA RUANGAN']);
        worksheet.mergeCells(1, 1, 1, 10);
        const titleRow = worksheet.getRow(1);
        titleRow.font = { bold: true, size: 16, color: { argb: 'FF1F2937' } };
        titleRow.alignment = { vertical: 'middle', horizontal: 'center' };
        titleRow.height = 30;
        titleRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE5E7EB' }
        };
        addBorder(titleRow.getCell(1));

        // Header - Informasi Ruangan
        const ruanganList = allRuangan.map(r => r.nama_ruangan).join(', ');
        worksheet.addRow(['Ruangan: ' + (ruanganList || 'Semua Ruangan')]);
        worksheet.mergeCells(2, 1, 2, 10);
        const ruanganRow = worksheet.getRow(2);
        ruanganRow.font = { bold: true, size: 12, color: { argb: 'FF374151' } };
        ruanganRow.alignment = { vertical: 'middle', horizontal: 'left' };
        ruanganRow.height = 22;
        ruanganRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFF3F4F6' }
        };
        addBorder(ruanganRow.getCell(1));

        // Header - Informasi Laporan
        const now = new Date();
        const tanggalExport = formatTanggal(now) + ' ' + formatWaktu(now);
        worksheet.addRow(['Tanggal Export: ' + tanggalExport + ' | Total Ruangan: ' + allRuangan.length + ' | Total Data: ' + totalVisitors + ' pengunjung']);
        worksheet.mergeCells(3, 1, 3, 10);
        const infoRow = worksheet.getRow(3);
        infoRow.font = { size: 10, color: { argb: 'FF6B7280' } };
        infoRow.alignment = { vertical: 'middle', horizontal: 'left' };
        infoRow.height = 20;
        addBorder(infoRow.getCell(1));

        // Empty row untuk spacing
        worksheet.addRow([]);
        worksheet.getRow(4).height = 5;

        // Column headers (dengan kolom Ruangan tambahan)
        const headerRow = worksheet.addRow([
            'No',
            'Ruangan',
            'Nama Pengunjung',
            'Jenis Kelamin',
            'Status',
            'Tujuan',
            'Lembaga/Instansi',
            'Alamat',
            'Tanggal Kunjungan',
            'Waktu Kunjungan'
        ]);

        // Style header row
        headerRow.font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } };
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF1E40AF' }
        };
        headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
        headerRow.height = 25;

        // Set column widths
        worksheet.getColumn(1).width = 6;   // No
        worksheet.getColumn(2).width = 20;  // Ruangan
        worksheet.getColumn(3).width = 28;  // Nama Pengunjung
        worksheet.getColumn(4).width = 14;  // Jenis Kelamin
        worksheet.getColumn(5).width = 16;  // Status
        worksheet.getColumn(6).width = 32;  // Tujuan
        worksheet.getColumn(7).width = 28;  // Lembaga
        worksheet.getColumn(8).width = 40;  // Alamat
        worksheet.getColumn(9).width = 18;  // Tanggal
        worksheet.getColumn(10).width = 14;  // Waktu

        // Add borders to header cells
        headerRow.eachCell((cell) => {
            addBorder(cell);
        });

        // Add data rows
        visitors.forEach((visitor, index) => {
            const tanggal = new Date(visitor.createdAt);
            const tanggalStr = formatTanggal(tanggal);
            const waktuStr = formatWaktu(tanggal);

            const dataRow = worksheet.addRow([
                index + 1,
                visitor.ruangan ? visitor.ruangan.nama_ruangan : 'Ruangan Terhapus',
                visitor.nama_pengunjung || '-',
                visitor.jenis_kelamin || '-',
                visitor.status_pengunjung || '-',
                visitor.tujuan || '-',
                visitor.lembaga || '-',
                visitor.alamat || '-',
                tanggalStr,
                waktuStr
            ]);

            // Style data rows
            dataRow.height = 20;
            dataRow.font = { size: 10, color: { argb: 'FF1F2937' } };
            dataRow.alignment = { vertical: 'middle' };
            dataRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' }; // No column centered
            dataRow.getCell(2).alignment = { vertical: 'middle', horizontal: 'center' }; // Ruangan centered
            dataRow.getCell(9).alignment = { vertical: 'middle', horizontal: 'center' }; // Tanggal centered
            dataRow.getCell(10).alignment = { vertical: 'middle', horizontal: 'center' }; // Waktu centered

            // Alternate row colors
            if (index % 2 === 0) {
                dataRow.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFFFFFFF' }
                };
            } else {
                dataRow.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFF9FAFB' }
                };
            }

            // Add borders to all cells
            dataRow.eachCell((cell) => {
                addBorder(cell);
            });
        });

        // Footer - Empty row
        worksheet.addRow([]);
        const footerRowNum = worksheet.rowCount + 1;

        // Footer - Catatan
        const catatanRow = worksheet.addRow(['Catatan: Laporan ini dihasilkan secara otomatis dari sistem Buku Tamu Perpustakaan']);
        worksheet.mergeCells(catatanRow.number, 1, catatanRow.number, 10);
        catatanRow.font = { size: 9, italic: true, color: { argb: 'FF9CA3AF' } };
        catatanRow.alignment = { vertical: 'middle', horizontal: 'left' };
        catatanRow.height = 18;

        // Set filename dengan format yang lebih formal
        const tanggalFile = formatTanggal(now).replace(/\//g, '-');
        const fileName = `Laporan_Kunjungan_Semua_Ruangan_${tanggalFile}.xlsx`;

        // Set response headers
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileName)}"`);

        // Write to response
        await workbook.xlsx.write(res);
        res.end();
    },

    // Login Admin
    login: async (req, res) => {
        const { username, password } = req.body;

        try {
            const user = await User.findOne({
                where: { username: username }
            });

            if (!user) {
                return res.send("<script>alert('Username atau Password Salah!'); window.location='/admin/login';</script>");
            }

            // Compare password dengan bcrypt
            const isValidPassword = await bcrypt.compare(password, user.password);

            if (!isValidPassword) {
                return res.send("<script>alert('Username atau Password Salah!'); window.location='/admin/login';</script>");
            }

            // Set session admin
            req.session.isLoggedIn = true;
            req.session.user = {
                id: user.user_id,
                username: user.username
            };
            
            // Simpan session sebelum redirect
            req.session.save((err) => {
                if (err) {
                    console.error('Session save error:', err);
                    return res.send("<script>alert('Terjadi kesalahan saat login!'); window.location='/admin/login';</script>");
                }
                console.log('[Login] Admin session saved:', req.session.user);
                res.redirect('/admin/dashboard');
            });
        } catch (error) {
            console.error('Login error:', error);
            res.send("<script>alert('Terjadi kesalahan saat login!'); window.location='/admin/login';</script>");
        }
    },

    // Logout Admin
    logout: (req, res) => {
        req.session.destroy((err) => {
            if (err) {
                console.error('Logout error:', err);
            }
            res.redirect('/admin/login');
        });
    }
};

module.exports = adminController; // INI WAJIB