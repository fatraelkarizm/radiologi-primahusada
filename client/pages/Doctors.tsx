import { useState } from "react";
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
  Calendar,
  Clock,
  Stethoscope,
  GraduationCap,
  Printer,
} from "lucide-react";

// Sample doctors data
const doctorsData = [
  {
    id: "DR001",
    name: "Dr. Sari Indah",
    specialization: "Radiologi",
    license: "STR.12345678",
    phone: "081234567890",
    email: "sari.indah@radiocare.com",
    experience: 8,
    status: "Aktif",
    schedule: "Senin - Jumat, 08:00 - 16:00",
    patientsToday: 12,
    avatar: "/avatars/doctor1.jpg",
  },
  {
    id: "DR002",
    name: "Dr. Budi Santoso",
    specialization: "Patologi",
    license: "STR.87654321",
    phone: "081234567891",
    email: "budi.santoso@radiocare.com",
    experience: 12,
    status: "Aktif",
    schedule: "Senin - Sabtu, 07:00 - 15:00",
    patientsToday: 8,
    avatar: "/avatars/doctor2.jpg",
  },
  {
    id: "DR003",
    name: "Dr. Andi Pratama",
    specialization: "Dokter Umum",
    license: "STR.11223344",
    phone: "081234567892",
    email: "andi.pratama@radiocare.com",
    experience: 5,
    status: "Cuti",
    schedule: "Selasa - Sabtu, 09:00 - 17:00",
    patientsToday: 0,
    avatar: "/avatars/doctor3.jpg",
  },
  {
    id: "DR004",
    name: "Dr. Maya Kusuma",
    specialization: "Radiologi",
    license: "STR.44332211",
    phone: "081234567893",
    email: "maya.kusuma@radiocare.com",
    experience: 6,
    status: "Aktif",
    schedule: "Rabu - Minggu, 08:00 - 16:00",
    patientsToday: 15,
    avatar: "/avatars/doctor4.jpg",
  },
];

export default function Doctors() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [specializationFilter, setSpecializationFilter] = useState("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);

  const filteredDoctors = doctorsData.filter((doctor) => {
    const matchesSearch =
      doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || doctor.status.toLowerCase() === statusFilter;
    const matchesSpecialization =
      specializationFilter === "all" ||
      doctor.specialization.toLowerCase() === specializationFilter;
    return matchesSearch && matchesStatus && matchesSpecialization;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Aktif":
        return "bg-green-100 text-green-800 border-green-200";
      case "Cuti":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Tidak Aktif":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Manajemen Dokter
          </h1>
          <p className="text-muted-foreground">
            Kelola data dokter dan jadwal praktik
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Printer className="w-4 h-4 mr-2" />
            Cetak
          </Button>
          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Tambah Dokter
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Tambah Dokter Baru</DialogTitle>
                <DialogDescription>
                  Masukkan informasi lengkap dokter baru
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="doctor-name">Nama Lengkap</Label>
                  <Input id="doctor-name" placeholder="Dr. Nama Lengkap" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specialization">Spesialisasi</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih spesialisasi" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="radiologi">Radiologi</SelectItem>
                      <SelectItem value="patologi">Patologi</SelectItem>
                      <SelectItem value="dokter-umum">Dokter Umum</SelectItem>
                      <SelectItem value="kardiologi">Kardiologi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="license">Nomor STR</Label>
                  <Input id="license" placeholder="STR.12345678" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="doctor-phone">Nomor Telepon</Label>
                  <Input id="doctor-phone" placeholder="081234567890" />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="doctor-email">Email</Label>
                  <Input
                    id="doctor-email"
                    type="email"
                    placeholder="dokter@radiocare.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="experience">Pengalaman (tahun)</Label>
                  <Input id="experience" type="number" placeholder="5" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="aktif">Aktif</SelectItem>
                      <SelectItem value="cuti">Cuti</SelectItem>
                      <SelectItem value="tidak-aktif">Tidak Aktif</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Batal
                </Button>
                <Button onClick={() => setIsAddModalOpen(false)}>
                  Simpan Dokter
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Dokter</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doctorsData.length}</div>
            <p className="text-xs text-muted-foreground">
              {doctorsData.filter((d) => d.status === "Aktif").length} dokter
              aktif
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Bertugas Hari Ini
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {doctorsData.filter((d) => d.status === "Aktif").length}
            </div>
            <p className="text-xs text-muted-foreground">
              Dari {doctorsData.length} total dokter
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pasien Hari Ini
            </CardTitle>
            <Stethoscope className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {doctorsData.reduce(
                (sum, doctor) => sum + doctor.patientsToday,
                0,
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Total pemeriksaan hari ini
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Rata-rata Pengalaman
            </CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(
                doctorsData.reduce(
                  (sum, doctor) => sum + doctor.experience,
                  0,
                ) / doctorsData.length,
              )}
            </div>
            <p className="text-xs text-muted-foreground">tahun pengalaman</p>
          </CardContent>
        </Card>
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
                placeholder="Cari berdasarkan nama, ID, atau spesialisasi..."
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
                <SelectItem value="cuti">Cuti</SelectItem>
                <SelectItem value="tidak aktif">Tidak Aktif</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={specializationFilter}
              onValueChange={setSpecializationFilter}
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter spesialisasi" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Spesialisasi</SelectItem>
                <SelectItem value="radiologi">Radiologi</SelectItem>
                <SelectItem value="patologi">Patologi</SelectItem>
                <SelectItem value="dokter umum">Dokter Umum</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Doctors Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Dokter</CardTitle>
          <CardDescription>
            Total {filteredDoctors.length} dokter ditemukan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dokter</TableHead>
                <TableHead>Spesialisasi</TableHead>
                <TableHead>STR</TableHead>
                <TableHead>Pengalaman</TableHead>
                <TableHead>Pasien Hari Ini</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDoctors.map((doctor) => (
                <TableRow key={doctor.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={doctor.avatar} alt={doctor.name} />
                        <AvatarFallback>
                          {getInitials(doctor.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{doctor.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {doctor.email}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{doctor.specialization}</TableCell>
                  <TableCell className="font-mono text-sm">
                    {doctor.license}
                  </TableCell>
                  <TableCell>{doctor.experience} tahun</TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {doctor.patientsToday} pasien
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(doctor.status)}>
                      {doctor.status}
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
                          onClick={() => setSelectedDoctor(doctor)}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          Lihat Detail
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Calendar className="mr-2 h-4 w-4" />
                          Jadwal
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

      {/* Doctor Detail Modal */}
      {selectedDoctor && (
        <Dialog
          open={!!selectedDoctor}
          onOpenChange={() => setSelectedDoctor(null)}
        >
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Detail Dokter: {selectedDoctor.name}</DialogTitle>
              <DialogDescription>
                Informasi lengkap dan jadwal praktik dokter
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-6 py-4">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage
                      src={selectedDoctor.avatar}
                      alt={selectedDoctor.name}
                    />
                    <AvatarFallback className="text-lg">
                      {getInitials(selectedDoctor.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-lg">
                      {selectedDoctor.name}
                    </h3>
                    <p className="text-muted-foreground">
                      {selectedDoctor.specialization}
                    </p>
                    <Badge className={getStatusColor(selectedDoctor.status)}>
                      {selectedDoctor.status}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">ID Dokter:</span>
                    <span>{selectedDoctor.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">STR:</span>
                    <span className="font-mono">{selectedDoctor.license}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Pengalaman:</span>
                    <span>{selectedDoctor.experience} tahun</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Telepon:</span>
                    <span>{selectedDoctor.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email:</span>
                    <span>{selectedDoctor.email}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Jadwal Praktik</h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedDoctor.schedule}
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Statistik Hari Ini</h3>
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Pasien:</span>
                      <span>{selectedDoctor.patientsToday}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelectedDoctor(null)}>
                Tutup
              </Button>
              <Button>Edit Dokter</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
