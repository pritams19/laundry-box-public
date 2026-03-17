import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useServices, useAllServices } from '@/hooks/useFormData';
import { useQueryClient } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { TableSkeleton } from '@/components/ui/table-skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { servicesService, Service } from '@/lib/api/services.service';
import { Plus, Search, Edit2, Trash2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

const Services = () => {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('active');
  
  // Use React Query for services with automatic caching
  // Fetch all services only when filter is not 'active'
  const { data: activeServices = [], isLoading: isLoadingActive } = useServices(filter === 'active');
  const { data: allServices = [], isLoading: isLoadingAll } = useAllServices(filter !== 'active');
  
  const services = filter === 'active' ? activeServices : allServices;
  const isLoading = filter === 'active' ? isLoadingActive : isLoadingAll;
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [codeError, setCodeError] = useState('');
  const [nameError, setNameError] = useState('');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState<string | null>(null);
  const [deactivateConfirmOpen, setDeactivateConfirmOpen] = useState(false);
  const [serviceToToggle, setServiceToToggle] = useState<Service | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
    if (!loading && user && !isAdmin) {
      navigate('/dashboard');
      toast.error('Access denied. Admin only.');
    }
  }, [user, loading, isAdmin, navigate]);

  const handleSubmit = async () => {
    // Clear previous errors
    setCodeError('');
    setNameError('');

    // Validate code
    if (!code || code.trim().length === 0) {
      setCodeError('Service code is required');
      return;
    }

    // Validate name
    if (!name || name.trim().length === 0) {
      setNameError('Service name is required');
      return;
    }

    try {
      if (editingService) {
        await servicesService.update(editingService.id, { 
          code,
          name, 
          description: description || undefined 
        });
        toast.success('Service updated successfully');
      } else {
        await servicesService.create({ 
          code,
          name, 
          description: description || undefined 
        });
        toast.success('Service created successfully');
      }

      setIsDialogOpen(false);
      resetForm();
      queryClient.invalidateQueries({ queryKey: ['services'] });
    } catch (error) {
      const err = error as Error;
      toast.error(err.message || 'Failed to save service');
    }
  };

  const handleToggleActive = (service: Service) => {
    // Only show confirmation when deactivating
    if (service.isActive) {
      setServiceToToggle(service);
      setDeactivateConfirmOpen(true);
    } else {
      confirmToggleActive(service);
    }
  };

  const confirmToggleActive = async (service?: Service) => {
    const serviceToUpdate = service || serviceToToggle;
    if (!serviceToUpdate) return;

    try {
      const updatedService = await servicesService.update(serviceToUpdate.id, { 
        isActive: !serviceToUpdate.isActive
      });

      queryClient.invalidateQueries({ queryKey: ['services'] });
      queryClient.invalidateQueries({ queryKey: ['pricing'] });
      toast.success(`Service ${serviceToUpdate.isActive ? 'deactivated' : 'activated'}`);
    } catch (error) {
      const err = error as Error;
      toast.error(err.message || 'Failed to update service');
    } finally {
      setDeactivateConfirmOpen(false);
      setServiceToToggle(null);
    }
  };

  const handleEdit = useCallback((service: Service) => {
    setEditingService(service);
    setCode(service.code);
    setName(service.name);
    setDescription(service.description || '');
    setIsDialogOpen(true);
  }, []);

  const handleDelete = useCallback((id: string) => {
    setServiceToDelete(id);
    setDeleteConfirmOpen(true);
  }, []);

  const confirmDelete = async () => {
    if (!serviceToDelete) return;

    try {
      await servicesService.delete(serviceToDelete);
      queryClient.invalidateQueries({ queryKey: ['services'] });
      queryClient.invalidateQueries({ queryKey: ['pricing'] });
      toast.success('Service deleted successfully');
    } catch (error) {
      const err = error as Error;
      toast.error(err.message || 'Failed to delete service');
    } finally {
      setDeleteConfirmOpen(false);
      setServiceToDelete(null);
    }
  };

  const resetForm = () => {
    setEditingService(null);
    setCode('');
    setName('');
    setDescription('');
    setCodeError('');
    setNameError('');
  };

  const filteredServices = useMemo(() =>
    services
      .filter(service => {
        // Apply status filter
        if (filter === 'active' && !service.isActive) return false;
        if (filter === 'inactive' && service.isActive) return false;
        // Apply search filter
        return service.name.toLowerCase().includes(searchTerm.toLowerCase());
      }),
    [services, searchTerm, filter]
  );

  const activeCount = useMemo(() => services.filter(s => s.isActive).length, [services]);
  const inactiveCount = useMemo(() => services.filter(s => !s.isActive).length, [services]);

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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Services</h1>
            <p className="text-muted-foreground">Manage laundry services (wash, iron, dry clean, etc.)</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90">
                <Plus className="mr-2 h-4 w-4" />
                Add Service
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingService ? 'Edit Service' : 'Add New Service'}</DialogTitle>
                <DialogDescription>
                  {editingService ? 'Update service details' : 'Add a new laundry service'}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Code *</Label>
                  <Input 
                    value={code} 
                    onChange={(e) => {
                      setCode(e.target.value);
                      setCodeError('');
                    }} 
                    placeholder="Service code (e.g., WASH)"
                    className={codeError ? 'border-destructive' : ''}
                  />
                  {codeError && <p className="text-sm text-destructive">{codeError}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Name *</Label>
                  <Input 
                    value={name} 
                    onChange={(e) => {
                      setName(e.target.value);
                      setNameError('');
                    }} 
                    placeholder="Service name (e.g., Wash & Fold)"
                    className={nameError ? 'border-destructive' : ''}
                  />
                  {nameError && <p className="text-sm text-destructive">{nameError}</p>}
                </div>
                <Button className="w-full bg-accent hover:bg-accent/90" onClick={handleSubmit}>
                  {editingService ? 'Update Service' : 'Add Service'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={filter} onValueChange={(v: 'all' | 'active' | 'inactive') => setFilter(v)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active Only ({activeCount})</SelectItem>
              <SelectItem value="inactive">Inactive Only ({inactiveCount})</SelectItem>
              <SelectItem value="all">All Services ({activeCount + inactiveCount})</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredServices.map((service) => (
            <Card key={service.id} className={!service.isActive ? 'opacity-60' : ''}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                      <Sparkles className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{service.name}</CardTitle>
                      {service.description && (
                        <CardDescription className="line-clamp-2">{service.description}</CardDescription>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={service.isActive}
                      onCheckedChange={() => handleToggleActive(service)}
                    />
                    <span className="text-sm text-muted-foreground">
                      {service.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(service)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(service.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredServices.length === 0 && (
          <div className="text-center py-12">
            <Sparkles className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">No services found</p>
          </div>
        )}
      </div>

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will delete this service. Any related pricing entries will also be deactivated. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deactivateConfirmOpen} onOpenChange={setDeactivateConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deactivate Service?</AlertDialogTitle>
            <AlertDialogDescription>
              This will deactivate this service and any related pricing entries. You can reactivate it later if needed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => confirmToggleActive()}>
              Deactivate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
};

export default Services;
