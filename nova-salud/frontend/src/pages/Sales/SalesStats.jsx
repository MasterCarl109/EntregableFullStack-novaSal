import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
} from '@mui/material';

const SalesStats = ({ sales }) => {
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  
  const today = new Date();
  const salesToday = sales.filter(sale => {
    const saleDate = new Date(sale.createdAt);
    return saleDate.toDateString() === today.toDateString();
  }).length;

  const revenueToday = sales
    .filter(sale => {
      const saleDate = new Date(sale.createdAt);
      return saleDate.toDateString() === today.toDateString();
    })
    .reduce((sum, sale) => sum + sale.total, 0);

  return (
    <Grid container spacing={2} sx={{ mb: 3 }}>
      <Grid item xs={12} sm={4}>
        <Card>
          <CardContent>
            <Typography color="textSecondary" gutterBottom>
              Ventas Totales
            </Typography>
            <Typography variant="h4">
              {sales.length}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={4}>
        <Card>
          <CardContent>
            <Typography color="textSecondary" gutterBottom>
              Ingresos Totales
            </Typography>
            <Typography variant="h4" color="success.main">
              ${totalRevenue.toFixed(2)}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={4}>
        <Card>
          <CardContent>
            <Typography color="textSecondary" gutterBottom>
              Ventas Hoy
            </Typography>
            <Typography variant="h4">
              {salesToday}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              ${revenueToday.toFixed(2)}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default SalesStats;