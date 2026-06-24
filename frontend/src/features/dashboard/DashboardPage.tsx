import { useQuery } from '@tanstack/react-query';
import { Box, Card, CardContent, Typography, Table, TableBody, TableCell, TableHead, TableRow, Paper } from '@mui/material';
import MedicationIcon from '@mui/icons-material/Medication';
import WarningIcon from '@mui/icons-material/Warning';
import ErrorIcon from '@mui/icons-material/Error';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PeopleIcon from '@mui/icons-material/People';
import { dashboardService } from '@/services';
import { PageHeader } from '@/shared/components/PageHeader';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { formatCurrency, formatDate } from '@/shared/utils';

function StatCard({ title, value, icon, color }: { title: string; value: string | number; icon: React.ReactNode; color: string }) {
  return (
    <Card>
      <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${color}15`, color }}>{icon}</Box>
        <Box>
          <Typography variant="body2" color="text.secondary">{title}</Typography>
          <Typography variant="h5" fontWeight={700}>{value}</Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardService.getStats,
  });

  const { data: transactions, isLoading: txLoading } = useQuery({
    queryKey: ['recent-transactions'],
    queryFn: () => dashboardService.getRecentTransactions(10),
  });

  if (statsLoading) return <LoadingSpinner />;

  return (
    <Box>
      <PageHeader title="Dashboard" subtitle="Overview of your pharmacy operations" />

      <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)', lg: 'repeat(5, 1fr)' }} gap={3} mb={4}>
        <StatCard title="Total Medicines" value={stats?.totalMedicines ?? 0} icon={<MedicationIcon />} color="#00897B" />
        <StatCard title="Low Stock" value={stats?.lowStockMedicines ?? 0} icon={<WarningIcon />} color="#FB8C00" />
        <StatCard title="Out of Stock" value={stats?.outOfStockMedicines ?? 0} icon={<ErrorIcon />} color="#E53935" />
        <StatCard title="Today's Sales" value={formatCurrency(stats?.todaySales ?? 0)} icon={<AttachMoneyIcon />} color="#43A047" />
        <StatCard title="Total Customers" value={stats?.totalCustomers ?? 0} icon={<PeopleIcon />} color="#26A69A" />
      </Box>

      <Card>
        <CardContent>
          <Typography variant="h6" mb={2}>Recent Transactions</Typography>
          {txLoading ? (
            <LoadingSpinner />
          ) : (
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
                  {transactions?.map((tx) => (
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
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
