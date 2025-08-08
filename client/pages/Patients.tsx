import { useState, useRef } from "react";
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
  Filter,
  Plus,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Download,
  Calendar,
  User,
  Phone,
  MapPin,
  Printer,
  Upload,
  Camera,
  X,
  FileImage,
} from "lucide-react";

// Sample patient data
const patientsData = [
  {
    id: "P001",
    name: "Ahmad Sukarno",
    age: 45,
    gender: "Laki-laki",
    phone: "081234567890",
    address: "Jl. Merdeka No. 17, Jakarta",
    lastVisit: "2024-01-15",
    status: "Aktif",
    examinations: ["Rontgen Dada", "Lab Darah"],
    photo: "/patient-photos/p001.jpg",
  },
  {
    id: "P002",
    name: "Siti Nurhaliza",
    age: 32,
    gender: "Perempuan",
    phone: "081234567891",
    address: "Jl. Sudirman No. 25, Jakarta",
    lastVisit: "2024-01-14",
    status: "Selesai",
    examinations: ["CT Scan", "Lab Urine"],
    photo: "/patient-photos/p002.jpg",
  },
  {
    id: "P003",
    name: "Muhammad Ali",
    age: 28,
    gender: "Laki-laki",
    phone: "081234567892",
    address: "Jl. Thamrin No. 8, Jakarta",
    lastVisit: "2024-01-13",
    status: "Menunggu",
    examinations: ["MRI"],
    photo: null,
  },
  {
    id: "P004",
    name: "Dewi Sartika",
    age: 56,
    gender: "Perempuan",
    phone: "081234567893",
    address: "Jl. Gatot Subroto No. 12, Jakarta",
    lastVisit: "2024-01-12",
    status: "Aktif",
    examinations: ["Rontgen Tulang", "Lab Darah"],
    photo: "/patient-photos/p004.jpg",
  },
];

export default function Patients() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [patientImage, setPatientImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredPatients = patientsData.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.phone.includes(searchTerm);
    const matchesStatus =
      statusFilter === "all" || patient.status.toLowerCase() === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Aktif":
        return "bg-green-100 text-green-800 border-green-200";
      case "Selesai":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Menunggu":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const printPatientList = () => {
    window.print();
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPatientImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setPatientImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const resetModal = () => {
    setIsAddModalOpen(false);
    setPatientImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Manajemen Pasien
          </h1>
          <p className="text-muted-foreground">
            Kelola data pasien dan riwayat pemeriksaan
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={printPatientList}>
            <Printer className="w-4 h-4 mr-2" />
            Cetak
          </Button>
          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Tambah Pasien
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Tambah Pasien Baru</DialogTitle>
                <DialogDescription>
                  Masukkan informasi lengkap pasien baru
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Lengkap</Label>
                  <Input id="name" placeholder="Masukkan nama lengkap" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Usia</Label>
                  <Input id="age" type="number" placeholder="Masukkan usia" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Jenis Kelamin</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih jenis kelamin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="laki-laki">Laki-laki</SelectItem>
                      <SelectItem value="perempuan">Perempuan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Nomor Telepon</Label>
                  <Input id="phone" placeholder="Masukkan nomor telepon" />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="address">Alamat</Label>
                  <Textarea
                    id="address"
                    placeholder="Masukkan alamat lengkap"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="insurance">Asuransi</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih jenis asuransi" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bpjs">BPJS</SelectItem>
                      <SelectItem value="swasta">Asuransi Swasta</SelectItem>
                      <SelectItem value="umum">Umum</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergency-contact">Kontak Darurat</Label>
                  <Input
                    id="emergency-contact"
                    placeholder="Nomor kontak darurat"
                  />
                </div>

                {/* Image Upload Section */}
                <div className="col-span-2 space-y-2">
                  <Label>Foto Pasien</Label>
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4">
                    {imagePreview ? (
                      <div className="space-y-4">
                        <div className="relative mx-auto w-32 h-32">
                          <img
                            src={imagePreview}
                            alt="Preview foto pasien"
                            className="w-full h-full object-cover rounded-lg border"
                          />
                          <Button
                            variant="destructive"
                            size="sm"
                            className="absolute -top-2 -right-2 w-6 h-6 p-0"
                            onClick={removeImage}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-medium">
                            {patientImage?.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {patientImage
                              ? (patientImage.size / (1024 * 1024)).toFixed(2)
                              : 0}{" "}
                            MB
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6">
                        <Camera className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                        <p className="text-sm font-medium mb-1">
                          Upload Foto Pasien
                        </p>
                        <p className="text-xs text-muted-foreground mb-3">
                          Untuk keperluan identifikasi dan cetak kartu pasien
                        </p>
                        <p className="text-xs text-muted-foreground mb-4">
                          Format: JPG, PNG (Maks. 5MB)
                        </p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/jpg"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          Pilih Foto
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={resetModal}>
                  Batal
                </Button>
                <Button onClick={resetModal}>Simpan Pasien</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter & Pencarian</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Cari berdasarkan nama, ID, atau nomor telepon..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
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

      {/* Patients Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Pasien</CardTitle>
          <CardDescription>
            Total {filteredPatients.length} pasien ditemukan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID Pasien</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Usia</TableHead>
                <TableHead>Jenis Kelamin</TableHead>
                <TableHead>Kontak</TableHead>
                <TableHead>Kunjungan Terakhir</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPatients.map((patient) => (
                <TableRow key={patient.id}>
                  <TableCell className="font-medium">{patient.id}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{patient.name}</div>
                      <div className="text-sm text-muted-foreground flex items-center">
                        <MapPin className="w-3 h-3 mr-1" />
                        {patient.address.split(",")[0]}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{patient.age}</TableCell>
                  <TableCell>{patient.gender}</TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Phone className="w-3 h-3 mr-1" />
                      {patient.phone}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {new Date(patient.lastVisit).toLocaleDateString("id-ID")}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(patient.status)}>
                      {patient.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                        <DropdownMenuItem
                          onClick={() => setSelectedPatient(patient)}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          Lihat Detail
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Download className="mr-2 h-4 w-4" />
                          Unduh Riwayat
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Hapus
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Patient Detail Modal */}
      {selectedPatient && (
        <Dialog
          open={!!selectedPatient}
          onOpenChange={() => setSelectedPatient(null)}
        >
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Detail Pasien: {selectedPatient.name}</DialogTitle>
              <DialogDescription>
                Informasi lengkap dan riwayat pemeriksaan pasien
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-3 gap-6 py-4">
              <div className="space-y-4">
                {/* Patient Photo */}
                <div>
                  <h3 className="font-semibold mb-2">Foto Pasien</h3>
                  <div className="w-full">
                    {selectedPatient.photo ? (
                      <div className="relative">
                        <img
                          src={selectedPatient.photo}
                          alt={`Foto ${selectedPatient.name}`}
                          className="w-full aspect-square object-cover rounded-lg border"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display =
                              "none";
                            (
                              e.target as HTMLImageElement
                            ).nextElementSibling!.style.display = "flex";
                          }}
                        />
                        <div className="hidden w-full aspect-square bg-muted rounded-lg border items-center justify-center flex-col">
                          <User className="w-12 h-12 text-muted-foreground mb-2" />
                          <p className="text-sm text-muted-foreground">
                            Foto tidak tersedia
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full aspect-square bg-muted rounded-lg border flex items-center justify-center flex-col">
                        <User className="w-12 h-12 text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">
                          Foto tidak tersedia
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Informasi Pribadi</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">ID Pasien:</span>
                      <span>{selectedPatient.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Usia:</span>
                      <span>{selectedPatient.age} tahun</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Jenis Kelamin:
                      </span>
                      <span>{selectedPatient.gender}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Telepon:</span>
                      <span>{selectedPatient.phone}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Alamat</h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedPatient.address}
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Riwayat Pemeriksaan</h3>
                  <div className="space-y-2">
                    {selectedPatient.examinations.map(
                      (exam: string, index: number) => (
                        <Badge key={index} variant="outline" className="mr-2">
                          {exam}
                        </Badge>
                      ),
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Status</h3>
                  <Badge className={getStatusColor(selectedPatient.status)}>
                    {selectedPatient.status}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setSelectedPatient(null)}
              >
                Tutup
              </Button>
              <Button>Edit Pasien</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
