import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { DashboardSkeleton } from '@/components/ui/dashboard-skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { reportsService, ReportsSummary } from '@/lib/api/reports.service';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  ShoppingCart, 
  Users, 
  Calendar,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { toast } from 'sonner';

const Reports = () => {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<ReportsSummary>({
    todayOrders: 0,
    weekOrders: 0,
    monthOrders: 0,
    totalOrders: 0,
    todayRevenue: 0,
    weekRevenue: 0,
    monthRevenue: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    averageOrderValue: 0,
    paidOrders: 0,
    unpaidOrders: 0,
  });

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
    if (!loading && user && !isAdmin) {
      navigate('/dashboard');
      toast.error('Access denied. Admin only.');
    }
  }, [user, loading, isAdmin, navigate]);

  useEffect(() => {
    if (user && isAdmin) {
      fetchStats();
    }
  }, [user, isAdmin]);

  const fetchStats = async () => {
    try {
      // Fetch all reports data in a single optimized API call
      const summary = await reportsService.getSummary();
      setStats(summary);
    } catch (error) {
      toast.error('Failed to load reports');
    } finally {
      setIsLoading(false);
    }
  };

  if (loading || isLoading) {
    return (
      <DashboardLayout>
        <DashboardSkeleton />
      </DashboardLayout>
    );
  }

  const reportCards = [
    {
      title: "Today's Orders",
      value: stats.todayOrders,
      icon: ShoppingCart,
      color: 'text-info',
      bgColor: 'bg-info/10',
    },
    {
      title: "Today's Revenue",
      value: `₹${stats.todayRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      title: 'Weekly Orders',
      value: stats.weekOrders,
      icon: Calendar,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      title: 'Weekly Revenue',
      value: `₹${stats.weekRevenue.toFixed(2)}`,
      icon: TrendingUp,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      title: 'Monthly Orders',
      value: stats.monthOrders,
      icon: BarChart3,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      title: 'Monthly Revenue',
      value: `₹${stats.monthRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: ShoppingCart,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Total Revenue',
      value: `₹${stats.totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      title: 'Total Customers',
      value: stats.totalCustomers,
      icon: Users,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      title: 'Avg. Order Value',
      value: `₹${stats.averageOrderValue.toFixed(2)}`,
      icon: TrendingUp,
      color: 'text-info',
      bgColor: 'bg-info/10',
    },
    {
      title: 'Paid Orders',
      value: stats.paidOrders,
      icon: ArrowUp,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      title: 'Unpaid Orders',
      value: stats.unpaidOrders,
      icon: ArrowDown,
      color: 'text-destructive',
      bgColor: 'bg-destructive/10',
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reports</h1>
          <p className="text-muted-foreground">Business analytics and insights</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {reportCards.map((card, index) => (
            <Card key={index} className="transition-shadow hover:shadow-md">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${card.bgColor}`}>
                    <card.icon className={`h-6 w-6 ${card.color}`} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{card.title}</p>
                    <p className="text-2xl font-bold">{card.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Summary Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-accent" />
              Business Summary
            </CardTitle>
            <CardDescription>Overview of your laundry business performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="text-center p-6 bg-muted/50 rounded-lg">
                <p className="text-3xl font-bold text-accent">{stats.totalOrders}</p>
                <p className="text-sm text-muted-foreground mt-1">Total Orders Processed</p>
              </div>
              <div className="text-center p-6 bg-success/10 rounded-lg">
                <p className="text-3xl font-bold text-success">₹{stats.totalRevenue.toFixed(2)}</p>
                <p className="text-sm text-muted-foreground mt-1">Total Revenue Generated</p>
              </div>
              <div className="text-center p-6 bg-muted/50 rounded-lg">
                <p className="text-3xl font-bold text-info">{stats.totalCustomers}</p>
                <p className="text-sm text-muted-foreground mt-1">Total Customers Served</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Reports;
