import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import TimeSlotSelector from './TimeSlotSelector';
import './MenuCatalog.css';

const MenuCatalog = () => {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [showTimeSlotSelector, setShowTimeSlotSelector] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCategories();
    loadMenuItems();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/menu/categories`);
      setCategories(response.data);
    } catch (err) {
      console.error('Failed to load categories:', err);
      setError('Не удалось загрузить категории');
    }
  };

  const loadMenuItems = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/menu/items`);
      setMenuItems(response.data);
    } catch (err) {
      console.error('Failed to load menu items:', err);
      setError('Не удалось загрузить меню');
    } finally {
      setIsLoading(false);
    }
  };

  const filterItemsByCategory = () => {
    let filtered = menuItems;

    if (selectedCategory) {
      filtered = filtered.filter(item => item.category.id === selectedCategory);
    }

    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  };

  const addToOrder = (item) => {
    const existingItem = selectedItems.find(i => i.id === item.id);
    if (existingItem) {
      setSelectedItems(selectedItems.map(i =>
        i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
      ));
    } else {
      setSelectedItems([...selectedItems, { ...item, quantity: 1 }]);
    }
  };

  const removeFromOrder = (itemId) => {
    setSelectedItems(selectedItems.filter(i => i.id !== itemId));
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromOrder(itemId);
    } else {
      setSelectedItems(selectedItems.map(i =>
        i.id === itemId ? { ...i, quantity: newQuantity } : i
      ));
    }
  };

  const getTotalPrice = () => {
    return selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleProceedToOrder = () => {
    if (selectedItems.length === 0) {
      setError('Пожалуйста, выберите хотя бы одно блюдо');
      return;
    }
    setShowTimeSlotSelector(true);
  };

  const handleOrderComplete = () => {
    setSelectedItems([]);
    setShowTimeSlotSelector(false);
  };

  if (showTimeSlotSelector) {
    return (
      <TimeSlotSelector
        selectedItems={selectedItems}
        onBack={() => setShowTimeSlotSelector(false)}
        onComplete={handleOrderComplete}
      />
    );
  }

  return (
    <div className="menu-catalog">
      <h1 className="page-title">Меню ресторана</h1>
      <p className="page-subtitle">Выберите блюда и оформите предзаказ</p>

      {error && <div className="error">{error}</div>}

      <div className="search-container">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Поиск блюд..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="category-section">
        <h3 className="category-title">Категории:</h3>
        <div className="category-filter">
          <button
            className={`category-btn ${!selectedCategory ? 'active' : ''}`}
            onClick={() => setSelectedCategory(null)}
          >
            Все
          </button>
          {categories.map(category => (
            <button
              key={category.id}
              className={`category-btn ${selectedCategory === category.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      <div className="menu-content">
        <div className="menu-items-section">
          {isLoading ? (
            <div className="loading">Загрузка меню...</div>
          ) : (
            <>
              <div className="grid grid-4">
                {filterItemsByCategory().map(item => (
                  <div key={item.id} className="menu-item-card">
                    <div className="menu-item-image">
                      <img
                        src={item.imageUrl || '/images/placeholder.svg'}
                        alt={item.name}
                        onError={(e) => { e.target.src = '/images/placeholder.svg'; }}
                      />
                    </div>
                    <div className="menu-item-header">
                      <span className="menu-item-category">{item.category?.name || 'Без категории'}</span>
                      <button
                        className="menu-item-btn"
                        onClick={() => addToOrder(item)}
                        disabled={!item.available}
                      >
                        + В корзину
                      </button>
                    </div>
                    <h3 className="menu-item-title">{item.name}</h3>
                    <p className="menu-item-description">{item.description}</p>
                    <div className="menu-item-footer">
                      <span className="menu-item-price">{item.price} ₽</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pagination-info">
                Показано {filterItemsByCategory().length} из {menuItems.length} блюд
              </div>
            </>
          )}
        </div>

        {selectedItems.length > 0 && (
          <div className="order-summary">
            <h2>Корзина ({selectedItems.length})</h2>
            <div className="order-items">
              {selectedItems.map(item => (
                <div key={item.id} className="order-item">
                  <div className="order-item-header">
                    <div className="order-item-name">{item.name}</div>
                    <div className="order-item-price">{item.price * item.quantity} ₽</div>
                  </div>
                  <div className="order-item-controls">
                    <button
                      className="quantity-btn"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      -
                    </button>
                    <span className="quantity">{item.quantity}</span>
                    <button
                      className="quantity-btn"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                    <button
                      className="remove-btn"
                      onClick={() => removeFromOrder(item.id)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="order-total">
              <span>Итого:</span>
              <span className="total-price">{getTotalPrice()} ₽</span>
            </div>
            <button
              className="btn btn-success btn-block"
              onClick={handleProceedToOrder}
            >
              Выбрать время получения
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuCatalog;