import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useItems, useServices, usePricing, useAllPricing } from '@/hooks/useFormData';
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
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { pricingService, Pricing } from '@/lib/api/pricing.service';
import { Item } from '@/lib/api/items.service';
import { Plus, Search, DollarSign, Package, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const PricingPage = () => {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('active');
  
  // Use React Query for all data with automatic caching
  // Fetch all pricing only when filter is not 'active'
  const { data: activePricing = [], isLoading: isLoadingActive } = usePricing(filter === 'active');
  const { data: allPricing = [], isLoading: isLoadingAll } = useAllPricing(filter !== 'active');
  
  const pricing = filter === 'active' ? activePricing : allPricing;
  const isLoading = filter === 'active' ? isLoadingActive : isLoadingAll;
  
  const { data: items = [] } = useItems();
  const { data: services = [] } = useServices();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [editingPricing, setEditingPricing] = useState<Pricing | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [pricingToDelete, setPricingToDelete] = useState<Pricing | null>(null);

  const [itemId, setItemId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [price, setPrice] = useState('');
  const [itemIdError, setItemIdError] = useState('');
  const [serviceIdError, setServiceIdError] = useState('');
  const [priceError, setPriceError] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
    if (!loading && user && !isAdmin) {
      navigate('/dashboard');
      toast.error('Access denied. Admin only.');
    }
  }, [user, loading, isAdmin, navigate]);

  const handleEditClick = (pricing: Pricing) => {
    setEditingPricing(pricing);
    setItemId(pricing.itemId);
    setServiceId(pricing.serviceId);
    setPrice(pricing.price.toString());
    setIsDialogOpen(true);
  };

  const handleDeleteClick = (pricing: Pricing) => {
    setPricingToDelete(pricing);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!pricingToDelete) return;

    try {
      await pricingService.delete(pricingToDelete.id);
      queryClient.invalidateQueries({ queryKey: ['pricing'] });
      toast.success('Pricing deleted successfully');
    } catch (error) {
      const err = error as Error;
      toast.error(err.message || 'Failed to delete pricing');
    } finally {
      setDeleteConfirmOpen(false);
      setPricingToDelete(null);
    }
  };

  const handleSubmit = async () => {
    // Clear previous errors
    setItemIdError('');
    setServiceIdError('');
    setPriceError('');

    // Validate itemId
    if (!itemId) {
      setItemIdError('Please select an item');
      return;
    }

    // Validate serviceId
    if (!serviceId) {
      setServiceIdError('Please select a service');
      return;
    }

    // Validate price
    if (!price) {
      setPriceError('Price is required');
      return;
    }
    const priceNum = parseFloat(price);
    if (isNaN(priceNum)) {
      setPriceError('Price must be a valid number');
      return;
    }
    if (priceNum < 0) {
      setPriceError('Price must be 0 or greater');
      return;
    }

    // Check if price actually changed when editing
    if (editingPricing && priceNum === Number(editingPricing.price)) {
      setPriceError('Price unchanged. Please enter a different price.');
      return;
    }

    // If editing, show confirmation dialog
    if (editingPricing) {
      setIsConfirmOpen(true);
      return;
    }

    // If creating new, proceed directly
    await performSubmit();
  };

  const performSubmit = async () => {
    try {
      await pricingService.create({
        itemId,
        serviceId,
        price: parseFloat(price)
      });
      
      const message = editingPricing 
        ? `Price updated from ₹${editingPricing.price} to ₹${price}` 
        : 'Pricing created successfully';
      toast.success(message);

      setIsDialogOpen(false);
      setIsConfirmOpen(false);
      resetForm();
      queryClient.invalidateQueries({ queryKey: ['pricing'] });
    } catch (error) {
      const err = error as Error;
      if (err.message?.includes('duplicate')) {
        toast.error('Pricing for this item-service combination already exists');
      } else {
        toast.error(err.message || 'Failed to save pricing');
      }
    }
  };

  const resetForm = () => {
    setEditingPricing(null);
    setItemId('');
    setServiceId('');
    setPrice('');
    setItemIdError('');
    setServiceIdError('');
    setPriceError('');
  };

  // Helper functions to get item and service names
  const getItemName = (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    return item?.name || 'Unknown Item';
  };

  const getServiceName = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    return service?.name || 'Unknown Service';
  };

  const filteredPricing = pricing.filter(p => {
    const matchesSearch = getItemName(p.itemId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getServiceName(p.serviceId).toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filter === 'active') {
      return matchesSearch && p.isActive;
    } else if (filter === 'inactive') {
      return matchesSearch && !p.isActive;
    }
    return matchesSearch;
  });

  // Group pricing by items
  const groupedPricing = useMemo(() => {
    const groups: Record<string, { item: Item; prices: Pricing[] }> = {};
    
    filteredPricing.forEach(p => {
      const item = items.find(i => i.id === p.itemId);
      if (item) {
        if (!groups[p.itemId]) {
          groups[p.itemId] = { item, prices: [] };
        }
        groups[p.itemId].prices.push(p);
      }
    });
    
    return Object.values(groups).sort((a, b) => a.item.name.localeCompare(b.item.name));
  }, [filteredPricing, items]);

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
            <h1 className="text-3xl font-bold text-foreground">Pricing</h1>
            <p className="text-muted-foreground">Set prices for item-service combinations</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90">
                <Plus className="mr-2 h-4 w-4" />
                Add Pricing
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingPricing ? 'Update Price' : 'Add New Pricing'}</DialogTitle>
                <DialogDescription>
                  {editingPricing 
                    ? 'This will create a new price version and deactivate the old one'
                    : 'Set the price for an item-service combination'
                  }
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Item *</Label>
                  <Select 
                    value={itemId} 
                    onValueChange={(value) => {
                      setItemId(value);
                      setItemIdError('');
                    }}
                    disabled={!!editingPricing}
                  >
                    <SelectTrigger className={itemIdError ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select item" />
                    </SelectTrigger>
                    <SelectContent>
                      {items.map(item => (
                        <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {itemIdError && <p className="text-xs text-destructive">{itemIdError}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Service *</Label>
                  <Select 
                    value={serviceId} 
                    onValueChange={(value) => {
                      setServiceId(value);
                      setServiceIdError('');
                    }}
                    disabled={!!editingPricing}
                  >
                    <SelectTrigger className={serviceIdError ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select service" />
                    </SelectTrigger>
                    <SelectContent>
                      {services.map(service => (
                        <SelectItem key={service.id} value={service.id}>{service.code} - {service.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {serviceIdError && <p className="text-xs text-destructive">{serviceIdError}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Price (₹) *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={price}
                    onChange={(e) => {
                      setPrice(e.target.value);
                      setPriceError('');
                    }}
                    placeholder="0.00"
                    className={priceError ? 'border-destructive' : ''}
                  />
                  {priceError && <p className="text-xs text-destructive">{priceError}</p>}
                </div>
                <Button className="w-full bg-accent hover:bg-accent/90" onClick={handleSubmit}>
                  {editingPricing ? 'Update Price' : 'Add Pricing'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="w-full sm:w-48">
            <Select value={filter} onValueChange={(value: 'all' | 'active' | 'inactive') => setFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active Only</SelectItem>
                <SelectItem value="all">All Pricing</SelectItem>
                <SelectItem value="inactive">Inactive Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search pricing..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-accent" />
              Pricing List
            </CardTitle>
            <CardDescription>{filteredPricing.length} pricing entries across {groupedPricing.length} items</CardDescription>
          </CardHeader>
          <CardContent>
            {groupedPricing.length > 0 ? (
              <Accordion type="single" collapsible className="w-full">
                {groupedPricing.map(({ item, prices }) => (
                  <AccordionItem key={item.id} value={item.id.toString()}>
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-3">
                        <Package className="h-5 w-5 text-accent" />
                        <span className="font-medium">{item.name}</span>
                        <span className="text-sm text-muted-foreground">
                          ({prices.length} {prices.length === 1 ? 'service' : 'services'})
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Service</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="w-[100px]">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {prices.map((p) => (
                            <TableRow key={p.id}>
                              <TableCell className="font-medium">{getServiceName(p.serviceId)}</TableCell>
                              <TableCell className="font-semibold text-accent">₹{Number(p.price).toFixed(2)}</TableCell>
                              <TableCell>
                                <span className={`text-xs px-2 py-1 rounded ${p.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                  {p.isActive ? 'Active' : 'Inactive'}
                                </span>
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-1">
                                  {p.isActive && (
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-8 w-8"
                                      onClick={() => handleEditClick(p)}
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                  )}
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-8 w-8 text-destructive hover:text-destructive"
                                    onClick={() => handleDeleteClick(p)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="text-center py-12">
                <DollarSign className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No pricing entries found</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Confirmation Dialog */}
        <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Price Update</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to update the price from <strong>₹{editingPricing?.price}</strong> to <strong>₹{price}</strong>?
                <br /><br />
                This will create a new price version and deactivate the old one. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={performSubmit} className="bg-accent hover:bg-accent/90">
                Confirm Update
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Pricing Entry?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to permanently delete this pricing entry?
                <br /><br />
                <strong>Item:</strong> {pricingToDelete && getItemName(pricingToDelete.itemId)}
                <br />
                <strong>Service:</strong> {pricingToDelete && getServiceName(pricingToDelete.serviceId)}
                <br />
                <strong>Price:</strong> ₹{pricingToDelete && Number(pricingToDelete.price).toFixed(2)}
                <br /><br />
                This action cannot be undone.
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
      </div>
    </DashboardLayout>
  );
};

export default PricingPage;
