import React from 'react';
import {
  Card,
  CardContent,
  Button,
} from '@mui/material';
import {
  Add as AddIcon,
} from '@mui/icons-material';

const SalesActions = ({ onNewSale }) => {
  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={onNewSale}
        >
          Nueva Venta
        </Button>
      </CardContent>
    </Card>
  );
};

export default SalesActions;