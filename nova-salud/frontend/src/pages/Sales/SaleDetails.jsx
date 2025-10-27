import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Divider,
  Grid,
  Chip,
} from '@mui/material';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const SaleDetails = ({ 
  sale, 
  open, 
  onClose 
}) => {
  if (!sale) return null;

  const getPaymentMethodText = (method) => {
    const methods = {
      efectivo: 'Efectivo',
      tarjeta_debito: 'Tarjeta Débito',
      tarjeta_credito: 'Tarjeta Crédito',
      transferencia: 'Transferencia'
    };
    return methods[method] || method;
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h6">
          Detalles de Venta: {sale.saleNumber}
        </Typography>
      </DialogTitle>
      <DialogContent>
        {/* Información general */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="textSecondary">
              Fecha
            </Typography>
            <Typography variant="body1">
              {format(new Date(sale.createdAt), 'dd/MM/yyyy HH:mm', { locale: es })}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="textSecondary">
              Vendedor
            </Typography>
            <Typography variant="body1">
              {sale.seller}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="textSecondary">
              Método de Pago
            </Typography>
            <Chip 
              label={getPaymentMethodText(sale.paymentMethod)} 
              size="small" 
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="textSecondary">
              Estado
            </Typography>
            <Chip
              label={sale.status}
              color={sale.status === 'completada' ? 'success' : 'error'}
              size="small"
            />
          </Grid>
        </Grid>

        {/* Información del cliente */}
        {sale.customer?.name && (
          <>
            <Typography variant="h6" gutterBottom>
              Información del Cliente
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="textSecondary">
                  Nombre
                </Typography>
                <Typography variant="body1">
                  {sale.customer.name}
                </Typography>
              </Grid>
              {sale.customer.dni && (
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    DNI
                  </Typography>
                  <Typography variant="body1">
                    {sale.customer.dni}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </>
        )}

        {/* Productos */}
        <Typography variant="h6" gutterBottom>
          Productos Vendidos
        </Typography>
        <Box sx={{ mb: 2 }}>
          {sale.items.map((item, index) => (
            <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={6}>
                  <Typography variant="body1" fontWeight="bold">
                    {item.productName}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Código: {item.productCode}
                  </Typography>
                </Grid>
                <Grid item xs={2}>
                  <Typography variant="body2">
                    Cantidad: {item.quantity}
                  </Typography>
                </Grid>
                <Grid item xs={2}>
                  <Typography variant="body2">
                    Precio: ${item.unitPrice}
                  </Typography>
                </Grid>
                <Grid item xs={2}>
                  <Typography variant="body1" fontWeight="bold" color="primary">
                    ${item.subtotal}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          ))}
        </Box>

        {/* Total */}
        <Divider sx={{ my: 2 }} />
        <Box sx={{ textAlign: 'right' }}>
          <Typography variant="h5" color="success.main" fontWeight="bold">
            Total: ${sale.total.toFixed(2)}
          </Typography>
        </Box>

        {/* Notas */}
        {sale.notes && (
          <>
            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
              Notas
            </Typography>
            <Typography variant="body2" sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
              {sale.notes}
            </Typography>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
};

export default SaleDetails;