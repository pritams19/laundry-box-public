import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Download, Printer, Loader2 } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import OrderReceipt from '@/components/OrderReceipt';
import apiClient from '@/lib/api/client';
import { Order } from '@/lib/api/orders.service';
import { OrderStatus, PaymentStatus, PaymentMode } from '@/types/database';

interface PublicInvoiceData {
  order: {
    id: string;
    orderNumber: string;
    customerId: string;
    status: string;
    paymentStatus: string;
    paymentMode?: string;
    totalAmount: number;
    createdAt: string;
    customerName?: string;
    customerPhone?: string;
    customerAddress?: string;
  };
  items: Array<{
    id: string;
    itemId: string;
    serviceId: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    itemName?: string;
    serviceName?: string;
  }>;
}

const PublicInvoice = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [data, setData] = useState<PublicInvoiceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const receiptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchInvoice = async () => {
      if (!orderNumber) {
        setError('Order number is missing');
        setIsLoading(false);
        return;
      }

      try {
        const response = await apiClient.get(`/orders/public/${orderNumber}`);
        setData(response.data.data);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load invoice';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInvoice();
  }, [orderNumber]);

  const handlePrint = useReactToPrint({
    contentRef: receiptRef,
  });

  const handleDownload = () => {
    handlePrint();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
          <p className="mt-4 text-gray-600">Loading invoice...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Invoice Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The requested invoice could not be found.'}</p>
          <p className="text-sm text-gray-500">
            Order Number: <span className="font-mono font-semibold">{orderNumber}</span>
          </p>
        </div>
      </div>
    );
  }

  const customer = {
    id: data.order.customerId,
    name: data.order.customerName || 'N/A',
    phone: data.order.customerPhone || 'N/A',
    address: data.order.customerAddress,
    createdAt: data.order.createdAt,
  };

  const order: Order = {
    ...data.order,
    status: data.order.status as OrderStatus,
    paymentStatus: data.order.paymentStatus as PaymentStatus,
    paymentMode: data.order.paymentMode as PaymentMode | undefined,
    items: data.items,
    customer,
    updatedAt: data.order.createdAt,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header with actions */}
      <div className="bg-white border-b border-gray-200 print:hidden">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-3 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
          <div className="flex-1">
            <h1 className="text-lg sm:text-xl font-bold text-gray-900">Invoice</h1>
            <p className="text-xs sm:text-sm text-gray-600">Order #{orderNumber}</p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={handlePrint}
              className="flex items-center gap-2 flex-1 sm:flex-initial"
              size="sm"
            >
              <Printer className="h-4 w-4" />
              <span className="hidden sm:inline">Print</span>
            </Button>
            <Button
              onClick={handleDownload}
              className="flex items-center gap-2 flex-1 sm:flex-initial"
              size="sm"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Download</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Invoice content */}
      <div className="max-w-4xl mx-auto p-2 sm:p-4 print:p-0">
        <div className="bg-white rounded-lg shadow-lg print:shadow-none print:rounded-none overflow-hidden">
          <OrderReceipt ref={receiptRef} order={order} customer={customer} />
        </div>

        {/* Footer info */}
        <div className="mt-6 text-center text-sm text-gray-500 print:hidden">
          <p className="mt-4 text-xs text-gray-400">
            © {new Date().getFullYear()} LaundryBox. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PublicInvoice;
