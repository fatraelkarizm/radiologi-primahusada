import React from "react";
import { User } from "lucide-react"; // Import User icon for fallback

// Tipe data ini harus cocok dengan yang ada di Patients.tsx
type Patient = {
  id: string | number;
  name: string;
  age: number;
  gender: string;
  phone: string;
  address: string;
  status: string;
  photo_url?: string;
  created_at: string;
  examination?: string;
  clinic?: string; // Pastikan tipe data Patient menyertakan ini
  review?: string;  // Pastikan tipe data Patient menyertakan ini
  doctor_id?: number; // Pastikan tipe data Patient menyertakan ini
};

// Tipe data untuk dokter, agar bisa menampilkan nama dokter
type Doctor = {
  id: number;
  name: string;
};

interface PrintLayoutProps {
  patient: Patient;
  doctor?: Doctor; // Jadikan dokter sebagai prop opsional
}

// Fungsi helper untuk memformat tanggal ke format DD-MM-YYYY
const formatDate = (dateString: string) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

// Fungsi helper untuk membuat nomor rekam medis
const generateMedicalRecordNumber = (patient: Patient) => {
  if (patient.created_at) {
    const date = new Date(patient.created_at);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `PH-${year}${month}${day}-${patient.id}`;
  }
  return `PH-manual-${patient.id}`;
};


export const PrintLayout = React.forwardRef<HTMLDivElement, PrintLayoutProps>(
  ({ patient, doctor }, ref) => {
    return (
      <div ref={ref}>
        <style type="text/css" media="print">
          {`
            @page { size: A4; margin: 0; }
            body, html { margin: 0; padding: 0; }
          `}
        </style>
        
        <div className="w-[210mm] min-h-[297mm] mx-auto p-8 bg-white text-black font-sans border border-gray-400">
          
          <header className="flex justify-between items-start pb-4 border-b-2 border-black">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 flex items-center justify-center border-2 border-black rounded-full">
                <span className="text-3xl font-bold">PH</span>
              </div>
              <div>
                <h1 className="text-xl font-bold">KLINIK ROENTGEN DAN USG</h1>
                <h2 className="text-2xl font-bold">PRIMA HUSADA</h2>
                <p className="text-sm">Jl Siliwangi Parung Kuda</p>
                <p className="text-sm">Telp/Hp 0857-1932-5557</p>
              </div>
            </div>
            <div className="text-sm">
              <p>Kepada Yang Terhormat</p>
              {/* MODIFIKASI: Nama dokter sekarang dinamis */}
              <p>TS: {doctor ? doctor.name : "Rekan Sejawat"}</p>
              <br/>
              <p className="font-bold">Di Tempat</p>
            </div>
          </header>

          <section className="mt-6 grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
            <div><span className="w-28 inline-block">Nama Pasien</span>: {patient.name}</div>
            <div><span className="w-20 inline-block">Umur</span>: {patient.age} Tahun</div>
            <div><span className="w-28 inline-block">Alamat</span>: {patient.address}</div>
            <div><span className="w-20 inline-block">Tanggal</span>: {formatDate(patient.created_at)}</div>
            {/* MODIFIKASI: Pemeriksaan diambil dari data pasien */}
            <div><span className="w-28 inline-block">Pemeriksaan</span>: {patient.examination || "N/A"}</div>
            <div><span className="w-20 inline-block">No.</span>: {generateMedicalRecordNumber(patient)}</div>
          </section>

          <section className="mt-8">
            <h3 className="text-center font-bold underline mb-6">HASIL PEMERIKSAAN RADIOLOGI</h3>
            <div className="text-sm space-y-6">
              <div>
                {/* MODIFIKASI: Klinis sekarang dinamis */}
                <span className="font-bold w-24 inline-block">Klinis</span>: {patient.clinic || "Tidak ada data klinis."}
              </div>
              <div>
                <p className="font-bold">Kesan :</p>
                {/* MODIFIKASI: Kesan sekarang dinamis */}
                <p className="ml-4 mt-1 whitespace-pre-wrap">{patient.review || "Tidak ada kesan."}</p>
              </div>
            </div>
          </section>
          
          <footer className="mt-24 flex justify-end">
            <div className="text-center text-sm">
              <p>Salam Sejawat,</p>
              <div className="h-20"></div>
              {/* MODIFIKASI: Nama dokter radiolog bisa dibuat dinamis jika ada datanya */}
              <p className="font-bold underline">{doctor ? doctor.name : "Dr. Toto Kuntoro, Sp. Rad."}</p>
              <p>Radiolog</p>
            </div>
          </footer>

        </div>
      </div>
    );
  }
);