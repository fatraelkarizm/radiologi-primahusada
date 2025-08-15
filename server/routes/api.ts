import { Router } from "express";
import multer from "multer";
import { supabaseAdmin } from "../supabaseClient";
import { authMiddleware } from "../middleware/auth";

const router = Router();

// Konfigurasi Multer untuk menyimpan file sementara di memori
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// =================================================================
// --- API untuk Patients (CRUD Lengkap & Dilindungi) ---
// =================================================================

// CREATE: Menambahkan pasien baru
router.post("/patients", authMiddleware, upload.single('patientImage'), async (req, res) => {
    try {
        const { name, age, gender, phone, address, examination, clinic, review, doctor_id } = req.body;
        let photo_url = null;

        if (req.file) {
            const file = req.file;
            const fileName = `public/${Date.now()}_${file.originalname}`;
            
            const { error: uploadError } = await supabaseAdmin.storage
                .from('patient_photos')
                .upload(fileName, file.buffer, { contentType: file.mimetype });

            if (uploadError) throw uploadError;
            
            const { data: urlData } = supabaseAdmin.storage
                .from('patient_photos')
                .getPublicUrl(fileName);
            
            photo_url = urlData.publicUrl;
        }
        
        const { data, error: insertError } = await supabaseAdmin
            .from('patients')
            .insert([{ 
                name, 
                age: parseInt(age), 
                gender, 
                phone, 
                address, 
                photo_url, 
                status: "Aktif",
                examination,
                clinic,
                review,
                doctor_id: doctor_id ? parseInt(doctor_id) : null
            }])
            .select()
            .single();

        if (insertError) throw insertError;
        
        res.status(201).json({ message: "Pasien berhasil ditambahkan", data });

    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
});


// READ: Mengambil semua data pasien
router.get("/patients", authMiddleware, async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin.from('patients').select('*, doctors ( name )').order('created_at', { ascending: false });
        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
});

// READ: Mengambil satu data pasien berdasarkan ID
router.get("/patients/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { data, error } = await supabaseAdmin.from('patients').select('*, doctors ( name )').eq('id', id).single();
        if (error) throw error;
        if (!data) return res.status(404).json({ message: "Pasien tidak ditemukan" });
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
});

// UPDATE: Memperbarui data pasien berdasarkan ID
router.put("/patients/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, age, gender, phone, address, status, examination, clinic, review, doctor_id } = req.body;
        const { data, error } = await supabaseAdmin.from('patients')
            .update({ 
              name, 
              age: parseInt(age), 
              gender, 
              phone, 
              address, 
              status, 
              examination,
              clinic,
              review,
              doctor_id: doctor_id ? parseInt(doctor_id) : null
            })
            .eq('id', id)
            .select()
            .single();
            
        if (error) throw error;
        if (!data) return res.status(404).json({ message: "Pasien tidak ditemukan" });
        res.json({ message: `Pasien dengan ID ${id} berhasil diupdate`, data });
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
});

// DELETE: Menghapus data pasien berdasarkan ID
router.delete("/patients/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { data: patientData, error: fetchError } = await supabaseAdmin.from('patients').select('photo_url').eq('id', id).single();
        
        if (fetchError && fetchError.code !== 'PGRST116') { // Ignore error if no rows are found
            console.error("Gagal mengambil data untuk menghapus foto:", fetchError.message);
        }

        if (patientData && patientData.photo_url) {
            const fileName = patientData.photo_url.split('/').pop();
            if (fileName) {
                const { error: storageError } = await supabaseAdmin.storage.from('patient_photos').remove([`public/${fileName}`]);
                if (storageError) console.error("Gagal menghapus foto dari storage:", storageError.message);
            }
        }
        
        const { error } = await supabaseAdmin.from('patients').delete().eq('id', id);
        if (error) throw error;
        res.json({ message: `Pasien dengan ID ${id} berhasil dihapus` });
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
});

// =================================================================
// --- API untuk Doctors (CRUD Lengkap & Dilindungi) ---
// =================================================================

// CREATE: Menambahkan dokter baru
router.post("/doctors", authMiddleware, async (req, res) => {
  try {
    const { name, specialization, license_number, phone, email, status, experience } = req.body;
    const { data, error } = await supabaseAdmin
      .from('doctors')
      .insert([{ 
          name, 
          specialization, 
          license_number, 
          phone, 
          email, 
          status,
          experience: parseInt(experience) || 0
      }])
      .select()
      .single();
      
    if (error) throw error;
    res.status(201).json({ message: "Dokter berhasil ditambahkan", data });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// READ: Mengambil semua data dokter
router.get("/doctors", authMiddleware, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('doctors').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// READ: Mengambil satu data dokter berdasarkan ID
router.get("/doctors/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { data, error } = await supabaseAdmin.from('doctors').select('*').eq('id', id).single();
        if (error) throw error;
        if (!data) return res.status(404).json({ message: "Dokter tidak ditemukan" });
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
});

// UPDATE: Memperbarui data dokter berdasarkan ID
router.put("/doctors/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, specialization, license_number, phone, email, status, experience } = req.body;
        const { data, error } = await supabaseAdmin.from('doctors')
            .update({ 
                name, 
                specialization, 
                license_number, 
                phone, 
                email, 
                status,
                experience: parseInt(experience) || 0 
            })
            .eq('id', id)
            .select()
            .single();
            
        if (error) throw error;
        if (!data) return res.status(404).json({ message: "Dokter tidak ditemukan" });
        res.json({ message: `Dokter dengan ID ${id} berhasil diupdate`, data });
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
});

// DELETE: Menghapus data dokter berdasarkan ID
router.delete("/doctors/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { error } = await supabaseAdmin.from('doctors').delete().eq('id', id);
        if (error) throw error;
        res.json({ message: `Dokter dengan ID ${id} berhasil dihapus` });
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
});

// =================================================================
// --- API untuk X-Ray Department (Dilindungi) ---
// =================================================================

router.get("/xray", authMiddleware, async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('xray_examinations')
            .select('*, patients ( name ), doctors ( name )');
        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
});

router.post("/xray", authMiddleware, upload.array('xrayImages', 10), async (req, res) => {
    try {
        const { patient_id, doctor_id, examination_type, examination_date, status, notes } = req.body;
        const files = req.files as Express.Multer.File[];
        const image_urls: string[] = [];

        if (files && files.length > 0) {
            for (const file of files) {
                const fileName = `public/xray/${Date.now()}_${file.originalname}`;
                const { error: uploadError } = await supabaseAdmin.storage.from('xray_images').upload(fileName, file.buffer, { contentType: file.mimetype });
                if (uploadError) throw uploadError;
                
                const { data: urlData } = supabaseAdmin.storage.from('xray_images').getPublicUrl(fileName);
                image_urls.push(urlData.publicUrl);
            }
        }

        const { data, error } = await supabaseAdmin.from('xray_examinations').insert([{
            patient_id, doctor_id, examination_type, examination_date, status, notes, image_urls
        }]).select();

        if (error) throw error;
        res.status(201).json({ message: "Pemeriksaan rontgen berhasil ditambahkan", data });
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
});

// =================================================================
// --- API untuk Lab Department (Dilindungi) ---
// =================================================================

router.get("/lab-tests", authMiddleware, async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('lab_tests')
            .select('*, patients ( name ), doctors ( name )');
        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
});

router.post("/lab-tests", authMiddleware, async (req, res) => {
    try {
        const { patient_id, doctor_id, test_type, category, test_date, priority, status, results, notes } = req.body;

        const { data, error } = await supabaseAdmin.from('lab_tests').insert([{
            patient_id, doctor_id, test_type, category, test_date, priority, status, results, notes
        }]).select();

        if (error) throw error;
        res.status(201).json({ message: "Tes lab berhasil ditambahkan", data });
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
});

export default router;