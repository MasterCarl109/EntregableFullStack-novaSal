import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Alert,
  CircularProgress,
} from '@mui/material';
import { productAPI } from '../../services/api';
import ProductSearch from './ProductSearch';
import ProductStats from './ProductStats';
import ProductTable from './ProductTable';
import ProductForm from './ProductForm';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  
  const [productForm, setProductForm] = useState({
    name: '',
    code: '',
    category: 'medicamento',
    description: '',
    price: 0,
    cost: 0,
    stock: 0,
    minStock: 5,
    supplier: '',
    barcode: '',
    expirationDate: '',
    requiresPrescription: false
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const filtered = products.filter(product =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.code.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProducts(filtered);
  }, [searchTerm, products]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getAll();
      setProducts(response.data.data);
    } catch (err) {
      setError('Error al cargar productos');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProduct = async () => {
    try {
      setFormLoading(true);
      if (editingProduct) {
        await productAPI.update(editingProduct._id, productForm);
      } else {
        await productAPI.create(productForm);
      }
      
      resetForm();
      fetchProducts();
    } catch (err) {
      setError('Error al guardar producto');
      console.error('Error:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      code: product.code,
      category: product.category,
      description: product.description || '',
      price: product.price,
      cost: product.cost,
      stock: product.stock,
      minStock: product.minStock,
      supplier: product.supplier || '',
      barcode: product.barcode || '',
      expirationDate: product.expirationDate ? product.expirationDate.split('T')[0] : '',
      requiresPrescription: product.requiresPrescription || false
    });
    setOpenDialog(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este producto?')) {
      try {
        await productAPI.delete(productId);
        fetchProducts();
      } catch (err) {
        setError('Error al eliminar producto');
        console.error('Error:', err);
      }
    }
  };

  const resetForm = () => {
    setOpenDialog(false);
    setEditingProduct(null);
    setProductForm({
      name: '',
      code: '',
      category: 'medicamento',
      description: '',
      price: 0,
      cost: 0,
      stock: 0,
      minStock: 5,
      supplier: '',
      barcode: '',
      expirationDate: '',
      requiresPrescription: false
    });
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
        Gestión de Productos
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <ProductSearch
        searchTerm={searchTerm}
        onSearchChange={(e) => setSearchTerm(e.target.value)}
        onAddProduct={() => setOpenDialog(true)}
      />

      <ProductStats products={products} />

      <ProductTable
        products={filteredProducts}
        onEditProduct={handleEditProduct}
        onDeleteProduct={handleDeleteProduct}
      />

      <ProductForm
        open={openDialog}
        onClose={resetForm}
        productForm={productForm}
        onFormChange={setProductForm}
        onSave={handleSaveProduct}
        editingProduct={editingProduct}
        loading={formLoading}
      />
    </Box>
  );
};

export default Products;