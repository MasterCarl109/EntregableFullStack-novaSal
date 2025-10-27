import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Button,
} from '@mui/material';
import {
  Warning as WarningIcon,
  Error as ErrorIcon,
  Inventory as InventoryIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import { alertAPI, productAPI } from '../../services/api';

const Alerts = () => {
  const [alerts, setAlerts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const [stockAlerts, expirationAlerts] = await Promise.all([
        alertAPI.getStockAlerts(),
        alertAPI.getExpirationAlerts(),
      ]);
      
      setAlerts({
        stock: stockAlerts.data.data,
        expiration: expirationAlerts.data.data,
      });
    } catch (err) {
      setError('Error al cargar alertas');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshAlerts = () => {
    fetchAlerts();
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
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Alertas del Sistema
        </Typography>
        <Button variant="outlined" onClick={refreshAlerts}>
          Actualizar Alertas
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Alertas de Stock Agotado */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <ErrorIcon color="error" sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Productos Agotados
                </Typography>
                <Chip 
                  label={alerts?.stock?.outOfStock?.count || 0} 
                  color="error" 
                  size="small" 
                  sx={{ ml: 1 }}
                />
              </Box>

              {alerts?.stock?.outOfStock?.products?.length > 0 ? (
                <List dense>
                  {alerts.stock.outOfStock.products.map((product) => (
                    <ListItem key={product._id}>
                      <ListItemIcon>
                        <InventoryIcon color="error" />
                      </ListItemIcon>
                      <ListItemText
                        primary={product.name}
                        secondary={`Código: ${product.code} | Stock: ${product.stock}`}
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Alert severity="success">
                  No hay productos agotados
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Alertas de Stock Bajo */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <WarningIcon color="warning" sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Stock Bajo
                </Typography>
                <Chip 
                  label={alerts?.stock?.lowStock?.count || 0} 
                  color="warning" 
                  size="small" 
                  sx={{ ml: 1 }}
                />
              </Box>

              {alerts?.stock?.lowStock?.products?.length > 0 ? (
                <List dense>
                  {alerts.stock.lowStock.products.map((product) => (
                    <ListItem key={product._id}>
                      <ListItemIcon>
                        <InventoryIcon color="warning" />
                      </ListItemIcon>
                      <ListItemText
                        primary={product.name}
                        secondary={`Stock: ${product.stock} | Mínimo: ${product.minStock}`}
                      />
                      <Chip 
                        label={`Faltan ${product.minStock - product.stock}`} 
                        color="warning" 
                        size="small" 
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Alert severity="success">
                  No hay productos con stock bajo
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Productos por Vencer */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <CalendarIcon color="info" sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Próximos a Vencer
                </Typography>
                <Chip 
                  label={alerts?.expiration?.expiringSoon?.count || 0} 
                  color="info" 
                  size="small" 
                  sx={{ ml: 1 }}
                />
              </Box>

              {alerts?.expiration?.expiringSoon?.products?.length > 0 ? (
                <List dense>
                  {alerts.expiration.expiringSoon.products.map((product) => (
                    <ListItem key={product._id}>
                      <ListItemIcon>
                        <CalendarIcon color="info" />
                      </ListItemIcon>
                      <ListItemText
                        primary={product.name}
                        secondary={`Vence: ${new Date(product.expirationDate).toLocaleDateString()}`}
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Alert severity="success">
                  No hay productos próximos a vencer
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Productos Vencidos */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <ErrorIcon color="error" sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Productos Vencidos
                </Typography>
                <Chip 
                  label={alerts?.expiration?.expired?.count || 0} 
                  color="error" 
                  size="small" 
                  sx={{ ml: 1 }}
                />
              </Box>

              {alerts?.expiration?.expired?.products?.length > 0 ? (
                <List dense>
                  {alerts.expiration.expired.products.map((product) => (
                    <ListItem key={product._id}>
                      <ListItemIcon>
                        <ErrorIcon color="error" />
                      </ListItemIcon>
                      <ListItemText
                        primary={product.name}
                        secondary={`Vencido: ${new Date(product.expirationDate).toLocaleDateString()}`}
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Alert severity="success">
                  No hay productos vencidos
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Resumen General */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Resumen de Alertas
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" color="error.main">
                  {alerts?.stock?.outOfStock?.count || 0}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Agotados
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" color="warning.main">
                  {alerts?.stock?.lowStock?.count || 0}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Stock Bajo
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" color="info.main">
                  {alerts?.expiration?.expiringSoon?.count || 0}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Por Vencer
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" color="error.main">
                  {alerts?.expiration?.expired?.count || 0}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Vencidos
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Alerts;