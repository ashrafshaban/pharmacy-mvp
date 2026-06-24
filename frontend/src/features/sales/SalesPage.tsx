import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box, Grid, Card, CardContent, Typography, TextField, Button,
  Table, TableBody, TableCell, TableHead, TableRow, IconButton, Autocomplete, Divider, Paper,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import { toast } from 'react-toastify';
import { medicineService, customerService, saleService, settingsService } from '@/services';
import { PageHeader } from '@/shared/components/PageHeader';
import { formatCurrency } from '@/shared/utils';
import type { Medicine, Customer } from '@/shared/types';

interface CartItem {
  medicine: Medicine;
  quantity: number;
}

export function SalesPage() {
  const queryClient = useQueryClient();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [quantity, setQuantity] = useState(1);

  const { data: medicines } = useQuery({
    queryKey: ['medicines-sale'],
    queryFn: () => medicineService.getAll({ limit: 100, status: 'active' }),
  });

  const { data: customers } = useQuery({
    queryKey: ['customers-sale'],
    queryFn: () => customerService.getAll({ limit: 100 }),
  });

  const { data: settings } = useQuery({
    queryKey: ['alert-settings'],
    queryFn: settingsService.getAlertSettings,
  });

  const taxRate = settings?.tax_rate ?? 0.1;
  const subtotal = cart.reduce((sum, item) => sum + item.medicine.selling_price * item.quantity, 0);
  const taxAmount = Math.round(subtotal * taxRate * 100) / 100;
  const grandTotal = Math.round((subtotal + taxAmount) * 100) / 100;

  const checkoutMutation = useMutation({
    mutationFn: () => saleService.create({
      customer_id: customer?.id || null,
      items: cart.map((item) => ({ medicine_id: item.medicine.id, quantity: item.quantity })),
    }),
    onSuccess: (sale) => {
      toast.success(`Sale completed! ${sale.transaction_number}`);
      setCart([]);
      setCustomer(null);
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['recent-transactions'] });
    },
    onError: (err: Error) => toast.error(err.message || 'Checkout failed'),
  });

  const addToCart = () => {
    if (!selectedMedicine) return;
    if (selectedMedicine.current_stock < quantity) {
      toast.error('Insufficient stock');
      return;
    }
    const existing = cart.find((c) => c.medicine.id === selectedMedicine.id);
    if (existing) {
      setCart(cart.map((c) =>
        c.medicine.id === selectedMedicine.id
          ? { ...c, quantity: c.quantity + quantity }
          : c
      ));
    } else {
      setCart([...cart, { medicine: selectedMedicine, quantity }]);
    }
    setSelectedMedicine(null);
    setQuantity(1);
  };

  const availableMedicines = medicines?.data.filter(
    (m) => m.status === 'active' && m.current_stock > 0
  ) ?? [];

  return (
    <Box>
      <PageHeader title="Point of Sale" subtitle="Create new sales transactions" />

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>Add Items</Typography>
              <Autocomplete
                options={availableMedicines}
                getOptionLabel={(m) => `${m.name} (${m.sku}) - ${formatCurrency(m.selling_price)}`}
                value={selectedMedicine}
                onChange={(_, v) => setSelectedMedicine(v)}
                renderInput={(params) => <TextField {...params} label="Search Medicine" />}
                sx={{ mb: 2 }}
              />
              <Box display="flex" gap={2} alignItems="center">
                <TextField
                  type="number" label="Quantity" value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  inputProps={{ min: 1 }} sx={{ width: 120 }}
                />
                <Button variant="contained" startIcon={<AddIcon />} onClick={addToCart} disabled={!selectedMedicine}>
                  Add to Cart
                </Button>
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" mb={2}>Cart</Typography>
              {cart.length === 0 ? (
                <Typography color="text.secondary">No items in cart</Typography>
              ) : (
                <Paper variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Medicine</TableCell>
                        <TableCell align="right">Qty</TableCell>
                        <TableCell align="right">Price</TableCell>
                        <TableCell align="right">Total</TableCell>
                        <TableCell />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {cart.map((item) => (
                        <TableRow key={item.medicine.id}>
                          <TableCell>{item.medicine.name}</TableCell>
                          <TableCell align="right">{item.quantity}</TableCell>
                          <TableCell align="right">{formatCurrency(item.medicine.selling_price)}</TableCell>
                          <TableCell align="right">{formatCurrency(item.medicine.selling_price * item.quantity)}</TableCell>
                          <TableCell align="right">
                            <IconButton size="small" color="error" onClick={() => setCart(cart.filter((c) => c.medicine.id !== item.medicine.id))}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Paper>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>Checkout</Typography>
              <Autocomplete
                options={customers?.data ?? []}
                getOptionLabel={(c) => c.name}
                value={customer}
                onChange={(_, v) => setCustomer(v)}
                renderInput={(params) => <TextField {...params} label="Customer (optional)" />}
                sx={{ mb: 3 }}
              />
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography>Subtotal</Typography>
                <Typography>{formatCurrency(subtotal)}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography>Tax ({(taxRate * 100).toFixed(0)}%)</Typography>
                <Typography>{formatCurrency(taxAmount)}</Typography>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Box display="flex" justifyContent="space-between" mb={3}>
                <Typography variant="h6">Grand Total</Typography>
                <Typography variant="h6" color="primary">{formatCurrency(grandTotal)}</Typography>
              </Box>
              <Button
                fullWidth variant="contained" size="large"
                startIcon={<PointOfSaleIcon />}
                disabled={cart.length === 0 || checkoutMutation.isPending}
                onClick={() => checkoutMutation.mutate()}
              >
                {checkoutMutation.isPending ? 'Processing...' : 'Complete Sale'}
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
