import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import './ManagerPanel.css';

const ManagerPanel = () => {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/manager/orders`);
      setOrders(response.data);
    } catch (err) {
      console.error('Failed to load orders:', err);
      setError('Не удалось загрузить заказы');
    } finally {
      setIsLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.post(`${API_BASE_URL}/manager/orders/${orderId}/status`, null, {
        params: { status: newStatus }
      });
      setSuccess(`Заказ #${orderId} обновлен до статуса ${getStatusText(newStatus)}`);
      setTimeout(() => setSuccess(''), 3000);
      loadOrders();
    } catch (err) {
      console.error('Failed to update order status:', err);
      setError('Не удалось обновить статус заказа');
      setTimeout(() => setError(''), 3000);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit'
    });
  };

  const formatTime = (timeString) => {
    return timeString.substring(0, 5);
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusText = (status) => {
    const statusMap = {
      'PENDING': 'Новый',
      'CONFIRMED': 'В работе',
      'PREPARING': 'В работе',
      'READY': 'Готов',
      'COMPLETED': 'Выполнено',
      'CANCELLED': 'Отменен'
    };
    return statusMap[status] || status;
  };

  const getStatusClass = (status) => {
    if (status === 'PENDING') return 'new';
    if (status === 'CONFIRMED' || status === 'PREPARING') return 'processing';
    if (status === 'READY') return 'ready';
    return '';
  };

  const getNextStatus = (currentStatus) => {
    const statusFlow = {
      'PENDING': 'CONFIRMED',
      'CONFIRMED': 'PREPARING',
      'PREPARING': 'READY',
      'READY': 'COMPLETED'
    };
    return statusFlow[currentStatus];
  };

  const getActionButtonText = (status) => {
    const buttonText = {
      'PENDING': '✓ Принять',
      'CONFIRMED': '✓ Готово',
      'PREPARING': '✓ Готово',
      'READY': '✓ Выдан'
    };
    return buttonText[status] || 'Обновить';
  };

  const canUpdateStatus = (status) => {
    return ['PENDING', 'CONFIRMED', 'PREPARING', 'READY'].includes(status);
  };

  const filterOrders = () => {
    if (filter === 'ALL') return orders;
    if (filter === 'NEW') return orders.filter(o => o.currentStatus === 'PENDING');
    if (filter === 'PROCESSING') return orders.filter(o => ['CONFIRMED', 'PREPARING'].includes(o.currentStatus));
    if (filter === 'READY') return orders.filter(o => o.currentStatus === 'READY');
    if (filter === 'COMPLETED') return orders.filter(o => o.currentStatus === 'COMPLETED');
    return orders;
  };

  const getOrderStats = () => {
    return {
      new: orders.filter(o => o.currentStatus === 'PENDING').length,
      processing: orders.filter(o => ['CONFIRMED', 'PREPARING'].includes(o.currentStatus)).length,
      ready: orders.filter(o => o.currentStatus === 'READY').length,
      completed: orders.filter(o => o.currentStatus === 'COMPLETED').length
    };
  };

  const stats = getOrderStats();
  const currentTime = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="manager-panel">
      <h1 className="page-title">Управление заказами</h1>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Новые заказы</div>
          <div className="stat-value">{stats.new}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">В обработке</div>
          <div className="stat-value">{stats.processing}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Готовы к выдаче</div>
          <div className="stat-value">{stats.ready}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Выполнено сегодня</div>
          <div className="stat-value">{stats.completed}</div>
        </div>
      </div>

      <div className="filter-section">
        <h3 className="filter-title">Фильтры:</h3>
        <div className="filter-bar">
          <button
            className={`filter-btn ${filter === 'ALL' ? 'active' : ''}`}
            onClick={() => setFilter('ALL')}
          >
            Все
          </button>
          <button
            className={`filter-btn ${filter === 'NEW' ? 'active' : ''}`}
            onClick={() => setFilter('NEW')}
          >
            Новые
          </button>
          <button
            className={`filter-btn ${filter === 'PROCESSING' ? 'active' : ''}`}
            onClick={() => setFilter('PROCESSING')}
          >
            В работе
          </button>
          <button
            className={`filter-btn ${filter === 'READY' ? 'active' : ''}`}
            onClick={() => setFilter('READY')}
          >
            Готовы
          </button>
          <button
            className={`filter-btn ${filter === 'COMPLETED' ? 'active' : ''}`}
            onClick={() => setFilter('COMPLETED')}
          >
            Выполнено
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="loading">Загрузка заказов...</div>
      ) : (
        <div className="orders-table">
          <div className="table-header">
            <div className="table-header-cell">№ Заказа</div>
            <div className="table-header-cell">Клиент</div>
            <div className="table-header-cell">Время получения</div>
            <div className="table-header-cell">Блюда</div>
            <div className="table-header-cell">Сумма</div>
            <div className="table-header-cell">Статус</div>
            <div className="table-header-cell">Действия</div>
          </div>

          {filterOrders().map(order => (
            <div key={order.id} className="table-row">
              <div className="table-cell order-id">#{order.id}</div>
              <div className="table-cell order-client">{order.user.fullName}</div>
              <div className="table-cell order-time">
                {formatDate(order.timeSlot.slotDate)} {formatTime(order.timeSlot.startTime)} - {formatTime(order.timeSlot.endTime)}
              </div>
              <div className="table-cell order-items-list">
                {order.items.map((item, idx) => (
                  <span key={idx}>
                    {item.menuItem.name} x{item.quantity}
                    {idx < order.items.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </div>
              <div className="table-cell order-total-amount">{order.totalPrice} ₽</div>
              <div className="table-cell">
                <span className={`order-status-badge ${getStatusClass(order.currentStatus)}`}>
                  {getStatusText(order.currentStatus)}
                </span>
              </div>
              <div className="table-cell order-actions">
                {canUpdateStatus(order.currentStatus) && (
                  <button
                    className="action-btn action-btn-primary"
                    onClick={() => updateOrderStatus(order.id, getNextStatus(order.currentStatus))}
                  >
                    {getActionButtonText(order.currentStatus)}
                  </button>
                )}
                {order.currentStatus === 'PENDING' && (
                  <button
                    className="action-btn action-btn-secondary"
                    onClick={() => updateOrderStatus(order.id, 'CANCELLED')}
                  >
                    Отклонить
                  </button>
                )}
                {(order.currentStatus === 'CONFIRMED' || order.currentStatus === 'PREPARING') && (
                  <button
                    className="action-btn action-btn-secondary"
                    onClick={() => updateOrderStatus(order.id, 'CANCELLED')}
                  >
                    Отменить
                  </button>
                )}
                {order.currentStatus === 'READY' && (
                  <button
                    className="action-btn action-btn-secondary"
                  >
                    Уведомить
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="footer-info">
        Всего заказов: {orders.length} | Обновлено: {currentTime}
      </div>
    </div>
  );
};

export default ManagerPanel;