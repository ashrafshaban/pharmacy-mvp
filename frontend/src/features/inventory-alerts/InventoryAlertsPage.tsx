import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box, Tabs, Tab, Table, TableBody, TableCell, TableHead, TableRow, Paper,
  Button, TablePagination,
} from '@mui/material';
import { inventoryAlertService } from '@/services';
import { PageHeader } from '@/shared/components/PageHeader';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { StatusChip } from '@/shared/components/StatusChip';
import { formatDate } from '@/shared/utils';
import { toast } from 'react-toastify';

const alertTypes = [
  { value: '', label: 'All Alerts' },
  { value: 'low_stock', label: 'Low Stock' },
  { value: 'out_of_stock', label: 'Out of Stock' },
  { value: 'expired', label: 'Expired' },
  { value: 'near_expiry', label: 'Near Expiry' },
];

export function InventoryAlertsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const alertType = alertTypes[tab].value;

  const { data, isLoading } = useQuery({
    queryKey: ['inventory-alerts', tab, page, rowsPerPage],
    queryFn: () => inventoryAlertService.getAll({
      page: page + 1,
      limit: rowsPerPage,
      alertType: alertType || undefined,
    }),
  });

  const resolveMutation = useMutation({
    mutationFn: (id: number) => inventoryAlertService.resolve(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-alerts'] });
      toast.success('Alert resolved');
    },
  });

  return (
    <Box>
      <PageHeader title="Inventory Alerts" subtitle="Monitor stock and expiry warnings" />

      <Tabs value={tab} onChange={(_, v) => { setTab(v); setPage(0); }} sx={{ mb: 3 }}>
        {alertTypes.map((t) => <Tab key={t.value} label={t.label} />)}
      </Tabs>

      {isLoading ? <LoadingSpinner /> : (
        <Paper variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Medicine</TableCell>
                <TableCell>SKU</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Message</TableCell>
                <TableCell>Severity</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data?.data.map((alert) => (
                <TableRow key={alert.id} hover>
                  <TableCell>{alert.medicine_name}</TableCell>
                  <TableCell>{alert.sku}</TableCell>
                  <TableCell><StatusChip status={alert.alert_type} /></TableCell>
                  <TableCell>{alert.message}</TableCell>
                  <TableCell><StatusChip status={alert.severity} /></TableCell>
                  <TableCell>{formatDate(alert.created_at)}</TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => resolveMutation.mutate(alert.id)}>Resolve</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            component="div" count={data?.total ?? 0} page={page}
            onPageChange={(_, p) => setPage(p)} rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value)); setPage(0); }}
          />
        </Paper>
      )}
    </Box>
  );
}
