import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { StatusBadge } from '@/components/ui/status-badge';
import { TableSkeleton } from '@/components/ui/table-skeleton';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { usePaginatedPayments } from '@/hooks/usePaginatedData';
import { PaymentStatus } from '@/types/database';
import { PaymentsSummary } from '@/lib/api/payments.service';
import { Search, CreditCard, DollarSign, Clock, ChevronLeft, ChevronRight, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useIsMobile } from '@/hooks/use-mobile';
import { generatePaymentReminderLink, openWhatsApp, PaymentReminderData } from '@/lib/whatsapp';

// WhatsApp Icon Component
const WhatsAppIcon = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  </svg>
);

const Payments = () => {
  const { user, loading, isAdmin, isStaff } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(50);

  // Use TanStack Query for data fetching and caching
  const { data, isLoading, isError } = usePaginatedPayments(currentPage, pageSize);

  const stats = data?.stats || {
    totalOrders: 0,
    paidOrders: 0,
    unpaidOrders: 0,
    totalRevenue: 0,
    pendingAmount: 0,
  };
  const recentPayments = useMemo(() => data?.recentPayments || [], [data?.recentPayments]);
  const meta = data?.meta || { page: 1, limit: 50, total: 0, totalPages: 0 };

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
    if (!loading && user && !isAdmin && !isStaff) {
      navigate('/dashboard');
      toast.error('Access denied. Admin or Staff only.');
    }
  }, [user, loading, isAdmin, isStaff, navigate]);

  useEffect(() => {
    if (isError) {
      toast.error('Failed to load payments summary');
    }
  }, [isError]);

  const filteredPayments = recentPayments
    .filter(payment =>
      payment.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.customerName?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(payment => {
      if (filter === 'paid') return payment.paymentStatus === 'paid';
      if (filter === 'unpaid') return payment.paymentStatus === 'unpaid';
      return true;
    });

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= meta.totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleSendPaymentReminder = (payment: PaymentsSummary['recentPayments'][0]) => {
    if (!payment.customerPhone) {
      toast.error('Customer phone number not available');
      return;
    }

    if (payment.paymentStatus === 'paid') {
      toast.info('This order has already been paid');
      return;
    }

    const reminderData: PaymentReminderData = {
      orderNumber: payment.orderNumber,
      customerName: payment.customerName,
      customerPhone: payment.customerPhone,
      totalAmount: Number(payment.totalAmount),
      pendingAmount: Number(payment.totalAmount),
    };

    const whatsappLink = generatePaymentReminderLink(reminderData);
    openWhatsApp(whatsappLink);
    toast.success('Opening WhatsApp...');
  };

  if (loading || isLoading) {
    return (
      <DashboardLayout>
        <TableSkeleton />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Payments</h1>
          <p className="text-muted-foreground">Track and manage order payments</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                  <CreditCard className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold">{stats.totalOrders}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-success/10">
                  <DollarSign className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold">₹{stats.totalRevenue.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-warning/10">
                  <Clock className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pending Amount</p>
                  <p className="text-2xl font-bold">₹{stats.pendingAmount.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-info/10">
                  <CreditCard className="h-6 w-6 text-info" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Paid / Unpaid</p>
                  <p className="text-2xl font-bold">{stats.paidOrders} / {stats.unpaidOrders}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filter} onValueChange={(v: 'all' | 'paid' | 'unpaid') => setFilter(v)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value="paid">Paid Only</SelectItem>
              <SelectItem value="unpaid">Unpaid Only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Orders List */}
        <Card>
          <CardHeader>
            <div className={isMobile ? "space-y-4" : "flex justify-between items-center"}>
              <div>
                <CardTitle>Payment Records</CardTitle>
                <CardDescription>
                  Showing {((meta.page - 1) * meta.limit) + 1} - {Math.min(meta.page * meta.limit, meta.total)} of {meta.total} orders
                </CardDescription>
              </div>
              <div className="flex items-center justify-between gap-2">
                {!isMobile && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(meta.page - 1)}
                    disabled={meta.page === 1 || isLoading}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                )}
                {isMobile && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(meta.page - 1)}
                    disabled={meta.page === 1 || isLoading}
                  >
                    ←
                  </Button>
                )}
                <span className="text-sm text-muted-foreground">
                  Page {meta.page} of {meta.totalPages}
                </span>
                {!isMobile && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(meta.page + 1)}
                    disabled={meta.page === meta.totalPages || isLoading}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
                {isMobile && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(meta.page + 1)}
                    disabled={meta.page === meta.totalPages || isLoading}
                  >
                    →
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {(searchTerm || filter !== 'all') && (
              <div className="mb-4 text-sm text-muted-foreground">
                {filteredPayments.length} filtered from {recentPayments.length} records on this page
              </div>
            )}
            {isMobile ? (
              <div className="space-y-3">
                {isLoading ? (
                  [...Array(5)].map((_, index) => (
                    <Card key={index}>
                      <CardContent className="pt-6">
                        <div className="space-y-3">
                          <div className="h-4 w-32 bg-muted rounded animate-pulse" />
                          <div className="h-3 w-24 bg-muted rounded animate-pulse" />
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : filteredPayments.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No orders found
                  </div>
                ) : (
                  filteredPayments.map((payment) => (
                    <Card key={payment.id}>
                      <CardContent className="pt-6">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                              payment.paymentStatus === 'paid' ? 'bg-success/10' : 'bg-destructive/10'
                            }`}>
                              <CreditCard className={`h-4 w-4 ${
                                payment.paymentStatus === 'paid' ? 'text-success' : 'text-destructive'
                              }`} />
                            </div>
                            <StatusBadge status={payment.paymentStatus as PaymentStatus} />
                          </div>
                          <div>
                            <div className="text-xs text-muted-foreground">Order Number</div>
                            <div className="font-semibold text-base">{payment.orderNumber}</div>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="font-medium text-base truncate">{payment.customerName}</div>
                            <div className="text-sm text-muted-foreground flex items-center gap-1 shrink-0">
                              <Phone className="h-3.5 w-3.5" />
                              {payment.customerPhone}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-muted-foreground">Date & Time</div>
                            <div className="text-sm">{format(new Date(payment.createdAt), 'MMM d, yyyy h:mm a')}</div>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t">
                            <div>
                              <div className="text-sm text-muted-foreground">Amount</div>
                              <div className="font-bold text-lg">₹{Number(payment.totalAmount).toFixed(2)}</div>
                            </div>
                            <div className="flex items-center gap-2">
                              {payment.paymentStatus === 'unpaid' && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleSendPaymentReminder(payment)}
                                  title="Send Payment Reminder"
                                >
                                  <WhatsAppIcon className="h-4 w-4 text-green-600" />
                                </Button>
                              )}
                              {payment.paymentStatus === 'paid' && payment.paymentMode && (
                                <div className="px-3 py-1 bg-secondary rounded-md text-sm font-medium">
                                  {payment.paymentMode.toLowerCase() === 'upi' 
                                    ? 'UPI' 
                                    : payment.paymentMode.charAt(0).toUpperCase() + payment.paymentMode.slice(1)}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            ) : (
            <div className="max-h-[calc(100vh-450px)] overflow-y-auto">
              <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order Number</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment Status</TableHead>
                  <TableHead>Payment Mode</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(5)].map((_, index) => (
                    <TableRow key={index}>
                      <TableCell colSpan={7}>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-muted animate-pulse" />
                          <div className="space-y-2 flex-1">
                            <div className="h-4 w-32 bg-muted rounded animate-pulse" />
                            <div className="h-3 w-24 bg-muted rounded animate-pulse" />
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : filteredPayments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                      No orders found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPayments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-semibold">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                          payment.paymentStatus === 'paid' ? 'bg-success/10' : 'bg-destructive/10'
                        }`}>
                          <CreditCard className={`h-4 w-4 ${
                            payment.paymentStatus === 'paid' ? 'text-success' : 'text-destructive'
                          }`} />
                        </div>
                        {payment.orderNumber}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{payment.customerName}</p>
                        <p className="text-sm text-muted-foreground">{payment.customerPhone}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(payment.createdAt), 'MMM d, yyyy h:mm a')}
                    </TableCell>
                    <TableCell className="font-bold">₹{Number(payment.totalAmount).toFixed(2)}</TableCell>
                    <TableCell>
                      <StatusBadge status={payment.paymentStatus as PaymentStatus} />
                    </TableCell>
                    <TableCell>
                      {payment.paymentStatus === 'paid' && payment.paymentMode ? (
                        <div className="px-3 py-1 bg-secondary rounded-md text-sm font-medium inline-block">
                          {payment.paymentMode.toLowerCase() === 'upi' 
                            ? 'UPI' 
                            : payment.paymentMode.charAt(0).toUpperCase() + payment.paymentMode.slice(1)}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {payment.paymentStatus === 'unpaid' && (
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleSendPaymentReminder(payment)}
                          title="Send Payment Reminder"
                        >
                          <WhatsAppIcon className="h-4 w-4 text-green-600" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )))
                }
              </TableBody>
            </Table>
            </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Payments;
