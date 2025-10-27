import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Typography,
  FormControlLabel,
  Checkbox,
  MenuItem,
} from '@mui/material';

const ProductForm = ({
  open,
  onClose,
  productForm,
  onFormChange,
  onSave,
  editingProduct,
  loading = false
}) => {
  const categories = [
    { value: 'medicamento', label: 'Medicamento' },
    { value: 'cuidado_personal', label: 'Cuidado Personal' },
    { value: 'suplemento', label: 'Suplemento' },
    { value: 'equipo_medico', label: 'Equipo Médico' },
    { value: 'otros', label: 'Otros' },
  ];

  const handleChange = (field, value) => {
    onFormChange({
      ...productForm,
      [field]: value
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h6">
          {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Nombre del Producto"
              value={productForm.name}
              onChange={(e) => handleChange('name', e.target.value)}
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Código"
              value={productForm.code}
              onChange={(e) => handleChange('code', e.target.value.toUpperCase())}
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              select
              label="Categoría"
              value={productForm.category}
              onChange={(e) => handleChange('category', e.target.value)}
              required
            >
              {categories.map((category) => (
                <MenuItem key={category.value} value={category.value}>
                  {category.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Proveedor"
              value={productForm.supplier}
              onChange={(e) => handleChange('supplier', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Precio de Venta"
              type="number"
              value={productForm.price}
              onChange={(e) => handleChange('price', parseFloat(e.target.value) || 0)}
              InputProps={{ startAdornment: <Typography>$</Typography> }}
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Costo"
              type="number"
              value={productForm.cost}
              onChange={(e) => handleChange('cost', parseFloat(e.target.value) || 0)}
              InputProps={{ startAdornment: <Typography>$</Typography> }}
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Stock Inicial"
              type="number"
              value={productForm.stock}
              onChange={(e) => handleChange('stock', parseInt(e.target.value) || 0)}
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Stock Mínimo"
              type="number"
              value={productForm.minStock}
              onChange={(e) => handleChange('minStock', parseInt(e.target.value) || 5)}
              required
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Descripción"
              multiline
              rows={3}
              value={productForm.description}
              onChange={(e) => handleChange('description', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Código de Barras"
              value={productForm.barcode}
              onChange={(e) => handleChange('barcode', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Fecha de Vencimiento"
              type="date"
              value={productForm.expirationDate}
              onChange={(e) => handleChange('expirationDate', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={productForm.requiresPrescription}
                  onChange={(e) => handleChange('requiresPrescription', e.target.checked)}
                />
              }
              label="Requiere Receta Médica"
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button 
          variant="contained" 
          onClick={onSave}
          disabled={loading || !productForm.name || !productForm.code || !productForm.price}
        >
          {loading ? 'Guardando...' : (editingProduct ? 'Actualizar' : 'Crear') + ' Producto'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ProductForm;