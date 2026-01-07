import { Router } from "express";
import multer from "multer";
import { supabaseAdmin } from "../supabaseClient";
import { authMiddleware } from "../middleware/auth";

const router = Router();

// Konfigurasi Multer untuk menyimpan file sementara di memori
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        // Allow only images for patient photos
        if (file.fieldname === 'patientImage') {
            if (file.mimetype.startsWith('image/')) {
                cb(null, true);
            } else {
                cb(new Error('Only image files are allowed for patient photos'));
            }
        } else {
            cb(null, true);
        }
    }
});

// Helper function to generate lab test ID
async function generateLabTestId(): Promise<string> {
    try {
        const { data, error } = await supabaseAdmin
            .from('lab_tests')
            .select('id')
            .order('created_at', { ascending: false })
            .limit(1);

        if (error && error.code !== 'PGRST116') throw error;

        let nextNumber = 1;
        if (data && data.length > 0) {
            const lastId = data[0].id;
            const lastNumber = parseInt(lastId.replace('LAB', ''));
            nextNumber = lastNumber + 1;
        }

        return `LAB${nextNumber.toString().padStart(3, '0')}`;
    } catch (error) {
        console.error('Error generating lab test ID:', error);
        return `LAB${Date.now().toString().slice(-3)}`;
    }
}

// =================================================================
// --- API untuk Patients (CRUD Lengkap & Dilindungi) ---
// =================================================================

// CREATE: Menambahkan pasien baru
router.post("/patients", authMiddleware, upload.single('patientImage'), async (req, res) => {
    try {
        const { name, age, gender, phone, address, examination, clinic, review, doctor_id, status } = req.body;

        // Validation
        if (!name || !age || !gender) {
            return res.status(400).json({ error: "Nama, usia, dan jenis kelamin wajib diisi" });
        }

        let photo_url = null;

        if (req.file) {
            const file = req.file;
            const fileName = `patient_photos/${Date.now()}_${file.originalname}`;

            const { error: uploadError } = await supabaseAdmin.storage
                .from('patient-photos')
                .upload(fileName, file.buffer, {
                    contentType: file.mimetype,
                    upsert: false
                });

            if (uploadError) {
                console.error('Storage upload error:', uploadError);
                throw new Error('Gagal mengupload foto pasien');
            }

            const { data: urlData } = supabaseAdmin.storage
                .from('patient-photos')
                .getPublicUrl(fileName);

            photo_url = urlData.publicUrl;
        }

        const { data, error: insertError } = await supabaseAdmin
            .from('patients')
            .insert([{
                name: name.trim(),
                age: parseInt(age),
                gender,
                phone: phone?.trim() || null,
                address: address?.trim() || null,
                photo_url,
                status: status || "Aktif",
                examination: examination?.trim() || null,
                clinic: clinic?.trim() || null,
                review: review?.trim() || null,
                doctor_id: doctor_id ? parseInt(doctor_id) : null
            }])
            .select('*, doctors(name)')
            .single();

        if (insertError) {
            console.error('Database insert error:', insertError);
            throw new Error('Gagal menyimpan data pasien');
        }

        res.status(201).json({
            message: "Pasien berhasil ditambahkan",
            data
        });

    } catch (error) {
        console.error('Patient creation error:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : "Terjadi kesalahan server"
        });
    }
});

// READ: Mengambil semua data pasien
router.get("/patients", authMiddleware, async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('patients')
            .select('*, doctors(name)')
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data || []);
    } catch (error) {
        console.error('Fetch patients error:', error);
        res.status(500).json({
            error: "Gagal mengambil data pasien"
        });
    }
});

// READ: Mengambil satu data pasien berdasarkan ID
router.get("/patients/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({ error: "ID pasien tidak valid" });
        }

        const { data, error } = await supabaseAdmin
            .from('patients')
            .select('*, doctors(name)')
            .eq('id', id)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: "Pasien tidak ditemukan" });
            }
            throw error;
        }

        res.json(data);
    } catch (error) {
        console.error('Fetch patient error:', error);
        res.status(500).json({
            error: "Gagal mengambil data pasien"
        });
    }
});

// UPDATE: Memperbarui data pasien berdasarkan ID
router.put("/patients/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, age, gender, phone, address, status, examination, clinic, review, doctor_id } = req.body;

        console.log('Update patient request:', { id, body: req.body }); // Add this line

        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({ error: "ID pasien tidak valid" });
        }

        if (!name || !age || !gender) {
            return res.status(400).json({ error: "Nama, usia, dan jenis kelamin wajib diisi" });
        }

        const updateData = {
            name: name.trim(),
            age: parseInt(age),
            gender,
            phone: phone?.trim() || null,
            address: address?.trim() || null,
            status: status || "Aktif",
            examination: examination?.trim() || null,
            clinic: clinic?.trim() || null,
            review: review?.trim() || null,
            doctor_id: doctor_id ? parseInt(doctor_id) : null,
            updated_at: new Date().toISOString()
        };

        console.log('Data to update:', updateData); // Add this line

        const { data, error } = await supabaseAdmin
            .from('patients')
            .update(updateData)
            .eq('id', id)
            .select('*, doctors(name)')
            .single();

        if (error) {
            console.error('Supabase update error:', error); // Add this line
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: "Pasien tidak ditemukan" });
            }
            throw error;
        }

        res.json({
            message: `Pasien dengan ID ${id} berhasil diupdate`,
            data
        });
    } catch (error) {
        console.error('Update patient error details:', error); // Enhance this line
        
        res.status(500).json({
            error: "Gagal mengupdate data pasien"
        });
    }
});

// DELETE: Menghapus data pasien berdasarkan ID
router.delete("/patients/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({ error: "ID pasien tidak valid" });
        }

        // Get patient data first to delete photo
        const { data: patientData, error: fetchError } = await supabaseAdmin
            .from('patients')
            .select('photo_url')
            .eq('id', id)
            .single();

        // Delete photo if exists
        if (patientData?.photo_url) {
            try {
                const fileName = patientData.photo_url.split('/').pop();
                if (fileName) {
                    await supabaseAdmin.storage
                        .from('patient-photos')
                        .remove([`patient_photos/${fileName}`]);
                }
            } catch (storageError) {
                console.error("Warning: Failed to delete photo from storage:", storageError);
            }
        }

        const { error } = await supabaseAdmin
            .from('patients')
            .delete()
            .eq('id', id);

        if (error) throw error;

        res.json({
            message: `Pasien dengan ID ${id} berhasil dihapus`
        });
    } catch (error) {
        console.error('Delete patient error:', error);
        res.status(500).json({
            error: "Gagal menghapus data pasien"
        });
    }
});

// =================================================================
// --- API untuk Doctors (CRUD Lengkap & Dilindungi) ---
// =================================================================

// CREATE: Menambahkan dokter baru
router.post("/doctors", authMiddleware, async (req, res) => {
    try {
        const { name, specialization, license_number, phone, email, status, experience } = req.body;

        if (!name || !specialization || !license_number) {
            return res.status(400).json({ error: "Nama, spesialisasi, dan nomor lisensi wajib diisi" });
        }

        const { data, error } = await supabaseAdmin
            .from('doctors')
            .insert([{
                name: name.trim(),
                specialization: specialization.trim(),
                license_number: license_number.trim(),
                phone: phone?.trim() || null,
                email: email?.trim() || null,
                status: status || "Aktif",
                experience: parseInt(experience) || 0
            }])
            .select()
            .single();

        if (error) {
            if (error.code === '23505') { // Unique constraint violation
                return res.status(400).json({ error: "Nomor lisensi atau email sudah terdaftar" });
            }
            throw error;
        }

        res.status(201).json({
            message: "Dokter berhasil ditambahkan",
            data
        });
    } catch (error) {
        console.error('Doctor creation error:', error);
        res.status(500).json({
            error: "Gagal menyimpan data dokter"
        });
    }
});

// READ: Mengambil semua data dokter
router.get("/doctors", authMiddleware, async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('doctors')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data || []);
    } catch (error) {
        console.error('Fetch doctors error:', error);
        res.status(500).json({
            error: "Gagal mengambil data dokter"
        });
    }
});

// READ: Mengambil satu data dokter berdasarkan ID
router.get("/doctors/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({ error: "ID dokter tidak valid" });
        }

        const { data, error } = await supabaseAdmin
            .from('doctors')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: "Dokter tidak ditemukan" });
            }
            throw error;
        }

        res.json(data);
    } catch (error) {
        console.error('Fetch doctor error:', error);
        res.status(500).json({
            error: "Gagal mengambil data dokter"
        });
    }
});

// UPDATE: Memperbarui data dokter berdasarkan ID
router.put("/doctors/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, specialization, license_number, phone, email, status, experience } = req.body;

        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({ error: "ID dokter tidak valid" });
        }

        if (!name || !specialization || !license_number) {
            return res.status(400).json({ error: "Nama, spesialisasi, dan nomor lisensi wajib diisi" });
        }

        const { data, error } = await supabaseAdmin
            .from('doctors')
            .update({
                name: name.trim(),
                specialization: specialization.trim(),
                license_number: license_number.trim(),
                phone: phone?.trim() || null,
                email: email?.trim() || null,
                status: status || "Aktif",
                experience: parseInt(experience) || 0,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: "Dokter tidak ditemukan" });
            }
            if (error.code === '23505') {
                return res.status(400).json({ error: "Nomor lisensi atau email sudah terdaftar" });
            }
            throw error;
        }

        res.json({
            message: `Dokter dengan ID ${id} berhasil diupdate`,
            data
        });
    } catch (error) {
        console.error('Update doctor error:', error);
        res.status(500).json({
            error: "Gagal mengupdate data dokter"
        });
    }
});

// DELETE: Menghapus data dokter berdasarkan ID
router.delete("/doctors/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({ error: "ID dokter tidak valid" });
        }

        const { error } = await supabaseAdmin
            .from('doctors')
            .delete()
            .eq('id', id);

        if (error) throw error;

        res.json({
            message: `Dokter dengan ID ${id} berhasil dihapus`
        });
    } catch (error) {
        console.error('Delete doctor error:', error);
        res.status(500).json({
            error: "Gagal menghapus data dokter"
        });
    }
});

// =================================================================
// --- API untuk Lab Tests (CRUD Lengkap & Dilindungi) ---
// =================================================================

// CREATE: Menambahkan tes lab baru
router.post("/lab-tests", authMiddleware, async (req, res) => {
    try {
        const { patientId, category, testType, priority, doctorId, date, notes, results } = req.body;

        if (!patientId || !category || !testType) {
            return res.status(400).json({ error: "Patient ID, kategori, dan jenis tes wajib diisi" });
        }

        // Get patient and doctor names for denormalization
        const [patientResult, doctorResult] = await Promise.all([
            supabaseAdmin.from('patients').select('name').eq('id', patientId).single(),
            doctorId ? supabaseAdmin.from('doctors').select('name').eq('id', doctorId).single() : null
        ]);

        if (patientResult.error) {
            return res.status(400).json({ error: "Pasien tidak ditemukan" });
        }

        if (doctorId && doctorResult?.error) {
            return res.status(400).json({ error: "Dokter tidak ditemukan" });
        }

        // Generate lab test ID
        const labTestId = await generateLabTestId();

        const { data, error } = await supabaseAdmin
            .from('lab_tests')
            .insert([{
                id: labTestId,
                patient_id: parseInt(patientId),
                patient_name: patientResult.data.name,
                test_type: testType.trim(),
                category: category.trim(),
                date: date || null,
                doctor_id: doctorId ? parseInt(doctorId) : null,
                doctor_name: doctorResult?.data?.name || null,
                status: "Menunggu Sample",
                priority: priority || "Normal",
                results: results || {},
                notes: notes?.trim() || null
            }])
            .select('*, patients(name), doctors(name)')
            .single();

        if (error) {
            console.error('Lab test creation error:', error);
            throw new Error('Gagal menyimpan data tes laboratorium');
        }

        res.status(201).json({
            message: "Tes laboratorium berhasil ditambahkan",
            data
        });
    } catch (error) {
        console.error('Lab test creation error:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : "Gagal menyimpan data tes laboratorium"
        });
    }
});
// READ: Mengambil semua data tes lab
router.get("/lab-tests", authMiddleware, async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('lab_tests')
            // DIUBAH: patients(name) menjadi patients(*)
            .select('*, patients(*), doctors(name)') 
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data || []);
    } catch (error) {
        console.error('Fetch lab tests error:', error);
        res.status(500).json({
            error: "Gagal mengambil data tes laboratorium"
        });
    }
});

// READ: Mengambil satu data tes lab berdasarkan ID
router.get("/lab-tests/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ error: "ID tes laboratorium tidak valid" });
        }

        const { data, error } = await supabaseAdmin
            .from('lab_tests')
            // DIUBAH: patients(name) menjadi patients(*)
            .select('*, patients(*), doctors(name)')
            .eq('id', id)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: "Tes laboratorium tidak ditemukan" });
            }
            throw error;
        }

        res.json(data);
    } catch (error) {
        console.error('Fetch lab test error:', error);
        res.status(500).json({
            error: "Gagal mengambil data tes laboratorium"
        });
    }
});

// UPDATE: Memperbarui data tes lab berdasarkan ID
router.put("/lab-tests/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { status, results, notes } = req.body;

        if (!id) {
            return res.status(400).json({ error: "ID tes laboratorium tidak valid" });
        }

        const { data, error } = await supabaseAdmin
            .from('lab_tests')
            .update({
                status: status || "Menunggu Sample",
                results: results || {},
                notes: notes?.trim() || null,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            // DIUBAH: patients(name) menjadi patients(*)
            .select('*, patients(*), doctors(name)')
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: "Tes laboratorium tidak ditemukan" });
            }
            throw error;
        }

        res.json({
            message: `Tes laboratorium dengan ID ${id} berhasil diupdate`,
            data
        });
    } catch (error) {
        console.error('Update lab test error:', error);
        res.status(500).json({
            error: "Gagal mengupdate data tes laboratorium"
        });
    }
});

// DELETE: Menghapus data tes lab berdasarkan ID (Tidak perlu diubah)
router.delete("/lab-tests/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ error: "ID tes laboratorium tidak valid" });
        }

        const { error } = await supabaseAdmin
            .from('lab_tests')
            .delete()
            .eq('id', id);

        if (error) throw error;

        res.json({
            message: `Tes laboratorium dengan ID ${id} berhasil dihapus`
        });
    } catch (error) {
        console.error('Delete lab test error:', error);
        res.status(500).json({
            error: "Gagal menghapus data tes laboratorium"
        });
    }
});

// =================================================================
// --- API untuk X-Ray Department (Dilindungi) ---
// =================================================================

router.get("/xray", authMiddleware, async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('xray_examinations')
            .select(`
                *, 
                patients(
                    id, 
                    name, 
                    age, 
                    gender, 
                    phone, 
                    address, 
                    examination, 
                    clinic, 
                    review, 
                    status, 
                    photo_url
                ), 
                doctors(
                    id, 
                    name, 
                    specialization
                )
            `)
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data || []);
    } catch (error) {
        console.error('Fetch X-ray examinations error:', error);
        res.status(500).json({
            error: "Gagal mengambil data pemeriksaan rontgen"
        });
    }
});

router.post("/xray", authMiddleware, upload.array('xrayImages', 10), async (req, res) => {
    try {
        const { patient_id, doctor_id, examination_type, examination_date, status, notes } = req.body;
        const files = req.files as Express.Multer.File[];

        if (!patient_id || !examination_type) {
            return res.status(400).json({ error: "Patient ID dan jenis pemeriksaan wajib diisi" });
        }

        const image_urls: string[] = [];

        if (files && files.length > 0) {
            for (const file of files) {
                try {
                    const fileName = `xray_images/${Date.now()}_${file.originalname}`;
                    const { error: uploadError } = await supabaseAdmin.storage
                        .from('patient_photos')
                        .upload(fileName, file.buffer, {
                            contentType: file.mimetype,
                            upsert: false
                        });

                    if (uploadError) throw uploadError;

                    const { data: urlData } = supabaseAdmin.storage
                        .from('patient_photos')
                        .getPublicUrl(fileName);

                    image_urls.push(urlData.publicUrl);
                } catch (uploadError) {
                    console.error('X-ray image upload error:', uploadError);
                    throw new Error('Gagal mengupload gambar rontgen');
                }
            }
        }

        const { data, error } = await supabaseAdmin
            .from('xray_examinations')
            .insert([{
                patient_id: parseInt(patient_id),
                doctor_id: doctor_id ? parseInt(doctor_id) : null,
                examination_type: examination_type.trim(),
                examination_date: examination_date || null,
                status: status || "Menunggu",
                notes: notes?.trim() || null,
                image_urls
            }])
            .select(`
                *, 
                patients(
                    id, 
                    name, 
                    age, 
                    gender, 
                    phone, 
                    address, 
                    examination, 
                    clinic, 
                    review, 
                    status, 
                    photo_url
                ), 
                doctors(
                    id, 
                    name, 
                    specialization
                )
            `)
            .single();

        if (error) {
            console.error('X-ray examination creation error:', error);
            throw new Error('Gagal menyimpan data pemeriksaan rontgen');
        }

        res.status(201).json({
            message: "Pemeriksaan rontgen berhasil ditambahkan",
            data
        });
    } catch (error) {
        console.error('X-ray examination creation error:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : "Gagal menyimpan data pemeriksaan rontgen"
        });
    }
});

router.delete("/xray/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Ambil data untuk mendapatkan daftar URL gambar
        const { data: examination, error: fetchError } = await supabaseAdmin
            .from('xray_examinations')
            .select('image_urls')
            .eq('id', id)
            .single();

        if (fetchError || !examination) {
            return res.status(404).json({ error: "Data pemeriksaan tidak ditemukan" });
        }

        // 2. Hapus file dari Storage jika ada
        if (examination.image_urls && examination.image_urls.length > 0) {
            const filePaths = examination.image_urls.map(url => {
                return url.substring(url.lastIndexOf('patient_photos/') + 'patient_photos/'.length);
            });

            const { error: storageError } = await supabaseAdmin
                .storage
                .from('patient_photos')
                .remove(filePaths);

            if (storageError) {
                console.error('Gagal menghapus file di storage:', storageError);
            }
        }

        const { data, error } = await supabaseAdmin
            .from('xray_examinations')
            .delete()
            .eq('id', id)
            .select();

        if (error) throw error;

        res.status(200).json({
            message: "Pemeriksaan rontgen berhasil dihapus (termasuk file)",
            data
        });
    } catch (error) {
        console.error('X-ray examination deletion error:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : "Gagal menghapus data pemeriksaan rontgen"
        });
    }
});

router.put("/xray/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { examination_type, examination_date, status, notes, doctor_id } = req.body;

        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({ error: "ID pemeriksaan tidak valid" });
        }

        const { data, error } = await supabaseAdmin
            .from('xray_examinations')
            .update({
                examination_type: examination_type?.trim(),
                examination_date: examination_date || null,
                status: status || "Menunggu",
                notes: notes?.trim() || null,
                doctor_id: doctor_id ? parseInt(doctor_id) : null,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select(`
                *, 
                patients(*), 
                doctors(*)
            `)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: "Pemeriksaan tidak ditemukan" });
            }
            throw error;
        }

        res.json({
            message: `Pemeriksaan rontgen dengan ID ${id} berhasil diupdate`,
            data
        });
    } catch (error) {
        console.error('Update X-ray examination error:', error);
        res.status(500).json({
            error: "Gagal mengupdate data pemeriksaan rontgen"
        });
    }
});

// =================================================================
// --- API untuk Radiologs (CRUD Lengkap & Dilindungi) ---
// =================================================================

// CREATE: Menambahkan radiolog baru
router.post("/radiologs", authMiddleware, async (req, res) => {
    try {
        // Ambil data dari body request sesuai skema tabel radiolog
        const { name, age, gender, phone } = req.body;

        // Validasi input
        if (!name || !age || !gender) {
            return res.status(400).json({ error: "Nama, usia, dan jenis kelamin wajib diisi" });
        }

        // Insert data ke tabel 'radiolog'
        const { data, error } = await supabaseAdmin
            .from('radiolog')
            .insert([{
                name: name.trim(),
                age: parseInt(age),
                gender: gender,
                phone: phone?.trim() || null,
            }])
            .select()
            .single();

        if (error) {
            // Tangani error, misalnya jika ada duplikasi atau kesalahan lain
            console.error('Radiolog creation error:', error);
            throw error;
        }

        res.status(201).json({
            message: "Radiolog berhasil ditambahkan",
            data
        });
    } catch (error) {
        console.error('Error creating radiolog:', error);
        res.status(500).json({
            error: "Gagal menyimpan data radiolog"
        });
    }
});

// READ: Mengambil semua data radiolog
router.get("/radiologs", authMiddleware, async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('radiolog')
            .select('*')
            .order('id', { ascending: true });

        if (error) throw error;
        res.json(data || []);
    } catch (error) {
        console.error('Fetch radiologs error:', error);
        res.status(500).json({
            error: "Gagal mengambil data radiolog"
        });
    }
});

// UPDATE: Memperbarui data radiolog berdasarkan ID
router.put("/radiologs/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, age, gender, phone } = req.body;

        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({ error: "ID radiolog tidak valid" });
        }

        if (!name || !age || !gender) {
            return res.status(400).json({ error: "Nama, usia, dan jenis kelamin wajib diisi" });
        }

        const { data, error } = await supabaseAdmin
            .from('radiolog')
            .update({
                name: name.trim(),
                age: parseInt(age),
                gender: gender,
                phone: phone?.trim() || null,
            })
            .eq('id', id)
            .select()
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: "Radiolog tidak ditemukan" });
            }
            throw error;
        }

        res.json({
            message: `Radiolog dengan ID ${id} berhasil diupdate`,
            data
        });
    } catch (error) {
        console.error('Update radiolog error:', error);
        res.status(500).json({
            error: "Gagal mengupdate data radiolog"
        });
    }
});

// DELETE: Menghapus data radiolog berdasarkan ID
router.delete("/radiologs/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({ error: "ID radiolog tidak valid" });
        }

        const { error } = await supabaseAdmin
            .from('radiolog')
            .delete()
            .eq('id', id);

        if (error) throw error;

        res.json({
            message: `Radiolog dengan ID ${id} berhasil dihapus`
        });
    } catch (error) {
        console.error('Delete radiolog error:', error);
        res.status(500).json({
            error: "Gagal menghapus data radiolog"
        });
    }
});

export default router;