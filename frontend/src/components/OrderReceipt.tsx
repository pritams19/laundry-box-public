import { forwardRef } from 'react';
import { format } from 'date-fns';
import { Order } from '@/lib/api/orders.service';
import { Customer } from '@/lib/api/customers.service';

interface OrderReceiptProps {
  order: Order;
  customer: Customer;
}

const OrderReceipt = forwardRef<HTMLDivElement, OrderReceiptProps>(
  ({ order, customer }, ref) => {
    return (
      <div ref={ref} className="w-full max-w-4xl mx-auto bg-white text-black print:max-w-full">
        {/* Modern Header with Brand Color */}
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white p-3 sm:p-4 print:p-3">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight mb-0.5">YOUR BUSINESS NAME</h1>
              <p className="text-gray-300 text-xs font-medium">Professional Laundry Services</p>
            </div>
            <div className="text-right text-xs sm:text-sm">
              <div className="bg-white text-gray-800 px-2 sm:px-3 py-1 sm:py-1.5 rounded font-bold text-sm sm:text-base">
                INVOICE
              </div>
            </div>
          </div>
        </div>

        {/* Company & Invoice Details Section */}
        <div className="px-3 sm:px-8 py-4 sm:py-6 print:px-6 print:py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8 mb-6 sm:mb-8">
            {/* Company Info */}
            <div>
              <div className="space-y-1">
                <p className="font-bold text-gray-900 text-sm sm:text-base">Your Business Name</p>
                <p className="text-xs sm:text-sm text-gray-600">123 Business Street</p>
                <p className="text-xs sm:text-sm text-gray-600">City, State, ZIP</p>
                <p className="text-xs sm:text-sm text-gray-600 mt-2">
                  <span className="font-medium">Phone:</span> +1 234-567-8900
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Email:</span> contact@yourbusiness.com
                </p>
              </div>
            </div>

            {/* Invoice Details */}
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 sm:mb-3">Invoice Details</h3>
              <div className="bg-gray-50 p-3 sm:p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs sm:text-sm text-gray-600">Invoice Number:</span>
                  <span className="text-xs sm:text-sm font-semibold text-gray-900">#{order.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs sm:text-sm text-gray-600">Date:</span>
                  <span className="text-xs sm:text-sm font-semibold text-gray-900">{format(new Date(order.createdAt), 'MMM dd, yyyy')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs sm:text-sm text-gray-600">Time:</span>
                  <span className="text-xs sm:text-sm font-semibold text-gray-900">{format(new Date(order.createdAt), 'hh:mm a')}</span>
                </div>
                {order.deliveryDate && (
                  <div className="flex justify-between">
                    <span className="text-xs sm:text-sm text-gray-600">Delivery Date:</span>
                    <span className="text-xs sm:text-sm font-semibold text-gray-900">{format(new Date(order.deliveryDate), 'MMM dd, yyyy')}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="text-xs sm:text-sm text-gray-600">Status:</span>
                  <span className="text-xs sm:text-sm font-semibold text-gray-900">{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Info */}
          <div className="mb-6 sm:mb-8">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 sm:mb-3">Bill To</h3>
            <div className="border-l-4 border-gray-800 pl-3 sm:pl-4 bg-gray-50 p-3 sm:p-4 rounded">
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                <span className="font-bold text-gray-900">{customer.name}</span>
                {customer.address && (
                  <>
                    <span className="mx-2">•</span>
                    <span>{customer.address}</span>
                  </>
                )}
                <span className="mx-2">•</span>
                <span>{customer.phone}</span>
              </p>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-6 sm:mb-8">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 sm:mb-3">Order Items</h3>
            
            {/* Single Table View for All Screen Sizes */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-100 border-b border-gray-200">
                      <th className="text-center py-2 sm:py-3 px-2 text-xs font-semibold text-gray-700 uppercase w-12">#</th>
                      <th className="text-left py-2 sm:py-3 px-2 sm:px-4 text-xs font-semibold text-gray-700 uppercase">Item</th>
                      <th className="text-left py-2 sm:py-3 px-2 sm:px-4 text-xs font-semibold text-gray-700 uppercase hidden sm:table-cell">Service</th>
                      <th className="text-center py-2 sm:py-3 px-2 sm:px-4 text-xs font-semibold text-gray-700 uppercase">Qty</th>
                      <th className="text-right py-2 sm:py-3 px-2 sm:px-4 text-xs font-semibold text-gray-700 uppercase hidden sm:table-cell">Unit Price</th>
                      <th className="text-right py-2 sm:py-3 px-2 sm:px-4 text-xs font-semibold text-gray-700 uppercase">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items && order.items.map((item, index) => (
                      <tr key={index} className={`border-b border-gray-100 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                        <td className="py-2 sm:py-3 px-2 text-xs sm:text-sm text-gray-600 text-center">{index + 1}</td>
                        <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm text-gray-900">
                          <div className="font-medium">{item.itemName || 'Unknown Item'}</div>
                          <div className="text-xs text-gray-600 sm:hidden">{item.serviceName || 'Unknown Service'}</div>
                        </td>
                        <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm text-gray-600 hidden sm:table-cell">{item.serviceName || 'Unknown Service'}</td>
                        <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm text-gray-900 text-center font-medium">{item.quantity}</td>
                        <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm text-gray-900 text-right hidden sm:table-cell">₹{Number(item.unitPrice).toFixed(2)}</td>
                        <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm text-gray-900 text-right font-medium">₹{Number(item.lineTotal || item.unitPrice * item.quantity).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Payment Summary */}
          <div className="flex justify-end mb-6 sm:mb-8">
            <div className="w-full sm:max-w-sm">
              <div className="bg-gray-50 rounded-lg p-4 sm:p-6 space-y-3">
                <div className="flex justify-between items-center pb-3 border-b-2 border-gray-300">
                  <span className="text-base sm:text-lg font-bold text-gray-900">Total Amount</span>
                  <span className="text-xl sm:text-2xl font-bold text-gray-800">₹{Number(order.totalAmount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-xs sm:text-sm font-medium text-gray-600">Payment Status:</span>
                  <span className={`text-xs sm:text-sm font-bold px-2 sm:px-3 py-1 rounded ${order.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {order.paymentStatus === 'paid' ? 'PAID' : 'UNPAID'}
                  </span>
                </div>
                {order.paymentMode && (
                  <div className="flex justify-between items-center">
                    <span className="text-xs sm:text-sm text-gray-600">Payment Method:</span>
                    <span className="text-xs sm:text-sm font-medium text-gray-900">
                      {order.paymentMode.toLowerCase() === 'upi' ? 'UPI' : order.paymentMode.charAt(0).toUpperCase() + order.paymentMode.slice(1).replace('_', ' ')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Notes */}
          {order.notes && (
            <div className="mb-6 sm:mb-8">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 sm:mb-3">Additional Notes</h3>
              <div className="border-l-4 border-gray-400 pl-3 sm:pl-4 bg-gray-50 p-3 sm:p-4 rounded">
                <p className="text-xs sm:text-sm text-gray-700">{order.notes}</p>
              </div>
            </div>
          )}

          {/* Terms & Footer */}
          <div className="border-t-2 border-gray-200 pt-4 sm:pt-6 mt-6 sm:mt-8">
            <div className="mb-4 sm:mb-6">
              <h4 className="text-xs font-semibold text-gray-700 uppercase mb-2 sm:mb-3">Terms & Conditions</h4>
              <div className="text-[10px] sm:text-xs text-gray-600 space-y-1 sm:space-y-1.5 leading-relaxed">
                <p><span className="font-semibold">1.</span> Delivery date given, may subject to delays due to unforeseen circumstances beyond our control, including act of God, etc.</p>
                <p><span className="font-semibold">2.</span> We do not accept responsibility for any valuables, which maybe left in the garments given for processing.</p>
                <p><span className="font-semibold">3.</span> In case of garments lost or damaged beyond repair, our liability is limited to 5 times of the processing charges. Claim will not be entertained for loss or damage, due to act of God, accident, theft, etc.</p>
                <p><span className="font-semibold">4.</span> Should any dispute arise about the condition of the garment at the time of receipt, the report from our factory will be final and binding.</p>
                <p><span className="font-semibold">5.</span> All garments accepted in good faith that they are colour-fast and shrink-proof. We cannot accept responsibility for non-fast colours or for shrinkage of garments.</p>
                <p><span className="font-semibold">6.</span> It is a condition precedent no claim will be entertained if not lodged in writing within 24 hours from the time of delivery.</p>
                <p><span className="font-semibold">7.</span> All garments are accepted at owners risk.</p>
              </div>
            </div>
            
            <div className="text-center pt-3 sm:pt-4 border-t border-gray-200">
              <p className="text-[10px] sm:text-xs text-gray-600 font-medium mb-1">It was a pleasure serving you!</p>
              <p className="text-[10px] sm:text-xs text-gray-500">For any queries, contact us at: <span className="font-semibold text-gray-800">+1 234-567-8900</span></p>
              <p className="text-[10px] sm:text-xs text-gray-400 mt-2 sm:mt-3">
                This is a computer-generated invoice • Generated on {format(new Date(), 'MMM dd, yyyy hh:mm a')}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

OrderReceipt.displayName = 'OrderReceipt';

export default OrderReceipt;