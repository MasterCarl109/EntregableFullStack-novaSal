import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Typography,
  Box,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Autocomplete,
  Chip,
  Alert,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  ShoppingCart as CartIcon,
} from '@mui/icons-material';
import { productAPI, saleAPI } from './../../services/api';

const SalesForm = ({ 
  open, 
  onClose,
  onSaleCreated 
}) => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [cartItems, setCartItems] = useState([]);
  const [customer, setCustomer] = useState({ name: '', dni: '' });
  const [paymentMethod, setPaymentMethod] = useState('efectivo');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (open) {
      fetchProducts();
    }
  }, [open]);

  const fetchProducts = async () => {
    try {
      const response = await productAPI.getAll();
      setProducts(response.data.data);
    } catch (err) {
      console.error('Error cargando productos:', err);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = () => {
    if (!selectedProduct || quantity < 1) {
      setError('Selecciona un producto y cantidad válida');
      return;
    }

    if (quantity > selectedProduct.stock) {
      setError(`Stock insuficiente. Disponible: ${selectedProduct.stock}`);
      return;
    }

    const existingItemIndex = cartItems.findIndex(
      item => item.productId === selectedProduct._id
    );

    if (existingItemIndex >= 0) {
      // Actualizar cantidad si ya existe
      const updatedItems = [...cartItems];
      const newQuantity = updatedItems[existingItemIndex].quantity + quantity;
      
      if (newQuantity > selectedProduct.stock) {
        setError(`Stock insuficiente. Disponible: ${selectedProduct.stock}`);
        return;
      }

      updatedItems[existingItemIndex].quantity = newQuantity;
      updatedItems[existingItemIndex].subtotal = newQuantity * selectedProduct.price;
      setCartItems(updatedItems);
    } else {
      // Agregar nuevo item
      const newItem = {
        productId: selectedProduct._id,
        productName: selectedProduct.name,
        productCode: selectedProduct.code,
        quantity: quantity,
        unitPrice: selectedProduct.price,
        subtotal: quantity * selectedProduct.price
      };
      setCartItems([...cartItems, newItem]);
    }

    setSelectedProduct(null);
    setQuantity(1);
    setSearchTerm('');
    setError('');
  };

  const removeFromCart = (productId) => {
    setCartItems(cartItems.filter(item => item.productId !== productId));
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;

    const product = products.find(p => p._id === productId);
    if (newQuantity > product.stock) {
      setError(`Stock insuficiente. Disponible: ${product.stock}`);
      return;
    }

    setCartItems(cartItems.map(item =>
      item.productId === productId
        ? { ...item, quantity: newQuantity, subtotal: newQuantity * item.unitPrice }
        : item
    ));
    setError('');
  };

  const getTotal = () => {
    return cartItems.reduce((sum, item) => sum + item.subtotal, 0);
  };

  const handleSubmit = async () => {
    if (cartItems.length === 0) {
      setError('Agrega al menos un producto a la venta');
      return;
    }

    if (!paymentMethod) {
      setError('Selecciona un método de pago');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const saleData = {
        items: cartItems,
        paymentMethod,
        customer: customer.name ? customer : undefined,
        seller: 'Sistema', // En una app real esto vendría del usuario autenticado
        notes: notes || undefined
      };

      const response = await saleAPI.create(saleData);
      
      setSuccess(`Venta ${response.data.data.saleNumber} registrada exitosamente!`);
      setCartItems([]);
      setCustomer({ name: '', dni: '' });
      setPaymentMethod('efectivo');
      setNotes('');
      
      setTimeout(() => {
        onSaleCreated?.();
        onClose();
        setSuccess('');
      }, 2000);

    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar la venta');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setCartItems([]);
    setCustomer({ name: '', dni: '' });
    setPaymentMethod('efectivo');
    setNotes('');
    setError('');
    setSuccess('');
    setSelectedProduct(null);
    setQuantity(1);
    setSearchTerm('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth sx={{ '& .MuiDialog-paper': { height: '90vh' } }}>
      <DialogTitle>
        <Box display="flex" alignItems="center">
          <CartIcon sx={{ mr: 1 }} />
          <Typography variant="h6">
            Nueva Venta
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <Grid container spacing={3}>
          {/* Columna izquierda: Búsqueda y Carrito */}
          <Grid item xs={12} md={6}>
            {/* Búsqueda de productos */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Agregar Productos
                </Typography>
                
                <Autocomplete
                  options={filteredProducts}
                  getOptionLabel={(option) => `${option.code} - ${option.name} (Stock: ${option.stock})`}
                  value={selectedProduct}
                  onChange={(event, newValue) => setSelectedProduct(newValue)}
                  inputValue={searchTerm}
                  onInputChange={(event, newInputValue) => setSearchTerm(newInputValue)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Buscar producto..."
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                      }}
                    />
                  )}
                  renderOption={(props, option) => (
                    <li {...props}>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {option.code} - {option.name}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Stock: {option.stock} | Precio: ${option.price} | {option.category}
                        </Typography>
                      </Box>
                    </li>
                  )}
                />

                {selectedProduct && (
                  <Box sx={{ mt: 2 }}>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          label="Cantidad"
                          type="number"
                          value={quantity}
                          onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                          inputProps={{ min: 1, max: selectedProduct.stock }}
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="textSecondary">
                          Stock disponible: {selectedProduct.stock}
                        </Typography>
                        <Typography variant="body2" fontWeight="bold">
                          Subtotal: ${(selectedProduct.price * quantity).toFixed(2)}
                        </Typography>
                      </Grid>
                    </Grid>
                    <Button
                      fullWidth
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={addToCart}
                      sx={{ mt: 1 }}
                    >
                      Agregar al Carrito
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>

            {/* Información del cliente */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Información del Cliente (Opcional)
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Nombre del Cliente"
                      value={customer.name}
                      onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="DNI"
                      value={customer.dni}
                      onChange={(e) => setCustomer({ ...customer, dni: e.target.value })}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Columna derecha: Carrito de compras */}
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    Carrito de Compra
                  </Typography>
                  <Chip 
                    label={`${cartItems.length} productos`} 
                    color="primary" 
                    size="small" 
                  />
                </Box>

                {cartItems.length === 0 ? (
                  <Box textAlign="center" py={4}>
                    <CartIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                    <Typography color="textSecondary">
                      El carrito está vacío
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Busca y agrega productos para continuar
                    </Typography>
                  </Box>
                ) : (
                  <>
                    <TableContainer component={Paper} variant="outlined">
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Producto</TableCell>
                            <TableCell align="center">Cant.</TableCell>
                            <TableCell align="right">Precio</TableCell>
                            <TableCell align="right">Subtotal</TableCell>
                            <TableCell align="center">Acción</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {cartItems.map((item) => (
                            <TableRow key={item.productId}>
                              <TableCell>
                                <Typography variant="body2" fontWeight="bold">
                                  {item.productName}
                                </Typography>
                                <Typography variant="caption" color="textSecondary">
                                  {item.productCode}
                                </Typography>
                              </TableCell>
                              <TableCell align="center">
                                <Box display="flex" alignItems="center" justifyContent="center">
                                  <IconButton 
                                    size="small"
                                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                  >
                                    -
                                  </IconButton>
                                  <Typography sx={{ mx: 1 }}>{item.quantity}</Typography>
                                  <IconButton 
                                    size="small"
                                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                  >
                                    +
                                  </IconButton>
                                </Box>
                              </TableCell>
                              <TableCell align="right">${item.unitPrice}</TableCell>
                              <TableCell align="right">
                                <Typography fontWeight="bold">
                                  ${item.subtotal.toFixed(2)}
                                </Typography>
                              </TableCell>
                              <TableCell align="center">
                                <IconButton 
                                  size="small" 
                                  color="error"
                                  onClick={() => removeFromCart(item.productId)}
                                >
                                  <DeleteIcon />
                                </IconButton>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>

                    <Divider sx={{ my: 2 }} />

                    {/* Total y método de pago */}
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                          <Typography variant="h6">
                            Total:
                          </Typography>
                          <Typography variant="h4" color="success.main" fontWeight="bold">
                            ${getTotal().toFixed(2)}
                          </Typography>
                        </Box>
                      </Grid>

                      <Grid item xs={12}>
                        <FormControl fullWidth>
                          <InputLabel>Método de Pago</InputLabel>
                          <Select
                            value={paymentMethod}
                            label="Método de Pago"
                            onChange={(e) => setPaymentMethod(e.target.value)}
                          >
                            <MenuItem value="efectivo">Efectivo</MenuItem>
                            <MenuItem value="tarjeta_debito">Tarjeta Débito</MenuItem>
                            <MenuItem value="tarjeta_credito">Tarjeta Crédito</MenuItem>
                            <MenuItem value="transferencia">Transferencia</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>

                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Notas (Opcional)"
                          multiline
                          rows={2}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                        />
                      </Grid>
                    </Grid>
                  </>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancelar
        </Button>
        <Button 
          variant="contained" 
          onClick={handleSubmit}
          disabled={loading || cartItems.length === 0}
          startIcon={loading ? <CircularProgress size={16} /> : null}
        >
          {loading ? 'Procesando...' : `Registrar Venta - $${getTotal().toFixed(2)}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SalesForm;