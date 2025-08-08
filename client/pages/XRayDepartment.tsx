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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Plus,
  Upload,
  Camera,
  Image,
  Download,
  Eye,
  Edit,
  Trash2,
  FileImage,
  Calendar,
  User,
  MoreHorizontal,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Printer,
  Share,
  Maximize2,
} from "lucide-react";

// Sample X-ray data
const xrayData = [
  {
    id: "XR001",
    patientId: "P001",
    patientName: "Ahmad Sukarno",
    type: "Rontgen Dada",
    date: "2024-01-15",
    doctor: "Dr. Sari Indah",
    status: "Selesai",
    images: [
      {
        id: 1,
        name: "dada-frontal.jpg",
        size: "2.3 MB",
        url: "/xray-samples/chest-frontal.jpg",
      },
      {
        id: 2,
        name: "dada-lateral.jpg",
        size: "2.1 MB",
        url: "/xray-samples/chest-lateral.jpg",
      },
    ],
    notes:
      "Hasil rontgen menunjukkan kondisi paru-paru normal, tidak ada tanda-tanda kelainan yang signifikan.",
  },
  {
    id: "XR002",
    patientId: "P002",
    patientName: "Siti Nurhaliza",
    type: "CT Scan",
    date: "2024-01-14",
    doctor: "Dr. Maya Kusuma",
    status: "Dalam Proses",
    images: [
      {
        id: 3,
        name: "ct-scan-kepala.dcm",
        size: "15.2 MB",
        url: "/xray-samples/ct-head.jpg",
      },
    ],
    notes:
      "Pemeriksaan CT Scan kepala untuk evaluasi keluhan sakit kepala kronik.",
  },
  {
    id: "XR003",
    patientId: "P003",
    patientName: "Muhammad Ali",
    type: "MRI",
    date: "2024-01-13",
    doctor: "Dr. Sari Indah",
    status: "Menunggu",
    images: [],
    notes: "Jadwal MRI untuk pemeriksaan tulang belakang.",
  },
];

export default function XRayDepartment() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedXray, setSelectedXray] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<any>(null);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredXrays = xrayData.filter((xray) => {
    const matchesSearch =
      xray.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      xray.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      xray.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      xray.status.toLowerCase().replace(" ", "-") === statusFilter;
    const matchesType =
      typeFilter === "all" || xray.type.toLowerCase().includes(typeFilter);
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Selesai":
        return "bg-green-100 text-green-800 border-green-200";
      case "Dalam Proses":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Menunggu":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setUploadFiles(files);
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const files = Array.from(event.dataTransfer.files);
    setUploadFiles(files);
  };

  const removeFile = (index: number) => {
    setUploadFiles(uploadFiles.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Bagian Rontgen</h1>
          <p className="text-muted-foreground">
            Kelola pemeriksaan radiologi dan penyimpanan gambar
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Printer className="w-4 h-4 mr-2" />
            Cetak
          </Button>
          <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Tambah Pemeriksaan
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>Tambah Pemeriksaan Rontgen</DialogTitle>
                <DialogDescription>
                  Masukkan informasi pemeriksaan dan upload gambar hasil rontgen
                </DialogDescription>
              </DialogHeader>
              <Tabs defaultValue="info" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="info">Informasi Pemeriksaan</TabsTrigger>
                  <TabsTrigger value="images">Upload Gambar</TabsTrigger>
                </TabsList>
                <TabsContent value="info" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="patient-select">Pasien</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih pasien" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="P001">
                            P001 - Ahmad Sukarno
                          </SelectItem>
                          <SelectItem value="P002">
                            P002 - Siti Nurhaliza
                          </SelectItem>
                          <SelectItem value="P003">
                            P003 - Muhammad Ali
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="xray-type">Jenis Pemeriksaan</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih jenis pemeriksaan" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="rontgen-dada">
                            Rontgen Dada
                          </SelectItem>
                          <SelectItem value="rontgen-tulang">
                            Rontgen Tulang
                          </SelectItem>
                          <SelectItem value="ct-scan">CT Scan</SelectItem>
                          <SelectItem value="mri">MRI</SelectItem>
                          <SelectItem value="mammografi">Mammografi</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="doctor-select">Dokter</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih dokter" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DR001">Dr. Sari Indah</SelectItem>
                          <SelectItem value="DR004">Dr. Maya Kusuma</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="exam-date">Tanggal Pemeriksaan</Label>
                      <Input id="exam-date" type="date" />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label htmlFor="exam-notes">Catatan Pemeriksaan</Label>
                      <Textarea
                        id="exam-notes"
                        placeholder="Masukkan catatan atau temuan pemeriksaan..."
                        rows={4}
                      />
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="images" className="space-y-4">
                  <div
                    className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    <FileImage className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-lg font-medium mb-2">
                      Drag & drop gambar atau klik untuk upload
                    </p>
                    <p className="text-sm text-muted-foreground mb-4">
                      Mendukung format JPG, PNG, DICOM (maks. 50MB per file)
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.dcm,.dicom"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <Button onClick={() => fileInputRef.current?.click()}>
                      <Upload className="w-4 h-4 mr-2" />
                      Pilih File
                    </Button>
                  </div>

                  {uploadFiles.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="font-medium">File yang akan diupload:</h3>
                      {uploadFiles.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-muted rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <FileImage className="w-5 h-5" />
                            <div>
                              <p className="text-sm font-medium">{file.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {(file.size / (1024 * 1024)).toFixed(2)} MB
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFile(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsUploadModalOpen(false)}
                >
                  Batal
                </Button>
                <Button onClick={() => setIsUploadModalOpen(false)}>
                  Simpan Pemeriksaan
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
            <CardTitle className="text-sm font-medium">
              Total Pemeriksaan
            </CardTitle>
            <Camera className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{xrayData.length}</div>
            <p className="text-xs text-muted-foreground">
              {xrayData.filter((x) => x.status === "Selesai").length} selesai
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Gambar Tersimpan
            </CardTitle>
            <Image className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {xrayData.reduce((sum, xray) => sum + xray.images.length, 0)}
            </div>
            <p className="text-xs text-muted-foreground">File radiologi</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dalam Proses</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {xrayData.filter((x) => x.status === "Dalam Proses").length}
            </div>
            <p className="text-xs text-muted-foreground">Pemeriksaan aktif</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Menunggu</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {xrayData.filter((x) => x.status === "Menunggu").length}
            </div>
            <p className="text-xs text-muted-foreground">Antrian pemeriksaan</p>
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
                placeholder="Cari berdasarkan nama pasien, ID, atau jenis pemeriksaan..."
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
                <SelectItem value="selesai">Selesai</SelectItem>
                <SelectItem value="dalam-proses">Dalam Proses</SelectItem>
                <SelectItem value="menunggu">Menunggu</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter jenis" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Jenis</SelectItem>
                <SelectItem value="rontgen">Rontgen</SelectItem>
                <SelectItem value="ct">CT Scan</SelectItem>
                <SelectItem value="mri">MRI</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* X-ray Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Pemeriksaan Rontgen</CardTitle>
          <CardDescription>
            Total {filteredXrays.length} pemeriksaan ditemukan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID Pemeriksaan</TableHead>
                <TableHead>Pasien</TableHead>
                <TableHead>Jenis</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead>Dokter</TableHead>
                <TableHead>Gambar</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredXrays.map((xray) => (
                <TableRow key={xray.id}>
                  <TableCell className="font-medium">{xray.id}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{xray.patientName}</div>
                      <div className="text-sm text-muted-foreground">
                        {xray.patientId}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{xray.type}</TableCell>
                  <TableCell>
                    {new Date(xray.date).toLocaleDateString("id-ID")}
                  </TableCell>
                  <TableCell>{xray.doctor}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileImage className="w-4 h-4" />
                      {xray.images.length} gambar
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(xray.status)}>
                      {xray.status}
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
                        <DropdownMenuItem onClick={() => setSelectedXray(xray)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Lihat Detail
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Download className="mr-2 h-4 w-4" />
                          Download Gambar
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Share className="mr-2 h-4 w-4" />
                          Bagikan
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

      {/* X-ray Detail Modal */}
      {selectedXray && (
        <Dialog
          open={!!selectedXray}
          onOpenChange={() => setSelectedXray(null)}
        >
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Detail Pemeriksaan: {selectedXray.id}</DialogTitle>
              <DialogDescription>
                {selectedXray.patientName} - {selectedXray.type}
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 py-4">
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Informasi Pemeriksaan</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        ID Pemeriksaan:
                      </span>
                      <span>{selectedXray.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Pasien:</span>
                      <span>
                        {selectedXray.patientName} ({selectedXray.patientId})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Jenis:</span>
                      <span>{selectedXray.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tanggal:</span>
                      <span>
                        {new Date(selectedXray.date).toLocaleDateString(
                          "id-ID",
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Dokter:</span>
                      <span>{selectedXray.doctor}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge className={getStatusColor(selectedXray.status)}>
                        {selectedXray.status}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Catatan</h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedXray.notes}
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">
                    Gambar Radiologi ({selectedXray.images.length})
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedXray.images.map((image: any) => (
                      <div
                        key={image.id}
                        className="border rounded-lg p-2 hover:bg-muted cursor-pointer"
                        onClick={() => setSelectedImage(image)}
                      >
                        <div className="aspect-square bg-muted rounded flex items-center justify-center mb-2">
                          <FileImage className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <p className="text-xs font-medium truncate">
                          {image.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {image.size}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-between">
              <div className="flex gap-2">
                <Button variant="outline">
                  <Download className="w-4 h-4 mr-2" />
                  Download Semua
                </Button>
                <Button variant="outline">
                  <Printer className="w-4 h-4 mr-2" />
                  Cetak Laporan
                </Button>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setSelectedXray(null)}>
                  Tutup
                </Button>
                <Button>Edit Pemeriksaan</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Image Viewer Modal */}
      {selectedImage && (
        <Dialog
          open={!!selectedImage}
          onOpenChange={() => setSelectedImage(null)}
        >
          <DialogContent className="max-w-4xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                {selectedImage.name}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <ZoomOut className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <RotateCw className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Maximize2 className="w-4 h-4" />
                  </Button>
                </div>
              </DialogTitle>
            </DialogHeader>
            <div className="flex justify-center items-center min-h-96 bg-muted rounded-lg">
              <div className="text-center">
                <FileImage className="w-24 h-24 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium">Pratinjau Gambar</p>
                <p className="text-sm text-muted-foreground">
                  {selectedImage.name} - {selectedImage.size}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
              <Button variant="outline" onClick={() => setSelectedImage(null)}>
                Tutup
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
