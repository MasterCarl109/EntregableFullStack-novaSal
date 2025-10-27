import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Button,
} from '@mui/material';
import {
  TrendingUp,
  Inventory,
  Warning,
  PointOfSale,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { saleAPI, alertAPI } from '../../services/api';

const StatCard = ({ title, value, subtitle, icon, color = 'primary' }) => (
  <Card>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography color="textSecondary" gutterBottom variant="overline">
            {title}
          </Typography>
          <Typography variant="h4" component="div">
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="textSecondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            color: `${color}.main`,
            backgroundColor: `${color}.light`,
            borderRadius: '50%',
            p: 1,
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('📊 Cargando datos del dashboard...');

      // Hacer las peticiones en paralelo
      const [salesStats, alertsData] = await Promise.all([
        saleAPI.getStats().catch(err => {
          console.error('Error en sales stats:', err);
          return { data: { data: {} } }; // Retornar objeto vacío en caso de error
        }),
        alertAPI.getDashboard().catch(err => {
          console.error('Error en alerts:', err);
          return { data: { data: {} } }; // Retornar objeto vacío en caso de error
        }),
      ]);

      console.log('✅ Datos cargados:', { salesStats, alertsData });
      setStats(salesStats.data.data);
      setAlerts(alertsData.data.data);
    } catch (err) {
      console.error('❌ Error general en dashboard:', err);
      setError('Error al cargar el dashboard. Algunos datos pueden no estar disponibles.');
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    fetchDashboardData();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh" flexDirection="column">
        <CircularProgress />
        <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
          Cargando dashboard...
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          Dashboard
        </Typography>
        <Button
          startIcon={<RefreshIcon />}
          onClick={handleRetry}
          variant="outlined"
          size="small"
        >
          Actualizar
        </Button>
      </Box>

      {error && (
        <Alert 
          severity="warning" 
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={handleRetry}>
              Reintentar
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Si hay un error grave, mostrar solo mensaje */}
      {error && !stats && !alerts ? (
        <Box textAlign="center" py={8}>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            No se pudieron cargar los datos del dashboard
          </Typography>
          <Button variant="contained" onClick={handleRetry}>
            Reintentar
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* Estadísticas de Ventas */}
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Ventas Hoy"
              value={stats?.todaySales || 0}
              subtitle="Transacciones"
              icon={<PointOfSale />}
              color="primary"
            />
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Ingresos Hoy"
              value={`$${(stats?.todayRevenue || 0).toFixed(2)}`}
              subtitle="Total del día"
              icon={<TrendingUp />}
              color="secondary"
            />
          </Grid>

          {/* Alertas - Con valores por defecto si no hay datos */}
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Productos Agotados"
              value={alerts?.alerts?.stock?.outOfStock || 0}
              subtitle="Sin stock"
              icon={<Inventory />}
              color="error"
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Stock Bajo"
              value={alerts?.alerts?.stock?.lowStock || 0}
              subtitle="Necesitan reposición"
              icon={<Warning />}
              color="warning"
            />
          </Grid>

          {/* Mensaje si no hay datos */}
          {(!stats && !alerts) && (
            <Grid item xs={12}>
              <Alert severity="info">
                No hay datos disponibles. Realiza algunas ventas para ver estadísticas.
              </Alert>
            </Grid>
          )}

          {/* Productos Más Vendidos - Solo si hay datos */}
          {stats?.topProducts && stats.topProducts.length > 0 && (
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Productos Más Vendidos
                  </Typography>
                  {stats.topProducts.map((product, index) => (
                    <Box key={product._id} sx={{ mb: 2 }}>
                      <Typography variant="body1">
                        {index + 1}. {product.productName}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Vendidos: {product.totalSold} | Ingresos: ${(product.totalRevenue || 0).toFixed(2)}
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      )}
    </Box>
  );
};

export default Dashboard;