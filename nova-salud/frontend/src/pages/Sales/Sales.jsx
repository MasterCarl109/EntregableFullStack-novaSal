import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Alert,
  CircularProgress,
  Snackbar,
} from '@mui/material';
import { saleAPI } from './../../services/api';
import SalesStats from './SalesStats';
import SalesActions from './SalesActions';
import SalesTable from './SalesTable';
import SalesForm from './SalesForm';
import SaleDetails from './SaleDetails';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openForm, setOpenForm] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [openDetails, setOpenDetails] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const response = await saleAPI.getAll();
      setSales(response.data.data);
    } catch (err) {
      setError('Error al cargar ventas');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (sale) => {
    setSelectedSale(sale);
    setOpenDetails(true);
  };

  const handleCloseDetails = () => {
    setOpenDetails(false);
    setSelectedSale(null);
  };

  const handleSaleCreated = () => {
    fetchSales(); // Recargar la lista de ventas
    setSnackbar({ open: true, message: 'Venta registrada exitosamente!' });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Registro de Ventas
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <SalesStats sales={sales} />

      <SalesActions onNewSale={() => setOpenForm(true)} />

      <SalesTable 
        sales={sales} 
        onViewDetails={handleViewDetails}
      />

      <SalesForm 
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSaleCreated={handleSaleCreated}
      />

      <SaleDetails
        sale={selectedSale}
        open={openDetails}
        onClose={handleCloseDetails}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        message={snackbar.message}
      />
    </Box>
  );
};

export default Sales;