import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useItems, useAllItems } from '@/hooks/useFormData';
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
import { itemsService, Item } from '@/lib/api/items.service';
import { Plus, Search, Edit2, Trash2, Shirt } from 'lucide-react';
import { toast } from 'sonner';

const Items = () => {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('active');
  
  // Use React Query for items with automatic caching
  // Fetch all items only when filter is not 'active'
  const { data: activeItems = [], isLoading: isLoadingActive } = useItems(filter === 'active');
  const { data: allItems = [], isLoading: isLoadingAll } = useAllItems(filter !== 'active');
  
  const items = filter === 'active' ? activeItems : allItems;
  const isLoading = filter === 'active' ? isLoadingActive : isLoadingAll;
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nameError, setNameError] = useState('');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [deactivateConfirmOpen, setDeactivateConfirmOpen] = useState(false);
  const [itemToToggle, setItemToToggle] = useState<Item | null>(null);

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
    setNameError('');

    // Validate name
    if (!name || name.trim().length === 0) {
      setNameError('Item name is required');
      return;
    }

    try {
      if (editingItem) {
        await itemsService.update(editingItem.id, {
          name,
          description: description || undefined,
        });
        toast.success('Item updated successfully');
      } else {
        await itemsService.create({
          name,
          description: description || undefined,
        });
        toast.success('Item created successfully');
      }

      setIsDialogOpen(false);
      resetForm();
      queryClient.invalidateQueries({ queryKey: ['items'] });
    } catch (error) {
      const err = error as Error;
      toast.error(err.message || 'Failed to save item');
    }
  };

  const handleToggleActive = (item: Item) => {
    // Only show confirmation when deactivating
    if (item.isActive) {
      setItemToToggle(item);
      setDeactivateConfirmOpen(true);
    } else {
      confirmToggleActive(item);
    }
  };

  const confirmToggleActive = async (item?: Item) => {
    const itemToUpdate = item || itemToToggle;
    if (!itemToUpdate) return;

    try {
      const updatedItem = await itemsService.update(itemToUpdate.id, {
        isActive: !itemToUpdate.isActive
      });

      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['pricing'] });
      toast.success(`Item ${itemToUpdate.isActive ? 'deactivated' : 'activated'}`);
    } catch (error) {
      const err = error as Error;
      toast.error(err.message || 'Failed to update item');
    } finally {
      setDeactivateConfirmOpen(false);
      setItemToToggle(null);
    }
  };

  const handleEdit = useCallback((item: Item) => {
    setEditingItem(item);
    setName(item.name);
    setDescription(item.description || '');
    setIsDialogOpen(true);
  }, []);

  const handleDelete = useCallback((id: string) => {
    setItemToDelete(id);
    setDeleteConfirmOpen(true);
  }, []);

  const confirmDelete = async () => {
    if (!itemToDelete) return;

    try {
      await itemsService.delete(itemToDelete);
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['pricing'] });
      toast.success('Item deleted successfully');
    } catch (error) {
      const err = error as Error;
      toast.error(err.message || 'Failed to delete item');
    } finally {
      setDeleteConfirmOpen(false);
      setItemToDelete(null);
    }
  };

  const resetForm = () => {
    setEditingItem(null);
    setName('');
    setDescription('');
    setNameError('');
  };

  const filteredItems = useMemo(() => 
    items
      .filter(item => {
        // Apply status filter
        if (filter === 'active' && !item.isActive) return false;
        if (filter === 'inactive' && item.isActive) return false;
        // Apply search filter
        return item.name.toLowerCase().includes(searchTerm.toLowerCase());
      }),
    [items, searchTerm, filter]
  );

  const activeCount = useMemo(() => items.filter(i => i.isActive).length, [items]);
  const inactiveCount = useMemo(() => items.filter(i => !i.isActive).length, [items]);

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
            <h1 className="text-3xl font-bold text-foreground">Items</h1>
            <p className="text-muted-foreground">Manage laundry items (shirts, pants, etc.)</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90">
                <Plus className="mr-2 h-4 w-4" />
                Add Item
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingItem ? 'Edit Item' : 'Add New Item'}</DialogTitle>
                <DialogDescription>
                  {editingItem ? 'Update item details' : 'Add a new laundry item'}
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
                    placeholder="Item name (e.g., Shirt)"
                    className={nameError ? 'border-destructive' : ''}
                  />
                  {nameError && <p className="text-sm text-destructive">{nameError}</p>}
                </div>
                <Button className="w-full bg-accent hover:bg-accent/90" onClick={handleSubmit}>
                  {editingItem ? 'Update Item' : 'Add Item'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search items..."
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
              <SelectItem value="all">All Items ({activeCount + inactiveCount})</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => (
            <Card key={item.id} className={!item.isActive ? 'opacity-60' : ''}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                      <Shirt className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{item.name}</CardTitle>
                      {item.description && (
                        <CardDescription className="line-clamp-2">{item.description}</CardDescription>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={item.isActive}
                      onCheckedChange={() => handleToggleActive(item)}
                    />
                    <span className="text-sm text-muted-foreground">
                      {item.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <Shirt className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">No items found</p>
          </div>
        )}
      </div>

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will delete this item. Any related pricing entries will also be deactivated. This action cannot be undone.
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
            <AlertDialogTitle>Deactivate Item?</AlertDialogTitle>
            <AlertDialogDescription>
              This will deactivate this item and any related pricing entries. You can reactivate it later if needed.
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

export default Items;
