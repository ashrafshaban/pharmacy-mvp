import { Chip } from '@mui/material';

const statusColors: Record<string, 'success' | 'warning' | 'error' | 'default' | 'info'> = {
  active: 'success',
  inactive: 'default',
  discontinued: 'error',
  low_stock: 'warning',
  out_of_stock: 'error',
  expired: 'error',
  near_expiry: 'warning',
  critical: 'error',
  warning: 'warning',
  info: 'info',
};

interface StatusChipProps {
  status: string;
  label?: string;
}

export function StatusChip({ status, label }: StatusChipProps) {
  const color = statusColors[status] || 'default';
  return <Chip label={label || status.replace(/_/g, ' ')} color={color} size="small" />;
}
