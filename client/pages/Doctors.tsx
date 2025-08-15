import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient"; // Import supabase client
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import {
  Search,
  Plus,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  UserCheck,
  Phone,
  Printer,
} from "lucide-react";

// Tipe Data untuk Dokter
type Doctor = {
  id: number;
  name: string;
  specialization: string;
  license_number: string;
  phone: string;
  email: string;
  experience: number;
  status: string;
  avatar?: string; // Avatar opsional
};

export default function Doctors() {
  // --- Authentication State ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // State Management
  const [doctorsData, setDoctorsData] = useState<Doctor[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [specializationFilter, setSpecializationFilter] = useState("all");
  
  // State untuk kontrol modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  
  // State untuk data form
  const [formData, setFormData] = useState({
    name: "",
    specialization: "",
    license_number: "",
    phone: "",
    email: "",
    status: "Aktif",
    experience: "",
  });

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

  // --- Auth Helper Functions ---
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
      headers.append('Content-Type', 'application/json');
      return headers;
    } catch (error) {
      console.error('Auth header error:', error);
      throw error;
    }
  };

  // Fetch data dokter dari API dengan authentication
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
      setDoctorsData(data);
    } catch (error) {
      console.error(error);
      
      if ((error as Error).message.includes('Tidak ada sesi aktif')) {
        window.location.href = '/login';
      }
    }
  };

  // Load data when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchDoctors();
    }
  }, [isAuthenticated]);

  // Handler untuk input form
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (id: string, value: string) => {
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  // Handler untuk Submit (Tambah Dokter) dengan authentication
  const handleSubmit = async () => {
    if (!formData.name || !formData.specialization || !formData.license_number) {
        alert("Nama, Spesialisasi, dan Nomor STR wajib diisi!");
        return;
    }
    try {
        const headers = await getAuthHeader();
        const response = await fetch("/api/doctors", {
            method: 'POST',
            headers,
            body: JSON.stringify(formData)
        });
        
        if (response.status === 401) {
          await supabase.auth.signOut();
          window.location.href = '/login';
          return;
        }
        
        if (!response.ok) throw new Error(await response.text());
        alert("Dokter baru berhasil ditambahkan.");
        closeAddModal();
        fetchDoctors(); // Refresh data
    } catch (error) {
        console.error("Error:", error);
        alert((error as Error).message);
    }
  };

  // Handler untuk Update (Edit Dokter) dengan authentication
  const handleUpdate = async () => {
    if (!editingDoctor) return;
    try {
        const headers = await getAuthHeader();
        const response = await fetch(`/api/doctors/${editingDoctor.id}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify(formData)
        });
        
        if (response.status === 401) {
          await supabase.auth.signOut();
          window.location.href = '/login';
          return;
        }
        
        if (!response.ok) throw new Error(await response.text());
        alert("Data dokter berhasil diupdate.");
        closeEditModal();
        fetchDoctors(); // Refresh data
    } catch (error) {
        console.error("Error:", error);
        alert((error as Error).message);
    }
  };

  // Handler untuk Hapus Dokter dengan authentication
  const handleDelete = async (doctorId: number) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus data dokter ini?")) return;
    try {
        const headers = await getAuthHeader();
        const response = await fetch(`/api/doctors/${doctorId}`, { 
          method: 'DELETE',
          headers 
        });
        
        if (response.status === 401) {
          await supabase.auth.signOut();
          window.location.href = '/login';
          return;
        }
        
        if (!response.ok) throw new Error(await response.text());
        alert("Dokter berhasil dihapus.");
        fetchDoctors(); // Refresh data
    } catch (error) {
        console.error("Error:", error);
        alert((error as Error).message);
    }
  };

  // Logika Filter
  const filteredDoctors = doctorsData.filter((doctor) => {
    const matchesSearch =
      doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(doctor.id).toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || doctor.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesSpecialization =
      specializationFilter === "all" ||
      doctor.specialization.toLowerCase() === specializationFilter.toLowerCase();
    return matchesSearch && matchesStatus && matchesSpecialization;
  });

  // Fungsi utilitas
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Aktif": return "bg-green-100 text-green-800 border-green-200";
      case "Cuti": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getInitials = (name: string) => {
    return name.split(" ").map((n) => n[0]).join("").toUpperCase();
  };

  // Fungsi Kontrol Modal
  const openAddModal = () => {
    setFormData({
      name: "", specialization: "", license_number: "", phone: "", email: "", status: "Aktif", experience: "",
    });
    setIsAddModalOpen(true);
  };
  const closeAddModal = () => setIsAddModalOpen(false);

  const openEditModal = (doctor: Doctor) => {
    setEditingDoctor(doctor);
    setFormData({
      name: doctor.name,
      specialization: doctor.specialization,
      license_number: doctor.license_number,
      phone: doctor.phone,
      email: doctor.email,
      status: doctor.status,
      experience: String(doctor.experience),
    });
    setIsEditModalOpen(true);
  };
  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditingDoctor(null);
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Manajemen Dokter</h1>
          <p className="text-muted-foreground">Kelola data dokter dan jadwal praktik</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline"><Printer className="w-4 h-4 mr-2" />Cetak</Button>
          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild><Button onClick={openAddModal}><Plus className="w-4 h-4 mr-2" />Tambah Dokter</Button></DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Tambah Dokter Baru</DialogTitle>
                <DialogDescription>Masukkan informasi lengkap dokter baru</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4 py-4">
                <div className="space-y-2"><Label htmlFor="name">Nama Lengkap</Label><Input id="name" value={formData.name} onChange={handleInputChange} placeholder="Dr. Nama Lengkap"/></div>
                
                <div className="space-y-2">
                  <Label htmlFor="specialization">Spesialisasi</Label>
                  <Select value={formData.specialization} onValueChange={(value) => handleSelectChange("specialization", value)}>
                    <SelectTrigger><SelectValue placeholder="Pilih spesialisasi"/></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Radiologi">Radiologi</SelectItem>
                      <SelectItem value="Patologi">Patologi</SelectItem>
                      <SelectItem value="Dokter Umum">Dokter Umum</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2"><Label htmlFor="license_number">Nomor Lisensi Spesialisasi</Label><Input id="license_number" value={formData.license_number} onChange={handleInputChange} placeholder="12345678"/></div>
                <div className="space-y-2"><Label htmlFor="phone">Nomor Telepon</Label><Input id="phone" value={formData.phone} onChange={handleInputChange} placeholder="081234567890"/></div>
                <div className="col-span-2 space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="dokter@radiocare.com"/></div>
                <div className="space-y-2"><Label htmlFor="experience">Pengalaman (tahun)</Label><Input id="experience" type="number" value={formData.experience} onChange={handleInputChange} placeholder="5"/></div>
                <div className="space-y-2"><Label htmlFor="status">Status</Label>
                  <Select value={formData.status} onValueChange={(value) => handleSelectChange("status", value)}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Aktif">Aktif</SelectItem>
                      <SelectItem value="Cuti">Cuti</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={closeAddModal}>Batal</Button>
                <Button onClick={handleSubmit}>Simpan Dokter</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Cari nama, ID, atau spesialisasi..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10"/>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Filter status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="Aktif">Aktif</SelectItem>
                <SelectItem value="Cuti">Cuti</SelectItem>
              </SelectContent>
            </Select>
            <Select value={specializationFilter} onValueChange={setSpecializationFilter}>
              <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Filter spesialisasi" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Spesialisasi</SelectItem>
                <SelectItem value="Radiologi">Radiologi</SelectItem>
                <SelectItem value="Patologi">Patologi</SelectItem>
                <SelectItem value="Dokter Umum">Dokter Umum</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Doctors Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Dokter</CardTitle>
          <CardDescription>Total {filteredDoctors.length} dokter ditemukan</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dokter</TableHead>
                <TableHead>Spesialisasi</TableHead>
                <TableHead>STR</TableHead>
                <TableHead>Kontak</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDoctors.map((doctor) => (
                <TableRow key={doctor.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar><AvatarImage src={doctor.avatar} alt={doctor.name} /><AvatarFallback>{getInitials(doctor.name)}</AvatarFallback></Avatar>
                      <div>
                        <div className="font-medium">{doctor.name}</div>
                        <div className="text-sm text-muted-foreground">{doctor.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{doctor.specialization}</TableCell>
                  <TableCell className="font-mono text-sm">{doctor.license_number}</TableCell>
                  <TableCell><div className="flex items-center"><Phone className="w-3 h-3 mr-1"/>{doctor.phone}</div></TableCell>
                  <TableCell><Badge className={getStatusColor(doctor.status)}>{doctor.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => setSelectedDoctor(doctor)}><Eye className="mr-2 h-4 w-4"/>Lihat Detail</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEditModal(doctor)}><Edit className="mr-2 h-4 w-4"/>Edit</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600 focus:text-red-500" onClick={() => handleDelete(doctor.id)}><Trash2 className="mr-2 h-4 w-4"/>Hapus</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Doctor Detail Modal */}
      {selectedDoctor && (
        <Dialog open={!!selectedDoctor} onOpenChange={() => setSelectedDoctor(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Detail Dokter</DialogTitle>
            </DialogHeader>
            <div className="py-4 space-y-4">
                <div className="flex flex-col items-center gap-4">
                  <Avatar className="w-24 h-24"><AvatarImage src={selectedDoctor.avatar} alt={selectedDoctor.name} /><AvatarFallback className="text-3xl">{getInitials(selectedDoctor.name)}</AvatarFallback></Avatar>
                  <div>
                    <h3 className="font-semibold text-xl text-center">{selectedDoctor.name}</h3>
                    <p className="text-muted-foreground text-center">{selectedDoctor.specialization}</p>
                    <div className="text-center mt-2"><Badge className={getStatusColor(selectedDoctor.status)}>{selectedDoctor.status}</Badge></div>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">ID Dokter:</span><span>{String(selectedDoctor.id)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Nomor STR:</span><span className="font-mono">{selectedDoctor.license_number}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Pengalaman:</span><span>{selectedDoctor.experience} tahun</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Telepon:</span><span>{selectedDoctor.phone}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Email:</span><span>{selectedDoctor.email}</span></div>
                </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Doctor Modal */}
       {editingDoctor && (
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Edit Data Dokter: {editingDoctor.name}</DialogTitle>
                <DialogDescription>Perbarui informasi dokter di bawah ini.</DialogDescription>
              </DialogHeader>
               <div className="grid grid-cols-2 gap-4 py-4">
                <div className="space-y-2"><Label htmlFor="name">Nama Lengkap</Label><Input id="name" value={formData.name} onChange={handleInputChange}/></div>
                
                <div className="space-y-2">
                  <Label htmlFor="specialization">Spesialisasi</Label>
                   <Select value={formData.specialization} onValueChange={(value) => handleSelectChange("specialization", value)}>
                    <SelectTrigger><SelectValue placeholder="Pilih spesialisasi"/></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Radiologi">Radiologi</SelectItem>
                      <SelectItem value="Patologi">Patologi</SelectItem>
                      <SelectItem value="Dokter Umum">Dokter Umum</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2"><Label htmlFor="license_number">Nomor STR</Label><Input id="license_number" value={formData.license_number} onChange={handleInputChange}/></div>
                <div className="space-y-2"><Label htmlFor="phone">Nomor Telepon</Label><Input id="phone" value={formData.phone} onChange={handleInputChange}/></div>
                <div className="col-span-2 space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={formData.email} onChange={handleInputChange}/></div>
                <div className="space-y-2"><Label htmlFor="experience">Pengalaman (tahun)</Label><Input id="experience" type="number" value={formData.experience} onChange={handleInputChange}/></div>
                <div className="space-y-2"><Label htmlFor="status">Status</Label>
                  <Select value={formData.status} onValueChange={(value) => handleSelectChange("status", value)}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Aktif">Aktif</SelectItem>
                      <SelectItem value="Cuti">Cuti</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={closeEditModal}>Batal</Button>
                <Button onClick={handleUpdate}>Simpan Perubahan</Button>
              </div>
            </DialogContent>
        </Dialog>
      )}
    </div>
  );
}