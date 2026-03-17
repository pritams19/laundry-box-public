import { cn } from '@/lib/utils';
import { OrderStatus, PaymentStatus } from '@/types/database';

interface StatusBadgeProps {
  status: OrderStatus | PaymentStatus;
  className?: string;
}

const orderStatusConfig: Record<OrderStatus, { label: string; className: string }> = {
  received: { label: 'Received', className: 'bg-status-received/10 text-status-received border-status-received/20' },
  processing: { label: 'Processing', className: 'bg-status-processing/10 text-status-processing border-status-processing/20' },
  ready: { label: 'Ready', className: 'bg-status-ready/10 text-status-ready border-status-ready/20' },
  delivered: { label: 'Delivered', className: 'bg-status-delivered/10 text-status-delivered border-status-delivered/20' },
  cancelled: { label: 'Cancelled', className: 'bg-destructive/10 text-destructive border-destructive/20' },
};

const paymentStatusConfig: Record<PaymentStatus, { label: string; className: string }> = {
  paid: { label: 'Paid', className: 'bg-success/10 text-success border-success/20' },
  unpaid: { label: 'Unpaid', className: 'bg-destructive/10 text-destructive border-destructive/20' },
};

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  const isOrderStatus = status in orderStatusConfig;
  const config = isOrderStatus 
    ? orderStatusConfig[status as OrderStatus] 
    : paymentStatusConfig[status as PaymentStatus];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
};
