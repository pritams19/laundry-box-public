import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { TableSkeleton } from '@/components/ui/table-skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AuditLog } from '@/lib/api/audit.service';
import { usePaginatedAudit } from '@/hooks/usePaginatedData';
import { Search, ClipboardList } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useIsMobile } from '@/hooks/use-mobile';

const Audit = () => {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [searchTerm, setSearchTerm] = useState('');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filter state
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [entityTypeFilter, setEntityTypeFilter] = useState<string>('all');

  // Use TanStack Query for data fetching and caching
  const { data, isLoading, isError } = usePaginatedAudit(currentPage, pageSize, {
    action: actionFilter,
    entityType: entityTypeFilter,
  });

  const logs = useMemo(() => data?.data || [], [data?.data]);
  const totalLogs = data?.meta.total || 0;
  const totalPages = data?.meta.totalPages || 0;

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
    if (isError) {
      toast.error('Failed to load audit logs');
    }
  }, [isError]);

  const getUserDisplayName = (log: AuditLog) => {
    // Use data from JOIN if available
    if (log.performedByFullName) return log.performedByFullName;
    if (log.performedByUsername) return log.performedByUsername;
    return log.performedBy;
  };

  const filteredLogs = logs.filter(log =>
    log.entityType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.performedBy.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
          <h1 className="text-3xl font-bold text-foreground">Audit Log</h1>
          <p className="text-muted-foreground">Track all changes made in the system</p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search audit logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex gap-2">
          <Select value={actionFilter} onValueChange={(v) => { setActionFilter(v); setCurrentPage(1); }}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Action" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              <SelectItem value="create">Create</SelectItem>
              <SelectItem value="created">Created</SelectItem>
              <SelectItem value="status_update">Status Update</SelectItem>
              <SelectItem value="payment_recorded">Payment Recorded</SelectItem>
              <SelectItem value="customer_created">Customer Created</SelectItem>
              <SelectItem value="item_created">Item Created</SelectItem>
              <SelectItem value="item_updated">Item Updated</SelectItem>
              <SelectItem value="item_deleted">Item Deleted</SelectItem>
              <SelectItem value="service_created">Service Created</SelectItem>
              <SelectItem value="service_updated">Service Updated</SelectItem>
              <SelectItem value="service_deleted">Service Deleted</SelectItem>
              <SelectItem value="profile_updated">Profile Updated</SelectItem>
              <SelectItem value="password_updated">Password Updated</SelectItem>
              <SelectItem value="deleted">Deleted</SelectItem>
              <SelectItem value="logout">Logout</SelectItem>
              <SelectItem value="price_created">Price Created</SelectItem>
            </SelectContent>
          </Select>

          <Select value={entityTypeFilter} onValueChange={(v) => { setEntityTypeFilter(v); setCurrentPage(1); }}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Entity Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="order">Orders</SelectItem>
              <SelectItem value="customer">Customers</SelectItem>
              <SelectItem value="user">Users</SelectItem>
              <SelectItem value="item">Items</SelectItem>
              <SelectItem value="service">Services</SelectItem>
              <SelectItem value="payment">Payments</SelectItem>
            </SelectContent>
          </Select>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-accent" />
              Activity Log
            </CardTitle>
            <CardDescription>
              Showing {filteredLogs.length} of {totalLogs} activities (Page {currentPage} of {totalPages})
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isMobile ? (
              <div className="space-y-3">
                {filteredLogs.map((log) => (
                  <Card key={log.id}>
                    <CardContent className="pt-6">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          {['create', 'created', 'customer_created', 'item_created', 'service_created', 'price_created'].includes(log.action) && (
                            <Badge className="bg-success/10 text-success border-success/20">
                              {log.action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </Badge>
                          )}
                          {['item_updated', 'service_updated', 'profile_updated', 'password_updated', 'status_update'].includes(log.action) && (
                            <Badge className="bg-warning/10 text-warning border-warning/20">
                              {log.action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </Badge>
                          )}
                          {['deleted', 'item_deleted', 'service_deleted'].includes(log.action) && (
                            <Badge className="bg-destructive/10 text-destructive border-destructive/20">
                              {log.action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </Badge>
                          )}
                          {!['create', 'created', 'customer_created', 'item_created', 'service_created', 'price_created', 'item_updated', 'service_updated', 'profile_updated', 'password_updated', 'status_update', 'deleted', 'item_deleted', 'service_deleted'].includes(log.action) && (
                            <Badge variant="secondary">
                              {log.action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </Badge>
                          )}
                          <Badge variant="outline" className="capitalize">{log.performedByRole}</Badge>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Entity Type</div>
                          <div className="font-medium capitalize">{log.entityType.replace('_', ' ')}</div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Performed By</div>
                          <div className="font-medium">{getUserDisplayName(log)}</div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Date & Time</div>
                          <div className="text-sm">{format(new Date(log.createdAt), 'MMM d, yyyy h:mm a')}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {filteredLogs.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    No audit logs found
                  </div>
                )}
              </div>
            ) : (
            <div className="max-h-[calc(100vh-400px)] overflow-y-auto">
              <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity Type</TableHead>
                  <TableHead>Performed By</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Date & Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      {['create', 'created', 'customer_created', 'item_created', 'service_created', 'price_created'].includes(log.action) && (
                        <Badge className="bg-success/10 text-success border-success/20">
                          {log.action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                      )}
                      {['item_updated', 'service_updated', 'profile_updated', 'password_updated', 'status_update'].includes(log.action) && (
                        <Badge className="bg-warning/10 text-warning border-warning/20">
                          {log.action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                      )}
                      {['deleted', 'item_deleted', 'service_deleted'].includes(log.action) && (
                        <Badge className="bg-destructive/10 text-destructive border-destructive/20">
                          {log.action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                      )}
                      {!['create', 'created', 'customer_created', 'item_created', 'service_created', 'price_created', 'item_updated', 'service_updated', 'profile_updated', 'password_updated', 'status_update', 'deleted', 'item_deleted', 'service_deleted'].includes(log.action) && (
                        <Badge variant="secondary">
                          {log.action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="capitalize">{log.entityType.replace('_', ' ')}</TableCell>
                    <TableCell className="font-medium">{getUserDisplayName(log)}</TableCell>
                    <TableCell><Badge variant="outline" className="capitalize">{log.performedByRole}</Badge></TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(log.createdAt), 'MMM d, yyyy h:mm a')}
                    </TableCell>
                  </TableRow>
                ))}

                {filteredLogs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                      No audit logs found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            </div>
            )}

            {/* Pagination Controls */}
            <div className={isMobile ? "space-y-3 mt-4" : "flex items-center justify-between mt-4"}>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Items per page:</span>
                <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(Number(v)); setCurrentPage(1); }}>
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between gap-2">
                {!isMobile && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                  >
                    First
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  {isMobile ? '←' : 'Previous'}
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  {isMobile ? '→' : 'Next'}
                </Button>
                {!isMobile && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                  >
                    Last
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Audit;
