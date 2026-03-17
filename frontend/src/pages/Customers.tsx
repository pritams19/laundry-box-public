import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { TableSkeleton } from '@/components/ui/table-skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { customersService, Customer } from '@/lib/api/customers.service';
import { usePaginatedCustomers } from '@/hooks/usePaginatedData';
import { useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Users, Phone, MapPin, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useIsMobile } from '@/hooks/use-mobile';

const Customers = () => {
  const { user, loading, isAdmin, isStaff } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Use TanStack Query for data fetching and caching
  const { data, isLoading, isError } = usePaginatedCustomers(currentPage, pageSize);
  
  const customers = useMemo(() => data?.data || [], [data?.data]);
  const totalCustomers = data?.meta.total || 0;
  const totalPages = data?.meta.totalPages || 0;

  // Form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // Form errors
  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [addressError, setAddressError] = useState('');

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
      toast.error('Failed to load customers');
    }
  }, [isError]);

  const handleSubmit = async () => {
    // Reset errors
    setNameError('');
    setPhoneError('');
    setAddressError('');

    // Validate name
    if (!name || name.trim().length === 0) {
      setNameError('Customer name is required');
      return;
    }

    // Validate phone
    if (!phone) {
      setPhoneError('Phone number is required');
      return;
    }
    if (phone.length < 10) {
      setPhoneError('Phone number must be at least 10 digits');
      return;
    }
    if (phone.length > 15) {
      setPhoneError('Phone number must be at most 15 digits');
      return;
    }

    try {
      if (editingCustomer) {
        // Update existing customer
        await customersService.update(editingCustomer.id, { name, phone, address });
        toast.success('Customer updated successfully');
      } else {
        // Create new customer
        await customersService.create({ name, phone, address });
        toast.success('Customer created successfully');
      }
      setIsDialogOpen(false);
      resetForm();
      // Invalidate and refetch customers cache
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    } catch (error: unknown) {
      const err = error as Error;
      toast.error(err.message || `Failed to ${editingCustomer ? 'update' : 'save'} customer`);
    }
  };

  const resetForm = () => {
    setEditingCustomer(null);
    setName('');
    setPhone('');
    setAddress('');
    setNameError('');
    setPhoneError('');
    setAddressError('');
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setName(customer.name);
    setPhone(customer.phone);
    setAddress(customer.address || '');
    setIsDialogOpen(true);
  };

  const filteredCustomers = useMemo(() =>
    customers.filter(customer =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm) ||
      (customer.address && customer.address.toLowerCase().includes(searchTerm.toLowerCase()))
    ),
    [customers, searchTerm]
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
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Customers</h1>
            <p className="text-muted-foreground">Manage your customer database</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90">
                <Plus className="mr-2 h-4 w-4" />
                Add Customer
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingCustomer ? 'Edit Customer' : 'Add New Customer'}</DialogTitle>
                <DialogDescription>
                  {editingCustomer ? 'Update customer information' : 'Create a new customer record'}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Name *</Label>
                  <Input 
                    value={name} 
                    onChange={(e) => {
                      setName(e.target.value);
                      setNameError('');
                    }} 
                    placeholder="Customer name"
                    className={nameError ? 'border-destructive' : ''}
                  />
                  {nameError && <p className="text-sm text-destructive">{nameError}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Phone *</Label>
                  <Input 
                    value={phone} 
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setPhoneError('');
                    }} 
                    placeholder="Phone number"
                    className={phoneError ? 'border-destructive' : ''}
                  />
                  {phoneError && <p className="text-sm text-destructive">{phoneError}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Address (Optional)</Label>
                  <Input 
                    value={address} 
                    onChange={(e) => {
                      setAddress(e.target.value);
                      setAddressError('');
                    }} 
                    placeholder="Customer address"
                    className={addressError ? 'border-destructive' : ''}
                  />
                  {addressError && <p className="text-sm text-destructive">{addressError}</p>}
                </div>
                <Button className="w-full bg-accent hover:bg-accent/90" onClick={handleSubmit}>
                  {editingCustomer ? 'Update Customer' : 'Add Customer'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Customers Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Customers</CardTitle>
            <CardDescription>
              Showing {filteredCustomers.length} of {totalCustomers} customers (Page {currentPage} of {totalPages})
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-[calc(100vh-400px)] overflow-y-auto">
              {isMobile ? (
                /* Mobile Card View */
                <div className="space-y-3">
                  {filteredCustomers.map((customer) => (
                    <Card key={customer.id} className="p-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
                            <Users className="h-5 w-5 text-accent" />
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold">{customer.name}</div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                              <Phone className="h-3 w-3" />
                              {customer.phone}
                            </div>
                            {customer.address && (
                              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                <MapPin className="h-3 w-3" />
                                <span className="line-clamp-1">{customer.address}</span>
                              </div>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(customer)}
                            className="shrink-0"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Added {format(new Date(customer.createdAt), 'MMM d, yyyy')}
                        </div>
                      </div>
                    </Card>
                  ))}

                  {filteredCustomers.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      No customers found
                    </div>
                  )}
                </div>
              ) : (
                /* Desktop Table View */
              <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Date Added</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-semibold">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/10">
                          <Users className="h-4 w-4 text-accent" />
                        </div>
                        {customer.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        {customer.phone}
                      </div>
                    </TableCell>
                    <TableCell>
                      {customer.address ? (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span className="max-w-[200px] truncate">{customer.address}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(customer.createdAt), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(customer)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}

                {filteredCustomers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                      No customers found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
              )}
            </div>

            {/* Pagination Controls */}
            <div className={`mt-4 ${isMobile ? 'space-y-3' : 'flex items-center justify-between'}`}>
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

export default Customers;
