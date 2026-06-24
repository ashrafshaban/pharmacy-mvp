import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box, Button, TextField, Table, TableBody, TableCell, TableHead, TableRow, Paper,
  Dialog, DialogTitle, DialogContent, DialogActions, MenuItem, TablePagination, IconButton, Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import { medicineService, categoryService } from '@/services';
import { PageHeader } from '@/shared/components/PageHeader';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { StatusChip } from '@/shared/components/StatusChip';
import { formatCurrency, formatDate } from '@/shared/utils';
import type { Medicine } from '@/shared/types';

const schema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  generic_name: z.string().optional(),
  category_id: z.coerce.number().positive(),
  manufacturer: z.string().optional(),
  batch_number: z.string().optional(),
  expiry_date: z.string().min(1),
  purchase_price: z.coerce.number().min(0),
  selling_price: z.coerce.number().min(0),
  current_stock: z.coerce.number().int().min(0),
  reorder_level: z.coerce.number().int().min(0),
  prescription_required: z.boolean(),
  status: z.enum(['active', 'inactive', 'discontinued']),
});

type FormData = z.infer<typeof schema>;

export function MedicinesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Medicine | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['medicines', page, rowsPerPage, search, categoryFilter],
    queryFn: () => medicineService.getAll({
      page: page + 1,
      limit: rowsPerPage,
      search: search || undefined,
      categoryId: categoryFilter ? Number(categoryFilter) : undefined,
    }),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories-all'],
    queryFn: categoryService.getAllSimple,
  });

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'active', prescription_required: false, reorder_level: 10, current_stock: 0 },
  });

  const saveMutation = useMutation({
    mutationFn: (formData: FormData) =>
      editing ? medicineService.update(editing.id, formData) : medicineService.create(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
      toast.success(editing ? 'Medicine updated' : 'Medicine created');
      setDialogOpen(false);
      setEditing(null);
    },
    onError: () => toast.error('Failed to save medicine'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => medicineService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
      toast.success('Medicine deleted');
      setDeleteId(null);
    },
  });

  const openCreate = () => {
    setEditing(null);
    reset({ status: 'active', prescription_required: false, reorder_level: 10, current_stock: 0 });
    setDialogOpen(true);
  };

  const openEdit = (med: Medicine) => {
    setEditing(med);
    reset({
      sku: med.sku,
      name: med.name,
      generic_name: med.generic_name || '',
      category_id: med.category_id,
      manufacturer: med.manufacturer || '',
      batch_number: med.batch_number || '',
      expiry_date: med.expiry_date,
      purchase_price: med.purchase_price,
      selling_price: med.selling_price,
      current_stock: med.current_stock,
      reorder_level: med.reorder_level,
      prescription_required: !!med.prescription_required,
      status: med.status,
    });
    setDialogOpen(true);
  };

  return (
    <Box>
      <PageHeader
        title="Medicines"
        subtitle="Manage medicine inventory"
        action={<Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>Add Medicine</Button>}
      />

      <Box display="flex" gap={2} mb={3} flexWrap="wrap">
        <TextField
          size="small"
          placeholder="Search medicines..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }}
          sx={{ minWidth: 250 }}
        />
        <TextField
          select size="small" label="Category" value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); setPage(0); }}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">All Categories</MenuItem>
          {categories?.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
        </TextField>
      </Box>

      {isLoading ? <LoadingSpinner /> : (
        <Paper variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>SKU</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Category</TableCell>
                <TableCell align="right">Stock</TableCell>
                <TableCell align="right">Price</TableCell>
                <TableCell>Expiry</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data?.data.map((med) => (
                <TableRow key={med.id} hover>
                  <TableCell>{med.sku}</TableCell>
                  <TableCell>
                    {med.name}
                    {med.prescription_required ? <Chip label="Rx" size="small" color="warning" sx={{ ml: 1 }} /> : null}
                  </TableCell>
                  <TableCell>{med.category_name}</TableCell>
                  <TableCell align="right">
                    <Box color={med.current_stock === 0 ? 'error.main' : med.current_stock <= med.reorder_level ? 'warning.main' : 'inherit'}>
                      {med.current_stock}
                    </Box>
                  </TableCell>
                  <TableCell align="right">{formatCurrency(med.selling_price)}</TableCell>
                  <TableCell>{formatDate(med.expiry_date)}</TableCell>
                  <TableCell><StatusChip status={med.status} /></TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => openEdit(med)}><EditIcon fontSize="small" /></IconButton>
                    <IconButton size="small" color="error" onClick={() => setDeleteId(med.id)}><DeleteIcon fontSize="small" /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={data?.total ?? 0}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value)); setPage(0); }}
          />
        </Paper>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editing ? 'Edit Medicine' : 'Add Medicine'}</DialogTitle>
        <form onSubmit={handleSubmit((d) => saveMutation.mutate(d))}>
          <DialogContent>
            <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2}>
              <TextField label="SKU" {...register('sku')} error={!!errors.sku} helperText={errors.sku?.message} />
              <TextField label="Name" {...register('name')} error={!!errors.name} helperText={errors.name?.message} />
              <TextField label="Generic Name" {...register('generic_name')} />
              <Controller name="category_id" control={control} render={({ field }) => (
                <TextField select label="Category" {...field} error={!!errors.category_id}>
                  {categories?.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                </TextField>
              )} />
              <TextField label="Manufacturer" {...register('manufacturer')} />
              <TextField label="Batch Number" {...register('batch_number')} />
              <TextField label="Expiry Date" type="date" {...register('expiry_date')} InputLabelProps={{ shrink: true }} />
              <TextField label="Purchase Price" type="number" {...register('purchase_price')} />
              <TextField label="Selling Price" type="number" {...register('selling_price')} />
              <TextField label="Current Stock" type="number" {...register('current_stock')} />
              <TextField label="Reorder Level" type="number" {...register('reorder_level')} />
              <Controller name="status" control={control} render={({ field }) => (
                <TextField select label="Status" {...field}>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                  <MenuItem value="discontinued">Discontinued</MenuItem>
                </TextField>
              )} />
              <Controller name="prescription_required" control={control} render={({ field }) => (
                <TextField select label="Prescription Required" value={field.value ? 'yes' : 'no'}
                  onChange={(e) => field.onChange(e.target.value === 'yes')}>
                  <MenuItem value="no">No</MenuItem>
                  <MenuItem value="yes">Yes</MenuItem>
                </TextField>
              )} />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saveMutation.isPending}>Save</Button>
          </DialogActions>
        </form>
      </Dialog>

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Medicine"
        message="Are you sure you want to delete this medicine?"
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
        loading={deleteMutation.isPending}
      />
    </Box>
  );
}
