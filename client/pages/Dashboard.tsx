import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Users,
  UserCheck,
  Camera,
  FlaskConical,
  TrendingUp,
  TrendingDown,
  Clock,
  Calendar,
  FileText,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";

// Sample data for charts
const dailyPatientsData = [
  { name: "Sen", pasien: 24, rontgen: 18, lab: 15 },
  { name: "Sel", pasien: 32, rontgen: 25, lab: 22 },
  { name: "Rab", pasien: 28, rontgen: 20, lab: 18 },
  { name: "Kam", pasien: 35, rontgen: 28, lab: 25 },
  { name: "Jum", pasien: 42, rontgen: 32, lab: 28 },
  { name: "Sab", pasien: 18, rontgen: 12, lab: 10 },
  { name: "Min", pasien: 15, rontgen: 8, lab: 6 },
];

const monthlyTrendsData = [
  { month: "Jan", total: 245 },
  { month: "Feb", total: 289 },
  { month: "Mar", total: 312 },
  { month: "Apr", total: 298 },
  { month: "Mei", total: 356 },
  { month: "Jun", total: 425 },
];

const departmentData = [
  { name: "Rontgen", value: 45, color: "#3b82f6" },
  { name: "Lab", value: 35, color: "#10b981" },
  { name: "Konsultasi", value: 20, color: "#f59e0b" },
];

const recentActivities = [
  {
    id: 1,
    type: "rontgen",
    patient: "Ahmad Sukarno",
    doctor: "Dr. Sari Indah",
    time: "10:30",
    status: "completed",
  },
  {
    id: 2,
    type: "lab",
    patient: "Siti Nurhaliza",
    doctor: "Dr. Budi Santoso",
    time: "11:15",
    status: "in-progress",
  },
  {
    id: 3,
    type: "rontgen",
    patient: "Muhammad Ali",
    doctor: "Dr. Andi Pratama",
    time: "12:00",
    status: "pending",
  },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Dashboard Radiologi
          </h1>
          <p className="text-muted-foreground">
            Selamat datang di sistem manajemen radiologi
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString("id-ID", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Pasien Hari Ini
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">42</div>
            <div className="flex items-center text-sm text-muted-foreground">
              <TrendingUp className="w-4 h-4 mr-1 text-green-500" />
              +12% dari kemarin
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pemeriksaan Rontgen
            </CardTitle>
            <Camera className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">32</div>
            <div className="flex items-center text-sm text-muted-foreground">
              <TrendingUp className="w-4 h-4 mr-1 text-green-500" />
              +8% dari kemarin
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Tes Laboratorium
            </CardTitle>
            <FlaskConical className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">28</div>
            <div className="flex items-center text-sm text-muted-foreground">
              <TrendingDown className="w-4 h-4 mr-1 text-red-500" />
              -5% dari kemarin
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dokter Aktif</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <div className="flex items-center text-sm text-muted-foreground">
              <Clock className="w-4 h-4 mr-1" />3 sedang bertugas
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Patients Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Pasien Mingguan</CardTitle>
            <CardDescription>
              Jumlah pasien per departemen dalam 7 hari terakhir
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyPatientsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="pasien" fill="#3b82f6" name="Total Pasien" />
                <Bar dataKey="rontgen" fill="#10b981" name="Rontgen" />
                <Bar dataKey="lab" fill="#f59e0b" name="Lab" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Tren Bulanan</CardTitle>
            <CardDescription>
              Total pemeriksaan dalam 6 bulan terakhir
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrendsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: "#3b82f6" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Department Distribution and Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Distribusi Departemen</CardTitle>
            <CardDescription>Persentase pemeriksaan hari ini</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={departmentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {departmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-4">
              {departmentData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm">{item.name}</span>
                  </div>
                  <span className="text-sm font-medium">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Aktivitas Terbaru</CardTitle>
            <CardDescription>
              Pemeriksaan yang sedang berlangsung
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-10 h-10 bg-muted rounded-full">
                      {activity.type === "rontgen" ? (
                        <Camera className="w-5 h-5" />
                      ) : (
                        <FlaskConical className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{activity.patient}</p>
                      <p className="text-sm text-muted-foreground">
                        {activity.doctor} • {activity.time}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      activity.status === "completed"
                        ? "default"
                        : activity.status === "in-progress"
                          ? "secondary"
                          : "outline"
                    }
                    className="flex items-center gap-1"
                  >
                    {activity.status === "completed" && (
                      <CheckCircle className="w-3 h-3" />
                    )}
                    {activity.status === "in-progress" && (
                      <Clock className="w-3 h-3" />
                    )}
                    {activity.status === "pending" && (
                      <AlertTriangle className="w-3 h-3" />
                    )}
                    {activity.status === "completed"
                      ? "Selesai"
                      : activity.status === "in-progress"
                        ? "Berlangsung"
                        : "Menunggu"}
                  </Badge>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4">
              <FileText className="w-4 h-4 mr-2" />
              Lihat Semua Aktivitas
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
