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
  IconButton,
  Box,
  Typography,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';

const ProductTable = ({ 
  products, 
  onEditProduct, 
  onDeleteProduct 
}) => {
  const getStockColor = (stock, minStock) => {
    if (stock === 0) return 'error';
    if (stock <= minStock) return 'warning';
    return 'success';
  };

  const getStockText = (stock, minStock) => {
    if (stock === 0) return 'Agotado';
    if (stock <= minStock) return 'Stock Bajo';
    return 'Disponible';
  };

  return (
    <Card>
      <CardContent>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Código</TableCell>
                <TableCell>Nombre</TableCell>
                <TableCell>Categoría</TableCell>
                <TableCell>Precio</TableCell>
                <TableCell>Stock</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product._id}>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {product.code}
                    </Typography>
                  </TableCell>
                  <TableCell>{product.name}</TableCell>
                  <TableCell>
                    <Chip 
                      label={product.category} 
                      size="small" 
                      color="primary" 
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight="bold">
                      ${product.price}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography 
                      fontWeight="bold"
                      color={getStockColor(product.stock, product.minStock)}
                    >
                      {product.stock}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Mín: {product.minStock}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getStockText(product.stock, product.minStock)}
                      color={getStockColor(product.stock, product.minStock)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton 
                      size="small" 
                      color="primary"
                      onClick={() => onEditProduct(product)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton 
                      size="small" 
                      color="error"
                      onClick={() => onDeleteProduct(product._id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {products.length === 0 && (
          <Box textAlign="center" py={4}>
            <Typography color="textSecondary">
              No se encontraron productos
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default ProductTable;