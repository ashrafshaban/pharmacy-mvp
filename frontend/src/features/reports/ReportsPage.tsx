import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box, Card, CardContent, Typography, Tabs, Tab, Table, TableBody, TableCell,
  TableHead, TableRow, Paper, Button, Grid, MenuItem, TextField,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import { reportService } from '@/services';
import { PageHeader } from '@/shared/components/PageHeader';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { formatCurrency, formatDate, downloadCsv } from '@/shared/utils';

export function ReportsPage() {
  const [reportTab, setReportTab] = useState(0);
  const [salesPeriod, setSalesPeriod] = useState('daily');
  const [inventoryType, setInventoryType] = useState('current');

  const { data: salesReport, isLoading: salesLoading } = useQuery({
    queryKey: ['sales-report', salesPeriod],
    queryFn: () => reportService.getSalesReport(salesPeriod),
    enabled: reportTab === 0,
  });

  const { data: inventoryReport, isLoading: inventoryLoading } = useQuery({
    queryKey: ['inventory-report', inventoryType],
    queryFn: () => reportService.getInventoryReport(inventoryType),
    enabled: reportTab === 1,
  });

  const handleExportSales = async () => {
    try {
      const csv = await reportService.exportSalesCsv(salesPeriod);
      downloadCsv(`sales-report-${salesPeriod}.csv`, csv);
    } catch {
      if (salesReport) {
        const headers = 'Transaction #,Customer,Subtotal,Tax,Grand Total,Date\n';
        const rows = salesReport.transactions.map((t) =>
          `${t.transaction_number},${t.customer_name || 'Walk-in'},${t.subtotal},${t.tax_amount},${t.grand_total},${t.created_at}`
        ).join('\n');
        downloadCsv(`sales-report-${salesPeriod}.csv`, headers + rows);
      }
    }
  };

  const handleExportInventory = async () => {
    try {
      const csv = await reportService.exportInventoryCsv(inventoryType);
      downloadCsv(`inventory-report-${inventoryType}.csv`, csv);
    } catch {
      if (inventoryReport) {
        const headers = 'SKU,Name,Category,Stock,Reorder Level,Expiry,Selling Price\n';
        const rows = inventoryReport.items.map((m) =>
          `${m.sku},${m.name},${m.category_name || ''},${m.current_stock},${m.reorder_level},${m.expiry_date},${m.selling_price}`
        ).join('\n');
        downloadCsv(`inventory-report-${inventoryType}.csv`, headers + rows);
      }
    }
  };

  return (
    <Box>
      <PageHeader title="Reports" subtitle="View and export pharmacy reports" />

      <Tabs value={reportTab} onChange={(_, v) => setReportTab(v)} sx={{ mb: 3 }}>
        <Tab label="Sales Report" />
        <Tab label="Inventory Report" />
      </Tabs>

      {reportTab === 0 && (
        <Box>
          <Box display="flex" gap={2} mb={3} alignItems="center">
            <TextField select size="small" label="Period" value={salesPeriod} onChange={(e) => setSalesPeriod(e.target.value)} sx={{ minWidth: 150 }}>
              <MenuItem value="daily">Daily</MenuItem>
              <MenuItem value="weekly">Weekly</MenuItem>
              <MenuItem value="monthly">Monthly</MenuItem>
            </TextField>
            <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleExportSales}>Export CSV</Button>
          </Box>

          {salesLoading ? <LoadingSpinner /> : (
            <>
              <Grid container spacing={2} mb={3}>
                <Grid item xs={6} md={3}>
                  <Card><CardContent>
                    <Typography variant="body2" color="text.secondary">Transactions</Typography>
                    <Typography variant="h5">{salesReport?.summary.transaction_count}</Typography>
                  </CardContent></Card>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Card><CardContent>
                    <Typography variant="body2" color="text.secondary">Subtotal</Typography>
                    <Typography variant="h5">{formatCurrency(salesReport?.summary.subtotal ?? 0)}</Typography>
                  </CardContent></Card>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Card><CardContent>
                    <Typography variant="body2" color="text.secondary">Tax</Typography>
                    <Typography variant="h5">{formatCurrency(salesReport?.summary.tax_amount ?? 0)}</Typography>
                  </CardContent></Card>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Card><CardContent>
                    <Typography variant="body2" color="text.secondary">Grand Total</Typography>
                    <Typography variant="h5" color="primary">{formatCurrency(salesReport?.summary.grand_total ?? 0)}</Typography>
                  </CardContent></Card>
                </Grid>
              </Grid>

              <Paper variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Transaction #</TableCell>
                      <TableCell>Customer</TableCell>
                      <TableCell align="right">Total</TableCell>
                      <TableCell>Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {salesReport?.transactions.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell>{tx.transaction_number}</TableCell>
                        <TableCell>{tx.customer_name || 'Walk-in'}</TableCell>
                        <TableCell align="right">{formatCurrency(tx.grand_total)}</TableCell>
                        <TableCell>{formatDate(tx.created_at)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
            </>
          )}
        </Box>
      )}

      {reportTab === 1 && (
        <Box>
          <Box display="flex" gap={2} mb={3} alignItems="center">
            <TextField select size="small" label="Report Type" value={inventoryType} onChange={(e) => setInventoryType(e.target.value)} sx={{ minWidth: 180 }}>
              <MenuItem value="current">Current Stock</MenuItem>
              <MenuItem value="low">Low Stock</MenuItem>
              <MenuItem value="expired">Expired</MenuItem>
            </TextField>
            <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleExportInventory}>Export CSV</Button>
            <Typography variant="body2" color="text.secondary">{inventoryReport?.count ?? 0} items</Typography>
          </Box>

          {inventoryLoading ? <LoadingSpinner /> : (
            <Paper variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>SKU</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell align="right">Stock</TableCell>
                    <TableCell>Expiry</TableCell>
                    <TableCell align="right">Price</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {inventoryReport?.items.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell>{m.sku}</TableCell>
                      <TableCell>{m.name}</TableCell>
                      <TableCell>{m.category_name}</TableCell>
                      <TableCell align="right">{m.current_stock}</TableCell>
                      <TableCell>{formatDate(m.expiry_date)}</TableCell>
                      <TableCell align="right">{formatCurrency(m.selling_price)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          )}
        </Box>
      )}
    </Box>
  );
}
