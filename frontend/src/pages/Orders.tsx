import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useFormData } from '@/hooks/useFormData';
import { useQueryClient } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { StatusBadge } from '@/components/ui/status-badge';
import { TableSkeleton } from '@/components/ui/table-skeleton';
import { FormSkeleton } from '@/components/ui/form-skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ordersService, Order } from '@/lib/api/orders.service';
import { customersService } from '@/lib/api/customers.service';
import { paymentsService } from '@/lib/api/payments.service';
import { OrderStatus, PaymentMode, PaymentStatus } from '@/types/database';
import { Plus, Search, Trash2, Printer, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import OrderReceipt from '@/components/OrderReceipt';
import { useReactToPrint } from 'react-to-print';
import { useIsMobile } from '@/hooks/use-mobile';
import { generateOrderConfirmationLink, openWhatsApp, OrderWhatsAppData } from '@/lib/whatsapp';

// WhatsApp Icon Component
const WhatsAppIcon = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  </svg>
);

const ORDER_STATUSES: OrderStatus[] = ['received', 'processing', 'ready', 'delivered', 'cancelled'];
const PAYMENT_MODES: PaymentMode[] = ['cash', 'upi', 'card', 'other'];

const formatPaymentMode = (mode: string): string => {
  if (mode.toLowerCase() === 'upi') return 'UPI';
  return mode.charAt(0).toUpperCase() + mode.slice(1);
};

const Orders = () => {
  const { user, loading, isAdmin, isStaff } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  
  // Use React Query for form data - only fetch when dialog is open
  const { customers, items, services, pricing, isLoading: isFormDataLoading } = useFormData(isCreateDialogOpen);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);
  const [shouldPrint, setShouldPrint] = useState(false);
  const receiptRef = useRef<HTMLDivElement>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Filter state
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | 'all'>('all');

  // New order form state
  const [newCustomerId, setNewCustomerId] = useState('');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newCustomerAddress, setNewCustomerAddress] = useState('');
  const [isAddingCustomer, setIsAddingCustomer] = useState(false);
  const [orderItems, setOrderItems] = useState<{ itemId: string; serviceId: string; quantity: number | string; price: number }[]>([]);
  const [deliveryDate, setDeliveryDate] = useState('');

  // Order form errors
  const [customerError, setCustomerError] = useState('');
  const [itemsError, setItemsError] = useState('');
  const [deliveryDateError, setDeliveryDateError] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
    if (!loading && user && !isAdmin && !isStaff) {
      navigate('/dashboard');
      toast.error('Access denied. Admin or Staff only.');
    }
  }, [user, loading, isAdmin, isStaff, navigate]);

  const fetchData = useCallback(async (signal?: AbortSignal) => {
    try {
      setIsLoading(true);
      
      const ordersResponse = await ordersService.getAll({
        page: currentPage,
        limit: pageSize,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        paymentStatus: paymentFilter !== 'all' ? paymentFilter : undefined,
      });

      if (signal?.aborted) return;

      // Customer and payment data now included via backend JOINs
      // Map customerName/customerPhone to customer object for compatibility
      const ordersWithCustomerObjects = ordersResponse.data.map(order => ({
        ...order,
        customer: order.customerName ? {
          id: order.customerId,
          name: order.customerName,
          phone: order.customerPhone || '',
          address: order.customerAddress,
        } : undefined,
      }));

      setOrders(ordersWithCustomerObjects);
      setTotalOrders(ordersResponse.meta.total);
      setTotalPages(ordersResponse.meta.totalPages);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, statusFilter, paymentFilter]);

  useEffect(() => {
    if (!user) return;

    const abortController = new AbortController();
    fetchData(abortController.signal);

    return () => {
      abortController.abort();
    };
  }, [user, fetchData]);

  const getPrice = (itemId: string, serviceId: string): number => {
    const priceEntry = pricing.find(p => p.itemId === itemId && p.serviceId === serviceId);
    return priceEntry ? Number(priceEntry.price) : 0;
  };

  const addOrderItem = () => {
    setOrderItems([{ itemId: '', serviceId: '', quantity: 1, price: 0 }, ...orderItems]);
  };

  const updateOrderItem = (index: number, field: string, value: string | number) => {
    const updated = [...orderItems];
    updated[index] = { ...updated[index], [field]: value };
    
    if (field === 'itemId' || field === 'serviceId') {
      const price = getPrice(
        field === 'itemId' ? value as string : updated[index].itemId,
        field === 'serviceId' ? value as string : updated[index].serviceId
      );
      updated[index].price = price;
    }
    
    setOrderItems(updated);
  };

  const removeOrderItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const calculateTotal = () => {
    return orderItems.reduce((sum, item) => {
      const qty = typeof item.quantity === 'string' ? parseFloat(item.quantity) || 0 : item.quantity;
      return sum + (item.price * qty);
    }, 0);
  };

  const handleCreateCustomer = async () => {
    if (!isAddingCustomer) {
      // Show the form
      setIsAddingCustomer(true);
      return;
    }

    // Validate and create customer
    if (!newCustomerName || !newCustomerPhone) {
      toast.error('Please enter customer name and phone');
      return;
    }

    // Check if customer exists
    const existing = customers.find(c => c.phone === newCustomerPhone);
    if (existing) {
      setNewCustomerId(existing.id);
      setIsAddingCustomer(false);
      setNewCustomerName('');
      setNewCustomerPhone('');
      setNewCustomerAddress('');
      toast.info('Customer already exists, selected automatically');
      return;
    }

    try {
      const newCustomer = await customersService.create({ 
        name: newCustomerName, 
        phone: newCustomerPhone,
        address: newCustomerAddress
      });

      // Invalidate customers cache to refetch with new customer
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      
      setNewCustomerId(newCustomer.id);
      setIsAddingCustomer(false);
      setNewCustomerName('');
      setNewCustomerPhone('');
      setNewCustomerAddress('');
      toast.success('Customer created successfully');
    } catch (error) {
      const err = error as Error;
      toast.error(err.message || 'Failed to create customer');
    }
  };

  const handleCreateOrder = async () => {
    // Reset errors
    setCustomerError('');
    setItemsError('');
    setDeliveryDateError('');

    // Validate customer
    if (!newCustomerId) {
      setCustomerError('Please select or create a customer');
      return;
    }

    // Validate items
    if (orderItems.length === 0) {
      setItemsError('Please add at least one item');
      return;
    }

    const invalidItem = orderItems.find(item => {
      const qty = typeof item.quantity === 'string' ? parseFloat(item.quantity) : item.quantity;
      return !item.itemId || !item.serviceId || !qty || qty <= 0;
    });
    if (invalidItem) {
      setItemsError('Each item must have an item type, service, and positive quantity');
      return;
    }

    // Validate total amount
    const totalAmount = orderItems.reduce((sum, item) => {
      const qty = typeof item.quantity === 'string' ? parseFloat(item.quantity) || 0 : item.quantity;
      return sum + (item.price * qty);
    }, 0);
    if (totalAmount <= 0) {
      setItemsError('Total order amount must be greater than zero. Please check item prices.');
      return;
    }

    // Validate delivery date
    if (!deliveryDate) {
      setDeliveryDateError('Please select a delivery date');
      return;
    }

    try {
      const orderData = {
        customerId: newCustomerId,
        items: [...orderItems].reverse().map(item => ({
          itemId: item.itemId,
          serviceId: item.serviceId,
          quantity: typeof item.quantity === 'string' ? parseFloat(item.quantity) : item.quantity,
        })),
        deliveryDate: deliveryDate, // Send as YYYY-MM-DD format, not full ISO timestamp
      };

      await ordersService.create(orderData);

      toast.success('Order created successfully');
      setIsCreateDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      const err = error as Error;
      toast.error(err.message || 'Failed to create order');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await ordersService.updateStatus(orderId, status);
      await fetchData();
      toast.success('Order status updated');
    } catch (error) {
      const err = error as Error;
      toast.error(err.message || 'Failed to update status');
    }
  };

  const handleRecordPayment = async (orderId: string, paymentMode: PaymentMode) => {
    try {
      await paymentsService.create({
        orderId: orderId,
        mode: paymentMode,
      });
      await fetchData();
      toast.success('Payment recorded successfully');
    } catch (error) {
      const err = error as Error;
      const errorMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || err.message || 'Failed to record payment';
      toast.error(errorMessage);
    }
  };

  const handleViewOrderDetails = async (order: Order) => {
    try {
      const fullOrder = await ordersService.getById(order.id);
      
      // Customer and payment data now included via backend JOINs
      // Map to customer object if data exists
      if (fullOrder.customerName && !fullOrder.customer) {
        fullOrder.customer = {
          id: fullOrder.customerId,
          name: fullOrder.customerName,
          phone: fullOrder.customerPhone || '',
          address: fullOrder.customerAddress,
        };
      }
      
      setSelectedOrder(fullOrder);
      setIsDetailsDialogOpen(true);
    } catch (error) {
      toast.error('Failed to load order details');
    }
  };

  const handlePrint = useReactToPrint({
    contentRef: receiptRef,
  });

  // Trigger print when receiptOrder is set and shouldPrint is true
  useEffect(() => {
    if (shouldPrint && receiptOrder && receiptRef.current) {
      handlePrint();
      setShouldPrint(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldPrint, receiptOrder]);

  const handlePrintReceipt = async (order: Order) => {
    try {
      // Fetch full order details
      const fullOrder = await ordersService.getById(order.id);
      
      // Construct customer object from flat fields returned by backend
      if (!fullOrder.customer && fullOrder.customerName) {
        fullOrder.customer = {
          id: fullOrder.customerId,
          name: fullOrder.customerName,
          phone: fullOrder.customerPhone || '',
          address: fullOrder.customerAddress,
        };
      }
      
      setReceiptOrder(fullOrder);
      setShouldPrint(true);
    } catch (error) {
      toast.error('Failed to prepare receipt for printing');
    }
  };

  const handleShareWhatsApp = (order: Order) => {
    // Check if customer phone is available
    const customerPhone = order.customer?.phone || order.customerPhone;
    const customerName = order.customer?.name || order.customerName;

    if (!customerPhone) {
      toast.error('Customer phone number not available');
      return;
    }

    // Prepare WhatsApp data immediately (no async delay)
    const whatsappData: OrderWhatsAppData = {
      orderNumber: order.orderNumber,
      customerName: customerName || 'Customer',
      customerPhone: customerPhone,
      totalAmount: Number(order.totalAmount),
      status: order.status,
      items: order.items?.map(item => ({
        itemName: item.itemName || 'Unknown Item',
        serviceName: item.serviceName || 'Unknown Service',
        quantity: item.quantity,
        price: Number(item.unitPrice),
      })),
    };

    // Generate and open WhatsApp link synchronously
    const whatsappLink = generateOrderConfirmationLink(whatsappData);
    openWhatsApp(whatsappLink);
    toast.success('Opening WhatsApp...');
  };

  const resetForm = () => {
    setNewCustomerId('');
    setNewCustomerName('');
    setNewCustomerPhone('');
    setNewCustomerAddress('');
    setIsAddingCustomer(false);
    setOrderItems([]);
    setDeliveryDate('');
    setCustomerError('');
    setItemsError('');
    setDeliveryDateError('');
  };

  // Local search filtering (backend handles status/payment filters)
  const filteredOrders = useMemo(() =>
    orders.filter(order => 
      searchTerm === '' ||
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [orders, searchTerm]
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
            <h1 className="text-3xl font-bold text-foreground">Orders</h1>
            <p className="text-muted-foreground">Manage your laundry orders</p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90">
                <Plus className="mr-2 h-4 w-4" />
                New Order
              </Button>
            </DialogTrigger>
            <DialogContent className={`${isMobile ? 'max-w-[95vw] max-h-[95vh]' : 'max-w-[52rem] max-h-[90vh]'} flex flex-col p-0 overflow-hidden`}>
              <div className="px-6 pt-6">
                <DialogHeader>
                  <DialogTitle>Create New Order</DialogTitle>
                  <DialogDescription>Add a new laundry order for a customer</DialogDescription>
                </DialogHeader>
              </div>
              
              {/* Loading state */}
              {isFormDataLoading && (
                <div className="px-6">
                  <FormSkeleton />
                </div>
              )}
              
              {/* Fixed top section */}
              {!isFormDataLoading && (
              <>
              <div className="px-6 pt-4 space-y-6">
                {/* Customer Selection */}
                <div className="space-y-4">
                  <Label className="text-base font-semibold">Customer</Label>
                  <div className={isMobile ? "space-y-3" : "flex items-end gap-3"}>
                    <div className={isMobile ? "w-full" : "w-80"}>
                      <Label>Select Existing Customer</Label>
                      <Select value={newCustomerId} onValueChange={(v) => {
                        setNewCustomerId(v);
                        setCustomerError('');
                      }}>
                        <SelectTrigger className={customerError ? 'border-destructive' : ''}>
                          <SelectValue placeholder="Select customer" />
                        </SelectTrigger>
                        <SelectContent>
                          {customers.map(customer => (
                            <SelectItem key={customer.id} value={customer.id}>
                              {customer.name} - {customer.phone}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {!isMobile && <span className="text-sm text-muted-foreground pb-2 w-8 text-center">OR</span>}
                    {isMobile && <div className="text-center text-sm text-muted-foreground">OR</div>}
                    <div className="flex gap-2">
                      <Button 
                        variant={isAddingCustomer ? "default" : "outline"}
                        onClick={handleCreateCustomer}
                        className={isMobile ? "flex-1" : "whitespace-nowrap w-36"}
                      >
                        {isAddingCustomer ? (
                          <>
                            <Check className="mr-2 h-4 w-4" />
                            Confirm
                          </>
                        ) : (
                          <>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Customer
                          </>
                        )}
                      </Button>
                      {isAddingCustomer && (
                        <Button 
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            setIsAddingCustomer(false);
                            setNewCustomerName('');
                            setNewCustomerPhone('');
                            setNewCustomerAddress('');
                          }}
                          title="Cancel"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                  {customerError && <p className="text-sm text-destructive">{customerError}</p>}
                  
                  {/* New Customer Fields - Show when adding */}
                  {isAddingCustomer && (
                    <div className="space-y-3 pt-2">
                      <div className={isMobile ? "space-y-3" : "grid grid-cols-2 gap-4"}>
                        <div>
                          <Label>Customer Name</Label>
                          <Input 
                            value={newCustomerName} 
                            onChange={(e) => setNewCustomerName(e.target.value)} 
                            placeholder="Enter customer name"
                          />
                        </div>
                        <div>
                          <Label>Phone Number</Label>
                          <Input 
                            value={newCustomerPhone} 
                            onChange={(e) => setNewCustomerPhone(e.target.value)} 
                            placeholder="Enter phone number"
                          />
                        </div>
                      </div>
                      <div>
                        <Label>Address</Label>
                        <Input 
                          value={newCustomerAddress} 
                          onChange={(e) => setNewCustomerAddress(e.target.value)} 
                          placeholder="Enter address"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Scrollable items section */}
              <div className="px-6 flex-1 overflow-y-auto min-h-0">
                <div className="pb-6">
                  {/* Order Items */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-semibold">Items</Label>
                      <Button variant="outline" size="sm" onClick={() => {
                        addOrderItem();
                        setItemsError('');
                      }}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Item
                      </Button>
                    </div>
                    {itemsError && <p className="text-sm text-destructive">{itemsError}</p>}
                    {orderItems.map((orderItem, index) => (
                      <div key={index} className={isMobile ? "space-y-3 p-4 border rounded-lg" : "grid grid-cols-5 gap-4 items-end"}>
                        <div>
                          <Label>Item</Label>
                          <Select 
                            value={orderItem.itemId} 
                            onValueChange={(v) => updateOrderItem(index, 'itemId', v)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select item" />
                            </SelectTrigger>
                            <SelectContent>
                              {items.map(item => (
                                <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Service</Label>
                          <Select 
                            value={orderItem.serviceId} 
                            onValueChange={(v) => updateOrderItem(index, 'serviceId', v)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select service" />
                            </SelectTrigger>
                            <SelectContent>
                              {services.map(service => (
                                <SelectItem key={service.id} value={service.id}>{service.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Quantity</Label>
                          <Input 
                            type="number" 
                            min="0.01" 
                            step="0.01"
                            value={orderItem.quantity}
                            onChange={(e) => updateOrderItem(index, 'quantity', e.target.value)}
                            onBlur={(e) => {
                              // Convert to number on blur, default to 1 if empty/invalid
                              const val = parseFloat(e.target.value);
                              if (!val || val <= 0) {
                                updateOrderItem(index, 'quantity', 1);
                              }
                            }}
                          />
                        </div>
                        <div>
                          <Label>Price</Label>
                          <Input value={`₹${(orderItem.price * (typeof orderItem.quantity === 'string' ? parseFloat(orderItem.quantity) || 0 : orderItem.quantity)).toFixed(2)}`} disabled />
                        </div>
                        <Button 
                          variant="destructive" 
                          size={isMobile ? "sm" : "icon"} 
                          onClick={() => removeOrderItem(index)}
                          className={isMobile ? "w-full" : ""}
                        >
                          <Trash2 className="h-4 w-4" />
                          {isMobile && <span className="ml-2">Remove Item</span>}
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Fixed bottom section */}
              <div className="px-6 pb-6 space-y-6 border-t bg-background">
                <div className="pt-6">
                  {/* Delivery Date */}
                  <div className="space-y-2">
                    <Label>Delivery Date</Label>
                    <Input 
                      type="date"
                      value={deliveryDate} 
                      onChange={(e) => {
                        setDeliveryDate(e.target.value);
                        setDeliveryDateError('');
                      }} 
                      min={new Date().toISOString().split('T')[0]}
                      className={deliveryDateError ? 'border-destructive' : ''}
                    />
                    {deliveryDateError && <p className="text-sm text-destructive">{deliveryDateError}</p>}
                  </div>

                  {/* Total */}
                  <div className="flex justify-between items-center p-4 bg-muted rounded-lg mt-4">
                    <span className="font-semibold">Total Amount:</span>
                    <span className="text-2xl font-bold text-accent">₹{calculateTotal().toFixed(2)}</span>
                  </div>

                  <Button className="w-full bg-accent hover:bg-accent/90 mt-4" onClick={handleCreateOrder}>
                    Create Order
                  </Button>
                </div>
              </div>
              </>
              )}
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and Filters */}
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
          
          <div className="flex gap-2">
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v as OrderStatus | 'all'); setCurrentPage(1); }}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Order Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {ORDER_STATUSES.map(status => (
                  <SelectItem key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={paymentFilter} onValueChange={(v) => { setPaymentFilter(v as PaymentStatus | 'all'); setCurrentPage(1); }}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Payment Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payments</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="unpaid">Unpaid</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Orders List */}
        <Card>
          <CardHeader>
            <CardTitle>All Orders</CardTitle>
            <CardDescription>
              Showing {filteredOrders.length} of {totalOrders} orders (Page {currentPage} of {totalPages})
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-[calc(100vh-400px)] overflow-y-auto">
              {isMobile ? (
                /* Mobile Card View */
                <div className="space-y-3">
                  {filteredOrders.map((order) => (
                    <Card key={order.id} className="p-4 cursor-pointer hover:bg-accent/5" onClick={() => handleViewOrderDetails(order)}>
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="font-semibold text-base">{order.orderNumber}</div>
                            <div className="text-xs text-muted-foreground mt-1">
                              {format(new Date(order.createdAt), 'MMM d, yyyy h:mm a')}
                            </div>
                          </div>
                          <div className="text-lg font-bold">₹{Number(order.totalAmount).toFixed(2)}</div>
                        </div>
                        
                        <div className="flex items-center gap-2 flex-wrap">
                          <div onClick={(e) => e.stopPropagation()}>
                            <Select 
                              value={order.status} 
                              onValueChange={(v) => handleUpdateOrderStatus(order.id, v as OrderStatus)}
                            >
                              <SelectTrigger className="w-32 h-8 text-xs">
                                <StatusBadge status={order.status} />
                              </SelectTrigger>
                              <SelectContent>
                                {ORDER_STATUSES.map(status => (
                                  <SelectItem key={status} value={status}>
                                    <StatusBadge status={status} />
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <StatusBadge status={order.paymentStatus} />
                        </div>

                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <Select
                            value={order.paymentMode || ''}
                            onValueChange={(v) => handleRecordPayment(order.id, v as PaymentMode)}
                            disabled={order.paymentStatus === 'paid'}
                          >
                            <SelectTrigger className="flex-1 h-8 text-xs">
                              <SelectValue placeholder="Record Payment" />
                            </SelectTrigger>
                            <SelectContent>
                              {PAYMENT_MODES.map(mode => (
                                <SelectItem key={mode} value={mode}>
                                  {formatPaymentMode(mode)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleShareWhatsApp(order)}
                            title="Share on WhatsApp"
                            className="shrink-0"
                          >
                            <WhatsAppIcon className="h-4 w-4 text-green-600" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handlePrintReceipt(order)}
                            title="Print Receipt"
                            className="shrink-0"
                          >
                            <Printer className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}

                  {filteredOrders.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      No orders found
                    </div>
                  )}
                </div>
              ) : (
                /* Desktop Table View */
              <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order Number</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment Status</TableHead>
                  <TableHead>Payment Mode</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow
                    key={order.id}
                    className="cursor-pointer"
                    onClick={() => handleViewOrderDetails(order)}
                  >
                    <TableCell className="font-semibold">{order.orderNumber}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(order.createdAt), 'MMM d, yyyy h:mm a')}
                    </TableCell>
                    <TableCell className="font-bold">₹{Number(order.totalAmount).toFixed(2)}</TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Select 
                        value={order.status} 
                        onValueChange={(v) => handleUpdateOrderStatus(order.id, v as OrderStatus)}
                      >
                        <SelectTrigger className="w-32">
                          <StatusBadge status={order.status} />
                        </SelectTrigger>
                        <SelectContent>
                          {ORDER_STATUSES.map(status => (
                            <SelectItem key={status} value={status}>
                              <StatusBadge status={status} />
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={order.paymentStatus} />
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Select
                        value={order.paymentMode || ''}
                        onValueChange={(v) => handleRecordPayment(order.id, v as PaymentMode)}
                        disabled={order.paymentStatus === 'paid'}
                      >
                        <SelectTrigger className="w-40">
                          <SelectValue placeholder="Record Payment" />
                        </SelectTrigger>
                        <SelectContent>
                          {PAYMENT_MODES.map(mode => (
                            <SelectItem key={mode} value={mode}>
                              {formatPaymentMode(mode)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="icon" 
                          onClick={() => handleShareWhatsApp(order)}
                          title="Share on WhatsApp"
                        >
                          <WhatsAppIcon className="h-4 w-4 text-green-600" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon" 
                          onClick={() => handlePrintReceipt(order)}
                          title="Print Receipt"
                        >
                          <Printer className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}

                {filteredOrders.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                      No orders found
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

        {/* Order Details Dialog */}
        <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
            <div className="px-4 pt-3">
              <DialogHeader>
                <DialogTitle>Order Details</DialogTitle>
                <DialogDescription>
                  Complete information about order {selectedOrder?.orderNumber}
                </DialogDescription>
              </DialogHeader>
            </div>
            
            {selectedOrder && (
              <>
                {/* Scrollable content with accordion for mobile */}
                <div className="flex-1 overflow-y-auto min-h-0">
                  {isMobile ? (
                    // Mobile view with accordion
                    <Accordion type="multiple" defaultValue={["items"]} className="px-4">
                      {/* Order Info Accordion */}
                      <AccordionItem value="order-info">
                        <AccordionTrigger className="text-base font-semibold">
                          Order Information
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label className="text-muted-foreground text-xs">Order Number</Label>
                              <p className="font-semibold text-sm">{selectedOrder.orderNumber}</p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground text-xs">Order Date</Label>
                              <p className="font-semibold text-sm">
                                {selectedOrder.createdAt ? format(new Date(selectedOrder.createdAt), 'MMM d, yyyy h:mm a') : 'N/A'}
                              </p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground text-xs">Order Status</Label>
                              <div className="mt-0.5">
                                <StatusBadge status={selectedOrder.status} />
                              </div>
                            </div>
                            <div>
                              <Label className="text-muted-foreground text-xs">Payment Status</Label>
                              <div className="mt-0.5">
                                <StatusBadge status={selectedOrder.paymentStatus} />
                              </div>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      {/* Customer Details Accordion */}
                      <AccordionItem value="customer">
                        <AccordionTrigger className="text-base font-semibold">
                          Customer Details
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="p-3 bg-muted/50 rounded-lg">
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label className="text-muted-foreground text-xs">Name</Label>
                                <p className="font-medium text-sm">{selectedOrder.customer?.name || 'N/A'}</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground text-xs">Phone</Label>
                                <p className="font-medium text-sm">{selectedOrder.customer?.phone || 'N/A'}</p>
                              </div>
                            </div>
                            {selectedOrder.customer?.address && (
                              <div className="mt-3">
                                <Label className="text-muted-foreground text-xs">Address</Label>
                                <p className="font-medium text-sm">{selectedOrder.customer.address}</p>
                              </div>
                            )}
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      {/* Payment Details Accordion */}
                      <AccordionItem value="payment">
                        <AccordionTrigger className="text-base font-semibold">
                          Payment Details
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="p-3 bg-muted/50 rounded-lg">
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label className="text-muted-foreground text-xs">Status</Label>
                                <div className="mt-0.5">
                                  <StatusBadge status={selectedOrder.paymentStatus} />
                                </div>
                              </div>
                              {selectedOrder.paymentMode && (
                                <div>
                                  <Label className="text-muted-foreground text-xs">Payment Mode</Label>
                                  <p className="font-medium text-sm">{formatPaymentMode(selectedOrder.paymentMode)}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      {/* Order Items Accordion - Default Expanded */}
                      <AccordionItem value="items">
                        <AccordionTrigger className="text-base font-semibold">
                          Order Items ({selectedOrder.items?.length || 0})
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-1.5">
                            {selectedOrder.items && selectedOrder.items.length > 0 ? (
                              selectedOrder.items.map((item, index) => (
                                <div key={index} className="flex justify-between items-center p-2.5 bg-muted/50 rounded-lg">
                                  <div>
                                    <p className="font-medium text-sm">{item.itemName || 'Unknown Item'}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {item.serviceName || 'Unknown Service'} × {item.quantity}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-semibold text-sm">₹{(item.unitPrice && item.quantity ? (Number(item.unitPrice) * item.quantity).toFixed(2) : '0.00')}</p>
                                    <p className="text-xs text-muted-foreground">₹{item.unitPrice ? Number(item.unitPrice).toFixed(2) : '0.00'} each</p>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-sm text-muted-foreground">No items found</p>
                            )}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  ) : (
                    // Desktop view - original layout
                    <div className="px-4 pt-3 space-y-2.5">
                      {/* Order Info */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-muted-foreground">Order Number</Label>
                          <p className="font-semibold">{selectedOrder.orderNumber}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Order Date</Label>
                          <p className="font-semibold">
                            {selectedOrder.createdAt ? format(new Date(selectedOrder.createdAt), 'MMM d, yyyy h:mm a') : 'N/A'}
                          </p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Order Status</Label>
                          <div className="mt-0.5">
                            <StatusBadge status={selectedOrder.status} />
                          </div>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Payment Status</Label>
                          <div className="mt-0.5">
                            <StatusBadge status={selectedOrder.paymentStatus} />
                          </div>
                        </div>
                      </div>

                      {/* Customer Info */}
                      <div>
                        <Label className="text-base font-semibold">Customer Details</Label>
                        <div className="mt-1 p-3 bg-muted/50 rounded-lg">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label className="text-muted-foreground text-xs">Name</Label>
                              <p className="font-medium">{selectedOrder.customer?.name || 'N/A'}</p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground text-xs">Phone</Label>
                              <p className="font-medium">{selectedOrder.customer?.phone || 'N/A'}</p>
                            </div>
                          </div>
                          {selectedOrder.customer?.address && (
                            <div className="mt-3">
                              <Label className="text-muted-foreground text-xs">Address</Label>
                              <p className="font-medium text-sm">{selectedOrder.customer.address}</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Payment Info */}
                      <div>
                        <Label className="text-base font-semibold">Payment Details</Label>
                        <div className="mt-1 p-3 bg-muted/50 rounded-lg">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label className="text-muted-foreground text-xs">Status</Label>
                              <div className="mt-0.5">
                                <StatusBadge status={selectedOrder.paymentStatus} />
                              </div>
                            </div>
                            {selectedOrder.paymentMode && (
                              <div>
                                <Label className="text-muted-foreground text-xs">Payment Mode</Label>
                                <p className="font-medium">{formatPaymentMode(selectedOrder.paymentMode)}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div>
                        <Label className="text-base font-semibold">Order Items</Label>
                        <div className="mt-1 space-y-1.5">
                          {selectedOrder.items && selectedOrder.items.length > 0 ? (
                            selectedOrder.items.map((item, index) => (
                              <div key={index} className="flex justify-between items-center p-2.5 bg-muted/50 rounded-lg">
                                <div>
                                  <p className="font-medium">{item.itemName || 'Unknown Item'}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {item.serviceName || 'Unknown Service'} × {item.quantity}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="font-semibold">₹{(item.unitPrice && item.quantity ? (Number(item.unitPrice) * item.quantity).toFixed(2) : '0.00')}</p>
                                  <p className="text-xs text-muted-foreground">₹{item.unitPrice ? Number(item.unitPrice).toFixed(2) : '0.00'} each</p>
                                </div>
                              </div>
                            ))
                          ) : (
                            <p className="text-sm text-muted-foreground">No items found</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Fixed bottom total section */}
                <div className="px-4 pb-3 pt-2.5 border-t bg-background">
                  <div className="flex justify-between items-center">
                    <Label className="text-base font-semibold">Total Amount</Label>
                    <p className="text-2xl font-bold text-accent">₹{Number(selectedOrder.totalAmount).toFixed(2)}</p>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* Hidden Receipt Component for Printing */}
      <div style={{ position: 'absolute', left: '-9999px', top: '0' }}>
        {receiptOrder && receiptOrder.customer && (
          <OrderReceipt
            ref={receiptRef}
            order={receiptOrder}
            customer={{
              id: receiptOrder.customer.id,
              name: receiptOrder.customer.name,
              phone: receiptOrder.customer.phone,
              address: receiptOrder.customer.address,
              createdAt: receiptOrder.createdAt,
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default Orders;
