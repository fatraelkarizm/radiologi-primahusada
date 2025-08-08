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
  FlaskConical,
  TestTube,
  Microscope,
  Calendar,
  User,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Download,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  Printer,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

// Sample lab test data
const labTestsData = [
  {
    id: "LAB001",
    patientId: "P001",
    patientName: "Ahmad Sukarno",
    testType: "Darah Lengkap",
    category: "Hematologi",
    date: "2024-01-15",
    doctor: "Dr. Budi Santoso",
    status: "Selesai",
    priority: "Normal",
    results: {
      hemoglobin: {
        value: "14.2",
        unit: "g/dL",
        normal: "12.0-16.0",
        status: "normal",
      },
      leukosit: {
        value: "8500",
        unit: "/μL",
        normal: "4000-11000",
        status: "normal",
      },
      trombosit: {
        value: "280000",
        unit: "/μL",
        normal: "150000-450000",
        status: "normal",
      },
      hematokrit: { value: "42", unit: "%", normal: "36-46", status: "normal" },
    },
    notes: "Semua parameter dalam batas normal.",
  },
  {
    id: "LAB002",
    patientId: "P002",
    patientName: "Siti Nurhaliza",
    testType: "Fungsi Ginjal",
    category: "Kimia Klinik",
    date: "2024-01-14",
    doctor: "Dr. Budi Santoso",
    status: "Dalam Proses",
    priority: "Urgent",
    results: {
      kreatinin: {
        value: "1.8",
        unit: "mg/dL",
        normal: "0.6-1.2",
        status: "high",
      },
      urea: { value: "45", unit: "mg/dL", normal: "10-40", status: "high" },
      bun: { value: "21", unit: "mg/dL", normal: "7-18", status: "high" },
    },
    notes: "Perlu evaluasi lebih lanjut untuk fungsi ginjal.",
  },
  {
    id: "LAB003",
    patientId: "P003",
    patientName: "Muhammad Ali",
    testType: "Profil Lipid",
    category: "Kimia Klinik",
    date: "2024-01-13",
    doctor: "Dr. Budi Santoso",
    status: "Menunggu Sample",
    priority: "Normal",
    results: {},
    notes: "Sample belum diterima.",
  },
  {
    id: "LAB004",
    patientId: "P004",
    patientName: "Dewi Sartika",
    testType: "Kultur Urine",
    category: "Mikrobiologi",
    date: "2024-01-12",
    doctor: "Dr. Budi Santoso",
    status: "Selesai",
    priority: "Normal",
    results: {
      bakteri: {
        value: "Negatif",
        unit: "",
        normal: "Negatif",
        status: "normal",
      },
      jamur: {
        value: "Negatif",
        unit: "",
        normal: "Negatif",
        status: "normal",
      },
      sensitivitas: {
        value: "Tidak dilakukan",
        unit: "",
        normal: "-",
        status: "normal",
      },
    },
    notes: "Tidak ditemukan pertumbuhan bakteri patogen.",
  },
];

// Test categories with their common tests
const testCategories = {
  Hematologi: ["Darah Lengkap", "LED", "Morfologi Darah", "Retikulosit"],
  "Kimia Klinik": [
    "Fungsi Ginjal",
    "Profil Lipid",
    "Gula Darah",
    "Fungsi Hati",
    "Elektrolit",
  ],
  Mikrobiologi: [
    "Kultur Urine",
    "Kultur Dahak",
    "Kultur Darah",
    "Test Kepekaan",
  ],
  Serologi: ["HBsAg", "Anti HIV", "VDRL", "Dengue NS1"],
  Urinalisis: ["Urine Lengkap", "Urine Mikroskopis", "Protein Urine"],
};

export default function LabDepartment() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState("");

  const filteredTests = labTestsData.filter((test) => {
    const matchesSearch =
      test.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.testType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      test.status.toLowerCase().replace(" ", "-") === statusFilter;
    const matchesCategory =
      categoryFilter === "all" ||
      test.category.toLowerCase() === categoryFilter;
    const matchesPriority =
      priorityFilter === "all" ||
      test.priority.toLowerCase() === priorityFilter;
    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Selesai":
        return "bg-green-100 text-green-800 border-green-200";
      case "Dalam Proses":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Menunggu Sample":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Urgent":
        return "bg-red-100 text-red-800 border-red-200";
      case "High":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "Normal":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getResultStatus = (status: string) => {
    switch (status) {
      case "high":
        return { icon: TrendingUp, color: "text-red-500" };
      case "low":
        return { icon: TrendingDown, color: "text-blue-500" };
      case "normal":
        return { icon: CheckCircle, color: "text-green-500" };
      default:
        return { icon: Clock, color: "text-gray-500" };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Laboratorium</h1>
          <p className="text-muted-foreground">
            Kelola pemeriksaan laboratorium dan hasil tes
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
                Tambah Tes Lab
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>Tambah Pemeriksaan Laboratorium</DialogTitle>
                <DialogDescription>
                  Masukkan informasi pemeriksaan lab dan hasil tes
                </DialogDescription>
              </DialogHeader>
              <Tabs defaultValue="info" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="info">Informasi Tes</TabsTrigger>
                  <TabsTrigger value="results">Input Hasil</TabsTrigger>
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
                      <Label htmlFor="test-category">Kategori Tes</Label>
                      <Select
                        value={selectedCategory}
                        onValueChange={setSelectedCategory}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih kategori" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.keys(testCategories).map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="test-type">Jenis Tes</Label>
                      <Select disabled={!selectedCategory}>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih jenis tes" />
                        </SelectTrigger>
                        <SelectContent>
                          {selectedCategory &&
                            testCategories[
                              selectedCategory as keyof typeof testCategories
                            ]?.map((test) => (
                              <SelectItem key={test} value={test}>
                                {test}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="priority">Prioritas</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih prioritas" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="urgent">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="doctor-select">Dokter Pengirim</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih dokter" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DR001">Dr. Sari Indah</SelectItem>
                          <SelectItem value="DR002">
                            Dr. Budi Santoso
                          </SelectItem>
                          <SelectItem value="DR003">
                            Dr. Andi Pratama
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="test-date">Tanggal Tes</Label>
                      <Input id="test-date" type="date" />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label htmlFor="test-notes">Catatan Klinis</Label>
                      <Textarea
                        id="test-notes"
                        placeholder="Masukkan informasi klinis yang relevan..."
                        rows={3}
                      />
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="results" className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <AlertTriangle className="w-4 h-4" />
                      Input hasil tes setelah pemeriksaan selesai
                    </div>

                    {/* Dynamic result inputs based on test type */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Parameter</Label>
                        <Input placeholder="Hemoglobin" />
                      </div>
                      <div className="space-y-2">
                        <Label>Hasil</Label>
                        <Input placeholder="14.2" />
                      </div>
                      <div className="space-y-2">
                        <Label>Satuan</Label>
                        <Input placeholder="g/dL" />
                      </div>
                    </div>

                    <Button variant="outline" size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Tambah Parameter
                    </Button>

                    <div className="space-y-2">
                      <Label htmlFor="lab-conclusion">Kesimpulan</Label>
                      <Textarea
                        id="lab-conclusion"
                        placeholder="Masukkan kesimpulan hasil pemeriksaan..."
                        rows={3}
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Batal
                </Button>
                <Button onClick={() => setIsAddModalOpen(false)}>
                  Simpan Tes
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
            <CardTitle className="text-sm font-medium">Total Tes</CardTitle>
            <FlaskConical className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{labTestsData.length}</div>
            <p className="text-xs text-muted-foreground">
              {labTestsData.filter((t) => t.status === "Selesai").length}{" "}
              selesai
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dalam Proses</CardTitle>
            <TestTube className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {labTestsData.filter((t) => t.status === "Dalam Proses").length}
            </div>
            <p className="text-xs text-muted-foreground">Sedang dianalisis</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Menunggu Sample
            </CardTitle>
            <Microscope className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                labTestsData.filter((t) => t.status === "Menunggu Sample")
                  .length
              }
            </div>
            <p className="text-xs text-muted-foreground">
              Sample belum diterima
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Urgent</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {labTestsData.filter((t) => t.priority === "Urgent").length}
            </div>
            <p className="text-xs text-muted-foreground">Prioritas tinggi</p>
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
                placeholder="Cari berdasarkan nama pasien, ID, atau jenis tes..."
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
                <SelectItem value="menunggu-sample">Menunggu Sample</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kategori</SelectItem>
                <SelectItem value="hematologi">Hematologi</SelectItem>
                <SelectItem value="kimia klinik">Kimia Klinik</SelectItem>
                <SelectItem value="mikrobiologi">Mikrobiologi</SelectItem>
                <SelectItem value="serologi">Serologi</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter prioritas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Prioritas</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Lab Tests Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Pemeriksaan Laboratorium</CardTitle>
          <CardDescription>
            Total {filteredTests.length} tes ditemukan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID Tes</TableHead>
                <TableHead>Pasien</TableHead>
                <TableHead>Jenis Tes</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead>Prioritas</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTests.map((test) => (
                <TableRow key={test.id}>
                  <TableCell className="font-medium">{test.id}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{test.patientName}</div>
                      <div className="text-sm text-muted-foreground">
                        {test.patientId}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{test.testType}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{test.category}</Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(test.date).toLocaleDateString("id-ID")}
                  </TableCell>
                  <TableCell>
                    <Badge className={getPriorityColor(test.priority)}>
                      {test.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(test.status)}>
                      {test.status}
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
                        <DropdownMenuItem onClick={() => setSelectedTest(test)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Lihat Hasil
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Download className="mr-2 h-4 w-4" />
                          Download Laporan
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

      {/* Test Results Modal */}
      {selectedTest && (
        <Dialog
          open={!!selectedTest}
          onOpenChange={() => setSelectedTest(null)}
        >
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Hasil Laboratorium: {selectedTest.id}</DialogTitle>
              <DialogDescription>
                {selectedTest.patientName} - {selectedTest.testType}
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 py-4">
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Informasi Tes</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">ID Tes:</span>
                      <span>{selectedTest.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Pasien:</span>
                      <span>
                        {selectedTest.patientName} ({selectedTest.patientId})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Jenis Tes:</span>
                      <span>{selectedTest.testType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Kategori:</span>
                      <Badge variant="outline">{selectedTest.category}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tanggal:</span>
                      <span>
                        {new Date(selectedTest.date).toLocaleDateString(
                          "id-ID",
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Dokter:</span>
                      <span>{selectedTest.doctor}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Prioritas:</span>
                      <Badge
                        className={getPriorityColor(selectedTest.priority)}
                      >
                        {selectedTest.priority}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge className={getStatusColor(selectedTest.status)}>
                        {selectedTest.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Hasil Pemeriksaan</h3>
                  {Object.keys(selectedTest.results).length > 0 ? (
                    <div className="space-y-3">
                      {Object.entries(selectedTest.results).map(
                        ([key, result]: [string, any]) => {
                          const StatusIcon = getResultStatus(
                            result.status,
                          ).icon;
                          const statusColor = getResultStatus(
                            result.status,
                          ).color;

                          return (
                            <div key={key} className="border rounded-lg p-3">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-medium capitalize">
                                  {key}
                                </span>
                                <StatusIcon
                                  className={`w-4 h-4 ${statusColor}`}
                                />
                              </div>
                              <div className="text-sm text-muted-foreground">
                                <div>
                                  Hasil:{" "}
                                  <span className="font-medium">
                                    {result.value} {result.unit}
                                  </span>
                                </div>
                                <div>Normal: {result.normal}</div>
                              </div>
                            </div>
                          );
                        },
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <TestTube className="w-12 h-12 mx-auto mb-2" />
                      <p>Hasil belum tersedia</p>
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Catatan</h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedTest.notes}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex justify-between">
              <div className="flex gap-2">
                <Button variant="outline">
                  <Download className="w-4 h-4 mr-2" />
                  Download Laporan
                </Button>
                <Button variant="outline">
                  <Printer className="w-4 h-4 mr-2" />
                  Cetak Hasil
                </Button>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setSelectedTest(null)}>
                  Tutup
                </Button>
                <Button>Edit Hasil</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
