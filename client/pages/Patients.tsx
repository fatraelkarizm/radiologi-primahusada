import { useState, useRef, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient"; // Impor supabase client
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Search,
  Plus,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Calendar,
  User,
  Phone,
  MapPin,
  Printer,
  Upload,
  Camera,
  X,
} from "lucide-react";
import { useReactToPrint } from "react-to-print";
import { PrintCardLayout } from "@/components/PrintCardLayout";

// --- Tipe Data Aplikasi ---
type Doctor = {
  id: number;
  name: string;
};

type Patient = {
  id: number;
  name: string;
  age: number;
  gender: string;
  phone: string;
  address: string;
  status: string;
  photo_url?: string;
  created_at: string;
  examination?: string;
  clinic?: string;
  review?: string;
  doctor_id?: number;
  doctors?: { name: string }; // Untuk menampung nama dokter dari relasi
};

// --- Fungsi Helper ---
const formatDate = (dateString: string) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

// --- Komponen Utama Halaman Pasien ---
export default function Patients() {
  // --- Authentication State ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // --- State Management ---
  const [patientsData, setPatientsData] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewImageModalOpen, setIsViewImageModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [viewingImageUrl, setViewingImageUrl] = useState<string | null>(null);
  
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printSearchTerm, setPrintSearchTerm] = useState("");
  const [patientToPrint, setPatientToPrint] = useState<Patient | null>(null);
  const printComponentRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    name: "", age: "", gender: "", phone: "", address: "", status: "Aktif",
    examination: "", clinic: "", review: "", doctor_id: "",
  });
  const [patientImage, setPatientImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Authentication Check ---
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Session error:', error);
          window.location.href = '/login';
          return;
        }
        
        if (!session) {
          console.log('No active session found');
          window.location.href = '/login';
          return;
        }
        
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Auth initialization error:', error);
        window.location.href = '/login';
      } finally {
        setIsAuthLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT' || !session) {
          setIsAuthenticated(false);
          window.location.href = '/login';
        } else if (session) {
          setIsAuthenticated(true);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // --- Logika & Interaksi API ---
  const handlePrint = useReactToPrint({
    contentRef: printComponentRef,
    onAfterPrint: () => setPatientToPrint(null),
  });
  
  const triggerPrint = (patient: Patient) => {
    setPatientToPrint(patient);
  };
  
  useEffect(() => {
    if (patientToPrint) {
      handlePrint();
    }
  }, [patientToPrint, handlePrint]);

  const getAuthHeader = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Session error:', error);
        throw new Error(`Error getting session: ${error.message}`);
      }
      
      if (!session || !session.access_token) {
        window.location.href = '/login';
        throw new Error("Tidak ada sesi aktif. Silakan login kembali.");
      }
      
      const headers = new Headers();
      headers.append('Authorization', `Bearer ${session.access_token}`);
      return headers;
    } catch (error) {
      console.error('Auth header error:', error);
      throw error;
    }
  };

  const getJsonAuthHeader = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Session error:', error);
        throw new Error(`Error getting session: ${error.message}`);
      }
      
      if (!session || !session.access_token) {
        window.location.href = '/login';
        throw new Error("Tidak ada sesi aktif. Silakan login kembali.");
      }
      
      return { 
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json'
      };
    } catch (error) {
      console.error('Auth header error:', error);
      throw error;
    }
  };

  const fetchPatients = async () => {
    try {
      const headers = await getAuthHeader();
      const response = await fetch("/api/patients", { headers });
      
      if (response.status === 401) {
        await supabase.auth.signOut();
        window.location.href = '/login';
        return;
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Gagal mengambil data pasien");
      }
      const data = await response.json();
      setPatientsData(data);
    } catch (error) {
      console.error(error);
      alert((error as Error).message);
      
      if ((error as Error).message.includes('Tidak ada sesi aktif')) {
        window.location.href = '/login';
      }
    }
  };

  const fetchDoctors = async () => {
    try {
      const headers = await getAuthHeader();
      const response = await fetch("/api/doctors", { headers });
      
      if (response.status === 401) {
        await supabase.auth.signOut();
        window.location.href = '/login';
        return;
      }
      
      if (!response.ok) throw new Error("Gagal mengambil data dokter");
      const data = await response.json();
      setDoctors(data);
    } catch (error) {
      console.error(error);
      
      if ((error as Error).message.includes('Tidak ada sesi aktif')) {
        window.location.href = '/login';
      }
    }
  };
  
  const handleDelete = async (patientId: number) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus pasien ini?")) return;
    try {
      const headers = await getAuthHeader();
      const response = await fetch(`/api/patients/${patientId}`, { method: 'DELETE', headers });
      
      if (response.status === 401) {
        await supabase.auth.signOut();
        window.location.href = '/login';
        return;
      }
      
      if (!response.ok) throw new Error(await response.text());
      alert("Pasien berhasil dihapus.");
      fetchPatients();
    } catch (error) {
      console.error("Error:", error);
      alert((error as Error).message);
    }
  };

  const handleUpdate = async () => {
    if (!editingPatient) return;
    try {
      const headers = await getJsonAuthHeader();
      const response = await fetch(`/api/patients/${editingPatient.id}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify({
            ...formData,
            age: parseInt(formData.age) || 0,
            doctor_id: formData.doctor_id ? parseInt(formData.doctor_id) : null,
          })
          
      });
      
      if (response.status === 401) {
        await supabase.auth.signOut();
        window.location.href = '/login';
        return;
      }
      if (!response.ok) {
  const errorText = await response.text();
  console.error("Server error:", errorText);
  throw new Error(errorText);
}
      
      if (!response.ok) throw new Error(await response.text());
      alert("Data pasien berhasil diupdate.");
      closeEditModal();
      fetchPatients();
    } catch (error) {
      console.error("Error:", error);
      alert((error as Error).message);
      console.log("Data yang akan dikirim:", {
  ...formData,
  age: parseInt(formData.age) || 0,
  doctor_id: formData.doctor_id ? parseInt(formData.doctor_id) : null,
});


    }
  };
  
  const handleSubmit = async () => {
    if (!formData.name || !formData.age || !formData.gender) {
      alert("Nama, Usia, dan Jenis Kelamin wajib diisi!");
      return;
    }
    const submissionData = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      submissionData.append(key, value);
    });
    if (patientImage) {
      submissionData.append("patientImage", patientImage);
    }
    try {
      const authHeaders = await getAuthHeader(); 
      const response = await fetch("/api/patients", {
        method: "POST",
        headers: authHeaders,
        body: submissionData,
      });
      
      if (response.status === 401) {
        await supabase.auth.signOut();
        window.location.href = '/login';
        return;
      }
      
      if (!response.ok) throw new Error(await response.text());
      alert("Pasien baru berhasil ditambahkan.");
      closeAddModal();
      fetchPatients();
    } catch (error) {
      console.error("Error:", error);
      alert((error as Error).message);
    }
  };

  // --- Load data when authenticated ---
  useEffect(() => {
    if (isAuthenticated) {
      fetchPatients();
      fetchDoctors();
    }
  }, [isAuthenticated]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (id: string, value: string) => {
    setFormData((prev) => ({ ...prev, [id]: value }));
  };
  
  const openAddModal = () => {
    setFormData({ 
      name: "", age: "", gender: "", phone: "", address: "", status: "Aktif",
      examination: "", clinic: "", review: "", doctor_id: ""
    });
    setPatientImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setIsAddModalOpen(true);
  }
  const closeAddModal = () => setIsAddModalOpen(false);

  const openEditModal = (patient: Patient) => {
    setEditingPatient(patient);
    setFormData({
        name: patient.name,
        age: String(patient.age),
        gender: patient.gender,
        phone: patient.phone,
        address: patient.address,
        status: patient.status,
        examination: patient.examination || "",
        clinic: patient.clinic || "",
        review: patient.review || "",
        doctor_id: patient.doctor_id ? String(patient.doctor_id) : "",
    });
    setIsEditModalOpen(true);
  };
  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditingPatient(null);
  }

  const openViewModal = (patient: Patient) => setSelectedPatient(patient);
  const closeViewModal = () => setSelectedPatient(null);
  
  const openImageViewer = (url: string) => {
    setViewingImageUrl(url);
    setIsViewImageModalOpen(true);
  };
  const closeImageViewer = () => setViewingImageUrl(null);

  const filteredPatients = patientsData.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(patient.id).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (patient.phone && patient.phone.includes(searchTerm));
    const matchesStatus =
      statusFilter === "all" || patient.status.toLowerCase() === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredPatientsForPrint = patientsData.filter((patient) =>
    patient.name.toLowerCase().includes(printSearchTerm.toLowerCase()) ||
    String(patient.id).toLowerCase().includes(printSearchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Aktif": return "bg-green-100 text-green-800 border-green-200";
      case "Selesai": return "bg-blue-100 text-blue-800 border-blue-200";
      case "Menunggu": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPatientImage(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setPatientImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // --- Early Returns for Auth States ---
  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Memuat...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p>Mengarahkan ke halaman login...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div style={{ display: 'none' }}>
        {patientToPrint && <PrintCardLayout 
  ref={printComponentRef} 
  patient={patientToPrint} 
  doctor={doctors.find(d => d.id === patientToPrint.doctor_id)} 
/>}
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Manajemen Pasien</h1>
          <p className="text-muted-foreground">Kelola data pasien dan riwayat pemeriksaan</p>
        </div>
        <div className="flex items-center gap-2">
            <Dialog open={isPrintModalOpen} onOpenChange={setIsPrintModalOpen}>
              <DialogTrigger asChild>
                <Button variant="outline"><Printer className="w-4 h-4 mr-2" />Cetak Kartu Pasien</Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl">
                <DialogHeader>
                  <DialogTitle>Pilih Pasien untuk Dicetak</DialogTitle>
                  <DialogDescription>Cari dan pilih pasien yang kartunya ingin Anda cetak.</DialogDescription>
                </DialogHeader>
                <div className="my-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Cari nama atau ID pasien..."
                      value={printSearchTerm}
                      onChange={(e) => setPrintSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="max-h-[400px] overflow-y-auto pr-4 -mr-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Nama</TableHead>
                        <TableHead>Tanggal Dibuat</TableHead>
                        <TableHead className="text-right">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPatientsForPrint.map((patient) => (
                        <TableRow key={patient.id}>
                          <TableCell className="font-medium">{String(patient.id)}</TableCell>
                          <TableCell>{patient.name}</TableCell>
                          <TableCell>{patient.created_at ? formatDate(patient.created_at) : 'N/A'}</TableCell>
                          <TableCell className="text-right">
                            <Button size="sm" onClick={() => triggerPrint(patient)}>
                              <Printer className="w-3 h-3 mr-2" />
                              Cetak
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogTrigger asChild><Button onClick={openAddModal}><Plus className="w-4 h-4 mr-2" />Tambah Pasien</Button></DialogTrigger>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>Tambah Pasien Baru</DialogTitle>
                        <DialogDescription>Lengkapi semua detail pasien dan pemeriksaan di bawah ini.</DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-5 py-4 max-h-[70vh] overflow-y-auto pr-4">
                        <div className="space-y-2"><Label htmlFor="name">Nama Lengkap</Label><Input id="name" value={formData.name} onChange={handleInputChange}/></div>
                        <div className="space-y-2"><Label htmlFor="age">Usia</Label><Input id="age" type="number" value={formData.age} onChange={handleInputChange}/></div>
                        <div className="space-y-2"><Label htmlFor="gender">Jenis Kelamin</Label><Select value={formData.gender} onValueChange={(value) => handleSelectChange("gender", value)}><SelectTrigger><SelectValue placeholder="Pilih jenis kelamin" /></SelectTrigger><SelectContent><SelectItem value="Laki-laki">Laki-laki</SelectItem><SelectItem value="Perempuan">Perempuan</SelectItem></SelectContent></Select></div>
                        <div className="space-y-2"><Label htmlFor="phone">Nomor Telepon</Label><Input id="phone" value={formData.phone} onChange={handleInputChange}/></div>
                        <div className="col-span-2 space-y-2"><Label htmlFor="address">Alamat</Label><Textarea id="address" value={formData.address} onChange={handleInputChange}/></div>
                        
                        <div className="col-span-2 space-y-2 pt-5 border-t mt-3">
                          <Label htmlFor="examination">Pemeriksaan</Label>
                          <Select value={formData.examination} onValueChange={(value) => handleSelectChange("examination", value)}><SelectTrigger><SelectValue placeholder="Pilih jenis pemeriksaan" /></SelectTrigger><SelectContent><SelectItem value="Thorax">Thorax</SelectItem><SelectItem value="Abdomen">Abdomen</SelectItem><SelectItem value="USG Kandungan">USG Kandungan</SelectItem><SelectItem value="Lainnya">Lainnya</SelectItem></SelectContent></Select>
                        </div>
                        <div className="col-span-2 space-y-2">
                          <Label htmlFor="doctor_id">Dokter Penanggung Jawab</Label>
                          <Select value={formData.doctor_id} onValueChange={(value) => handleSelectChange("doctor_id", value)}><SelectTrigger><SelectValue placeholder="Pilih dokter" /></SelectTrigger><SelectContent>
                            {doctors.map((doctor) => <SelectItem key={doctor.id} value={String(doctor.id)}>{doctor.name}</SelectItem>)}
                          </SelectContent></Select>
                        </div>
                        <div className="col-span-2 space-y-2"><Label htmlFor="clinic">Klinis</Label><Textarea id="clinic" placeholder="Masukkan temuan klinis..." value={formData.clinic} onChange={handleInputChange}/></div>
                        <div className="col-span-2 space-y-2"><Label htmlFor="review">Kesan</Label><Textarea id="review" placeholder="Masukkan kesan/kesimpulan..." value={formData.review} onChange={handleInputChange}/></div>

                        <div className="col-span-2 space-y-2 pt-5 border-t mt-3">
                          <Label>Foto Pasien</Label>
                          <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4">
                              {imagePreview ? (<div className="space-y-4"><div className="relative mx-auto w-32 h-32"><img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-lg border"/><Button variant="destructive" size="sm" className="absolute -top-2 -right-2 w-6 h-6 p-0" onClick={removeImage}><X className="w-3 h-3" /></Button></div><div className="text-center"><p className="text-sm font-medium">{patientImage?.name}</p><p className="text-xs text-muted-foreground">{patientImage ? (patientImage.size / (1024 * 1024)).toFixed(2) : 0}{" "}MB</p></div></div>) : (<div className="text-center py-6"><Camera className="w-12 h-12 mx-auto mb-3 text-muted-foreground" /><p className="text-sm font-medium mb-1">Upload Foto Pasien</p><p className="text-xs text-muted-foreground mb-4">Format: JPG, PNG (Maks. 5MB)</p><input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/jpg" onChange={handleImageUpload} className="hidden"/><Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}><Upload className="w-4 h-4 mr-2" />Pilih Foto</Button></div>)}
                          </div>
                        </div>
                    </div>
                    <div className="flex justify-end gap-2"><Button variant="outline" onClick={closeAddModal}>Batal</Button><Button onClick={handleSubmit}>Simpan Pasien</Button></div>
                </DialogContent>
            </Dialog>
        </div>
      </div>
      
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Cari nama, ID, atau nomor telepon..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10"/>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Filter status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="aktif">Aktif</SelectItem>
                <SelectItem value="selesai">Selesai</SelectItem>
                <SelectItem value="menunggu">Menunggu</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Pasien</CardTitle>
          <CardDescription>Total {filteredPatients.length} pasien ditemukan</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Usia</TableHead>
                <TableHead>Jenis Kelamin</TableHead>
                <TableHead>Kontak</TableHead>
                <TableHead>Pemeriksaan</TableHead>
                <TableHead>Tanggal Daftar</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPatients.map((patient) => (
                <TableRow key={patient.id}>
                  <TableCell className="font-medium">{String(patient.id)}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{patient.name}</div>
                      <div className="text-sm text-muted-foreground flex items-center"><MapPin className="w-3 h-3 mr-1" />{patient.address.split(",")[0]}</div>
                    </div>
                  </TableCell>
                  <TableCell>{patient.age}</TableCell>
                  <TableCell>{patient.gender}</TableCell>
                  <TableCell><div className="flex items-center"><Phone className="w-3 h-3 mr-1" />{patient.phone}</div></TableCell>
                  <TableCell>{patient.examination || "N/A"}</TableCell>
                  <TableCell><div className="flex items-center"><Calendar className="w-3 h-3 mr-1" />{patient.created_at ? new Date(patient.created_at).toLocaleDateString("id-ID") : 'N/A'}</div></TableCell>
                  <TableCell><Badge className={getStatusColor(patient.status)}>{patient.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => openViewModal(patient)}><Eye className="mr-2 h-4 w-4" />Lihat Detail</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEditModal(patient)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600 focus:text-red-500" onClick={() => handleDelete(patient.id)}><Trash2 className="mr-2 h-4 w-4" />Hapus</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selectedPatient && (
        <Dialog open={!!selectedPatient} onOpenChange={(open) => !open && closeViewModal()}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Detail Pasien: {selectedPatient.name}</DialogTitle>
              <DialogDescription>Informasi lengkap dan riwayat pemeriksaan pasien</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
              <div className="grid grid-cols-3 gap-6 pt-4">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Foto Pasien</h3>
                    <div className="w-full cursor-pointer" onClick={() => selectedPatient.photo_url && openImageViewer(selectedPatient.photo_url)}>
                      {selectedPatient.photo_url ? (<img src={selectedPatient.photo_url} alt={`Foto ${selectedPatient.name}`} className="w-full aspect-square object-cover rounded-lg border"/>) : (<div className="w-full aspect-square bg-muted rounded-lg border flex items-center justify-center flex-col"><User className="w-12 h-12 text-muted-foreground mb-2" /><p className="text-sm text-muted-foreground">Foto tidak tersedia</p></div>)}
                    </div>
                  </div>
                </div>
                <div className="space-y-4 col-span-2">
                  <div>
                    <h3 className="font-semibold mb-2">Informasi Pribadi</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span className="text-muted-foreground">ID Pasien:</span><span>{String(selectedPatient.id)}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Usia:</span><span>{selectedPatient.age} tahun</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Jenis Kelamin:</span><span>{selectedPatient.gender}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Telepon:</span><span>{selectedPatient.phone}</span></div>
                      <div className="flex justify-between items-start"><span className="text-muted-foreground mr-4">Alamat:</span><span className="text-right">{selectedPatient.address}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Status:</span><span><Badge className={getStatusColor(selectedPatient.status)}>{selectedPatient.status}</Badge></span></div>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Detail Pemeriksaan</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span className="text-muted-foreground">Jenis Pemeriksaan:</span><span>{selectedPatient.examination || "-"}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Dokter PJ:</span><span>{selectedPatient.doctors?.name || "-"}</span></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                  <h3 className="font-semibold">Klinis</h3>
                  <p className="text-sm text-muted-foreground p-3 bg-muted rounded-md min-h-[50px]">{selectedPatient.clinic || "-"}</p>
              </div>
              <div className="space-y-2">
                  <h3 className="font-semibold">Kesan</h3>
                  <p className="text-sm text-muted-foreground p-3 bg-muted rounded-md min-h-[50px]">{selectedPatient.review || "-"}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={closeViewModal}>Tutup</Button>
              <Button onClick={() => { closeViewModal(); openEditModal(selectedPatient); }}>Edit Pasien</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {editingPatient && (
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Edit Data Pasien: {editingPatient.name}</DialogTitle>
                    <DialogDescription>Perbarui informasi pasien di bawah ini.</DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-x-4 gap-y-5 py-4 max-h-[70vh] overflow-y-auto pr-4">
                    <div className="space-y-2"><Label htmlFor="name">Nama Lengkap</Label><Input id="name" value={formData.name} onChange={handleInputChange}/></div>
                    <div className="space-y-2"><Label htmlFor="age">Usia</Label><Input id="age" type="number" value={formData.age} onChange={handleInputChange}/></div>
                    <div className="space-y-2"><Label htmlFor="gender">Jenis Kelamin</Label><Select value={formData.gender} onValueChange={(value) => handleSelectChange("gender", value)}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="Laki-laki">Laki-laki</SelectItem><SelectItem value="Perempuan">Perempuan</SelectItem></SelectContent></Select></div>
                    <div className="space-y-2"><Label htmlFor="phone">Nomor Telepon</Label><Input id="phone" value={formData.phone} onChange={handleInputChange}/></div>
                    <div className="col-span-2 space-y-2"><Label htmlFor="address">Alamat</Label><Textarea id="address" value={formData.address} onChange={handleInputChange}/></div>
                    <div className="col-span-2 space-y-2"><Label htmlFor="status">Status Pasien</Label><Select value={formData.status} onValueChange={(value) => handleSelectChange("status", value)}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="Aktif">Aktif</SelectItem><SelectItem value="Selesai">Selesai</SelectItem><SelectItem value="Menunggu">Menunggu</SelectItem></SelectContent></Select></div>
                    
                    <div className="col-span-2 space-y-2 pt-5 border-t mt-3">
                      <Label htmlFor="examination">Pemeriksaan</Label>
                      <Select value={formData.examination} onValueChange={(value) => handleSelectChange("examination", value)}>
                          <SelectTrigger><SelectValue placeholder="Pilih jenis pemeriksaan" /></SelectTrigger>
                          <SelectContent>
                              <SelectItem value="Thorax">Thorax</SelectItem>
                              <SelectItem value="Abdomen">Abdomen</SelectItem>
                              <SelectItem value="USG Kandungan">USG Kandungan</SelectItem>
                              <SelectItem value="Lainnya">Lainnya</SelectItem>
                          </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label htmlFor="doctor_id">Dokter Penanggung Jawab</Label>
                      <Select value={formData.doctor_id} onValueChange={(value) => handleSelectChange("doctor_id", value)}>
                          <SelectTrigger><SelectValue placeholder="Pilih dokter" /></SelectTrigger>
                          <SelectContent>
                            {doctors.map((doctor) => <SelectItem key={doctor.id} value={String(doctor.id)}>{doctor.name}</SelectItem>)}
                          </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2 space-y-2"><Label htmlFor="clinic">Klinis</Label><Textarea id="clinic" value={formData.clinic} onChange={handleInputChange}/></div>
                    <div className="col-span-2 space-y-2"><Label htmlFor="review">Kesan</Label><Textarea id="review" value={formData.review} onChange={handleInputChange}/></div>
                </div>
                <div className="flex justify-end gap-2"><Button variant="outline" onClick={closeEditModal}>Batal</Button><Button onClick={handleUpdate}>Simpan Perubahan</Button></div>
            </DialogContent>
        </Dialog>
      )}

      {viewingImageUrl && (
        <Dialog open={isViewImageModalOpen} onOpenChange={closeImageViewer}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle className="sr-only">Foto Pasien</DialogTitle>
                    <DialogDescription className="sr-only">Tampilan besar dari foto pasien.</DialogDescription>
                </DialogHeader>
                <img src={viewingImageUrl} alt="Foto Pasien" className="w-full h-auto rounded-lg" />
            </DialogContent>
        </Dialog>
      )}

      
    </div>
  );
}