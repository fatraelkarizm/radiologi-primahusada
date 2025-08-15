import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Calendar,
  Users,
  UserCheck,
  FlaskConical,
  Camera,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  AlertTriangle,
  Activity,
  FileText,
  Eye,
  Plus,
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from "recharts";

// Types
type DashboardStats = {
  totalPatients: number;
  totalDoctors: number;
  totalLabTests: number;
  totalXrayExams: number;
  todayPatients: number;
  pendingLabTests: number;
  completedLabTests: number;
  pendingXrays: number;
  completedXrays: number;
};

type RecentActivity = {
  id: string;
  type: 'patient' | 'lab' | 'xray';
  title: string;
  description: string;
  time: string;
  status: string;
};

type ChartData = {
  name: string;
  value: number;
  patients?: number;
  labs?: number;
  xrays?: number;
};

type PatientsByGender = {
  gender: string;
  count: number;
  percentage: number;
};

export default function Dashboard() {
  // --- Authentication State ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // Dashboard Data States
  const [stats, setStats] = useState<DashboardStats>({
    totalPatients: 0,
    totalDoctors: 0,
    totalLabTests: 0,
    totalXrayExams: 0,
    todayPatients: 0,
    pendingLabTests: 0,
    completedLabTests: 0,
    pendingXrays: 0,
    completedXrays: 0,
  });

  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [monthlyData, setMonthlyData] = useState<ChartData[]>([]);
  const [patientsByGender, setPatientsByGender] = useState<PatientsByGender[]>([]);
  const [labTestsByCategory, setLabTestsByCategory] = useState<ChartData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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
      
      if (error || !session?.access_token) {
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

  // Fetch Dashboard Data
  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const headers = await getAuthHeader();

      // Fetch all data concurrently
      const [patientsRes, doctorsRes, labTestsRes, xrayRes] = await Promise.all([
        fetch("/api/patients", { headers }),
        fetch("/api/doctors", { headers }),
        fetch("/api/lab-tests", { headers }),
        fetch("/api/xray", { headers })
      ]);

      if (patientsRes.status === 401 || doctorsRes.status === 401 || 
          labTestsRes.status === 401 || xrayRes.status === 401) {
        await supabase.auth.signOut();
        window.location.href = '/login';
        return;
      }

      const [patients, doctors, labTests, xrayExams] = await Promise.all([
        patientsRes.ok ? patientsRes.json() : [],
        doctorsRes.ok ? doctorsRes.json() : [],
        labTestsRes.ok ? labTestsRes.json() : [],
        xrayRes.ok ? xrayRes.json() : []
      ]);

      // Calculate stats
      const today = new Date().toISOString().split('T')[0];
      const todayPatients = patients.filter((p: any) => 
        p.created_at && p.created_at.split('T')[0] === today
      ).length;

      const pendingLabTests = labTests.filter((lab: any) => 
        lab.status === 'Menunggu Sample' || lab.status === 'Dalam Proses'
      ).length;

      const completedLabTests = labTests.filter((lab: any) => 
        lab.status === 'Selesai'
      ).length;

      const pendingXrays = xrayExams.filter((xray: any) => 
        xray.status === 'Menunggu' || xray.status === 'Dalam Proses'
      ).length;

      const completedXrays = xrayExams.filter((xray: any) => 
        xray.status === 'Selesai'
      ).length;

      setStats({
        totalPatients: patients.length,
        totalDoctors: doctors.length,
        totalLabTests: labTests.length,
        totalXrayExams: xrayExams.length,
        todayPatients,
        pendingLabTests,
        completedLabTests,
        pendingXrays,
        completedXrays,
      });

      // Generate chart data
      generateChartData(patients, labTests, xrayExams);
      generateRecentActivities(patients, labTests, xrayExams);

    } catch (error) {
      console.error('Fetch dashboard data error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Generate Chart Data
  const generateChartData = (patients: any[], labTests: any[], xrayExams: any[]) => {
    // Monthly data for last 6 months
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('id-ID', { month: 'short' });
      const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      const monthPatients = patients.filter((p: any) => 
        p.created_at && p.created_at.startsWith(monthYear)
      ).length;
      
      const monthLabs = labTests.filter((l: any) => 
        l.created_at && l.created_at.startsWith(monthYear)
      ).length;
      
      const monthXrays = xrayExams.filter((x: any) => 
        x.created_at && x.created_at.startsWith(monthYear)
      ).length;

      months.push({
        name: monthName,
        patients: monthPatients,
        labs: monthLabs,
        xrays: monthXrays,
        value: monthPatients + monthLabs + monthXrays
      });
    }
    setMonthlyData(months);

    // Patients by gender
    const genderCount = patients.reduce((acc: any, patient: any) => {
      const gender = patient.gender || 'Tidak Diketahui';
      acc[gender] = (acc[gender] || 0) + 1;
      return acc;
    }, {});

    const genderData = Object.entries(genderCount).map(([gender, count]: [string, any]) => ({
      gender,
      count,
      percentage: Math.round((count / patients.length) * 100)
    }));
    setPatientsByGender(genderData);

    // Lab tests by category
    const categoryCount = labTests.reduce((acc: any, test: any) => {
      const category = test.category || 'Lainnya';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});

    const categoryData = Object.entries(categoryCount).map(([name, value]: [string, any]) => ({
      name,
      value
    }));
    setLabTestsByCategory(categoryData);
  };

  // Generate Recent Activities
  const generateRecentActivities = (patients: any[], labTests: any[], xrayExams: any[]) => {
    const activities: RecentActivity[] = [];

    // Recent patients (last 5)
    const recentPatients = patients
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 3);

    recentPatients.forEach(patient => {
      activities.push({
        id: `patient-${patient.id}`,
        type: 'patient',
        title: `Pasien baru: ${patient.name}`,
        description: `${patient.age} tahun, ${patient.gender}`,
        time: formatTimeAgo(patient.created_at),
        status: patient.status
      });
    });

    // Recent lab tests (last 3)
    const recentLabTests = labTests
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 2);

    recentLabTests.forEach(test => {
      activities.push({
        id: `lab-${test.id}`,
        type: 'lab',
        title: `Tes Lab: ${test.test_type || test.testType}`,
        description: `Pasien: ${test.patient_name || test.patientName}`,
        time: formatTimeAgo(test.created_at),
        status: test.status
      });
    });

    // Recent X-ray exams (last 2)
    const recentXrays = xrayExams
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 2);

    recentXrays.forEach(xray => {
      activities.push({
        id: `xray-${xray.id}`,
        type: 'xray',
        title: `Rontgen: ${xray.examination_type}`,
        description: `Pasien: ${xray.patients?.name || 'N/A'}`,
        time: formatTimeAgo(xray.created_at),
        status: xray.status
      });
    });

    // Sort by time and take last 7
    activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
    setRecentActivities(activities.slice(0, 7));
  };

  // Helper function to format time ago
  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Baru saja';
    if (diffInMinutes < 60) return `${diffInMinutes} menit yang lalu`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} jam yang lalu`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} hari yang lalu`;
    
    return date.toLocaleDateString('id-ID');
  };

  // Load data when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardData();
    }
  }, [isAuthenticated]);

  // Utility functions
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'patient': return <Users className="w-4 h-4" />;
      case 'lab': return <FlaskConical className="w-4 h-4" />;
      case 'xray': return <Camera className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'selesai': return 'bg-green-100 text-green-800 border-green-200';
      case 'aktif': return 'bg-green-100 text-green-800 border-green-200';
      case 'dalam proses': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'menunggu': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'menunggu sample': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Chart colors
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  // Early Returns for Auth States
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Memuat data dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Selamat datang di Sistem Manajemen Radiologi Prima Husada
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <FileText className="w-4 h-4 mr-2" />
            Laporan
          </Button>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Tambah Data
          </Button>
        </div>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pasien</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPatients}</div>
            <p className="text-xs text-muted-foreground">
              +{stats.todayPatients} hari ini
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Dokter</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDoctors}</div>
            <p className="text-xs text-muted-foreground">
              Dokter aktif
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tes Laboratorium</CardTitle>
            <FlaskConical className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalLabTests}</div>
            <p className="text-xs text-muted-foreground">
              {stats.pendingLabTests} menunggu, {stats.completedLabTests} selesai
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pemeriksaan Rontgen</CardTitle>
            <Camera className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalXrayExams}</div>
            <p className="text-xs text-muted-foreground">
              {stats.pendingXrays} menunggu, {stats.completedXrays} selesai
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Trends Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Tren Bulanan</CardTitle>
            <CardDescription>
              Data aktivitas 6 bulan terakhir
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="patients" 
                  stackId="1"
                  stroke="#8884d8" 
                  fill="#8884d8" 
                  name="Pasien"
                />
                <Area 
                  type="monotone" 
                  dataKey="labs" 
                  stackId="1"
                  stroke="#82ca9d" 
                  fill="#82ca9d" 
                  name="Lab Tests"
                />
                <Area 
                  type="monotone" 
                  dataKey="xrays" 
                  stackId="1"
                  stroke="#ffc658" 
                  fill="#ffc658" 
                  name="X-Ray"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle>Aktivitas Terbaru</CardTitle>
            <CardDescription>
              7 aktivitas terakhir
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-center space-x-4">
                  <div className="p-2 bg-muted rounded-full">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {activity.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity.time}
                    </p>
                  </div>
                  <Badge className={getStatusColor(activity.status)} variant="outline">
                    {activity.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Patients by Gender */}
        <Card>
          <CardHeader>
            <CardTitle>Distribusi Pasien</CardTitle>
            <CardDescription>
              Berdasarkan jenis kelamin
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {patientsByGender.map((item, index) => (
                <div key={item.gender} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-sm font-medium">{item.gender}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm">{item.count}</span>
                    <div className="w-20">
                      <Progress value={item.percentage} className="h-2" />
                    </div>
                    <span className="text-xs text-muted-foreground w-8">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Lab Tests by Category */}
        <Card>
          <CardHeader>
            <CardTitle>Tes Lab per Kategori</CardTitle>
            <CardDescription>
              Distribusi jenis pemeriksaan lab
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={labTestsByCategory}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {labTestsByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Efisiensi Lab</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalLabTests > 0 
                ? Math.round((stats.completedLabTests / stats.totalLabTests) * 100)
                : 0}%
            </div>
            <Progress 
              value={stats.totalLabTests > 0 
                ? (stats.completedLabTests / stats.totalLabTests) * 100
                : 0} 
              className="mt-2" 
            />
            <p className="text-xs text-muted-foreground mt-1">
              Tes lab yang telah selesai
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Efisiensi Rontgen</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalXrayExams > 0 
                ? Math.round((stats.completedXrays / stats.totalXrayExams) * 100)
                : 0}%
            </div>
            <Progress 
              value={stats.totalXrayExams > 0 
                ? (stats.completedXrays / stats.totalXrayExams) * 100
                : 0} 
              className="mt-2" 
            />
            <p className="text-xs text-muted-foreground mt-1">
              Pemeriksaan rontgen yang telah selesai
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pasien Hari Ini</CardTitle>
            <Calendar className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.todayPatients}</div>
            <p className="text-xs text-muted-foreground">
              {stats.todayPatients > 0 ? 'Pasien baru terdaftar' : 'Belum ada pasien baru'}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}