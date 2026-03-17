/**
 * WhatsApp Integration Utility
 * Uses WhatsApp URL scheme for no-cost message sharing
 */

export interface OrderWhatsAppData {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  status: string;
  deliveryDate?: string;
  items?: Array<{
    itemName: string;
    serviceName: string;
    quantity: number;
    price: number;
  }>;
}

export interface PaymentReminderData {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  pendingAmount?: number;
}

/**
 * Formats a phone number for WhatsApp (removes +91, spaces, and special chars)
 */
export const formatPhoneForWhatsApp = (phone: string): string => {
  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');
  
  // If it starts with 91 and has more than 10 digits, it's already formatted
  if (cleaned.startsWith('91') && cleaned.length > 10) {
    return cleaned;
  }
  
  // If it's a 10-digit number, add country code
  if (cleaned.length === 10) {
    return '91' + cleaned;
  }
  
  return cleaned;
};

/**
 * Generates WhatsApp URL for order confirmation
 */
export const generateOrderConfirmationLink = (order: OrderWhatsAppData): string => {
  const phone = formatPhoneForWhatsApp(order.customerPhone);
  const invoiceUrl = `${window.location.origin}/invoice/${order.orderNumber}`;
  
  let message = `*LaundryBox - Order Confirmation*\n\n`;
  message += `Hello ${order.customerName}!\n\n`;
  message += `Your order *${order.orderNumber}* has been received successfully.\n\n`;
  message += `*View Invoice & Details:*\n${invoiceUrl}\n\n`;
  message += `Thank you for choosing us! \n`;

  
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${phone}?text=${encodedMessage}`;
};

/**
 * Generates WhatsApp URL for payment reminder
 */
export const generatePaymentReminderLink = (data: PaymentReminderData): string => {
  const phone = formatPhoneForWhatsApp(data.customerPhone);
  const invoiceUrl = `${window.location.origin}/invoice/${data.orderNumber}`;
  
  const pendingAmount = data.pendingAmount && data.pendingAmount > 0 
    ? data.pendingAmount 
    : data.totalAmount;
  
  let message = `*LaundryBox - Payment Reminder*\n\n`;
  message += `Hello ${data.customerName}!\n\n`;
  message += `Gentle reminder for order *${data.orderNumber}*\n`;
  message += `Pending Amount: *₹${pendingAmount.toFixed(2)}*\n\n`;
  message += `*View Invoice:*\n${invoiceUrl}\n\n`;
  message += `Thank you! \n`;
  
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${phone}?text=${encodedMessage}`;
};

/**
 * Opens WhatsApp with pre-filled message
 */
export const openWhatsApp = (url: string): void => {
  window.open(url, '_blank', 'noopener,noreferrer');
};
