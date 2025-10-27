import React from 'react';
import {
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Box,
  Typography,
  IconButton,
} from '@mui/material';
import {
  Receipt as ReceiptIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const SalesTable = ({ 
  sales, 
  onViewDetails 
}) => {
  const getStatusColor = (status) => {
    return status === 'completada' ? 'success' : 'error';
  };

  const getPaymentMethodText = (method) => {
    const methods = {
      efectivo: 'Efectivo',
      tarjeta_debito: 'Tarjeta Débito',
      tarjeta_credito: 'Tarjeta Crédito',
      transferencia: 'Transferencia'
    };
    return methods[method] || method;
  };

  if (sales.length === 0) {
    return (
      <Card>
        <CardContent>
          <Box textAlign="center" py={4}>
            <ReceiptIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography color="textSecondary" gutterBottom>
              No hay ventas registradas
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>N° Venta</TableCell>
                <TableCell>Fecha</TableCell>
                <TableCell>Cliente</TableCell>
                <TableCell>Productos</TableCell>
                <TableCell>Total</TableCell>
                <TableCell>Pago</TableCell>
                <TableCell>Vendedor</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sales.map((sale) => (
                <TableRow key={sale._id}>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {sale.saleNumber}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {format(new Date(sale.createdAt), 'dd/MM/yyyy HH:mm', { locale: es })}
                  </TableCell>
                  <TableCell>
                    {sale.customer?.name || 'Cliente general'}
                    {sale.customer?.dni && (
                      <Typography variant="caption" display="block" color="textSecondary">
                        DNI: {sale.customer.dni}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {sale.items.length} productos
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {sale.items[0]?.productName}
                      {sale.items.length > 1 && ` +${sale.items.length - 1} más`}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight="bold" color="success.main">
                      ${sale.total.toFixed(2)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={getPaymentMethodText(sale.paymentMethod)} 
                      size="small" 
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{sale.seller}</TableCell>
                  <TableCell>
                    <Chip
                      label={sale.status}
                      color={getStatusColor(sale.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton 
                      size="small" 
                      color="primary"
                      onClick={() => onViewDetails(sale)}
                    >
                      <ViewIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
};

export default SalesTable;