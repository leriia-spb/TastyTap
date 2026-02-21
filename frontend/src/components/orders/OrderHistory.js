import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import './OrderHistory.css';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/orders/my-orders`);
      setOrders(response.data);
    } catch (err) {
      console.error('Failed to load orders:', err);
      setError('Не удалось загрузить историю заказов');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    return timeString.substring(0, 5);
  };

  const getStatusBadgeClass = (status) => {
    const statusMap = {
      'PENDING': 'badge-pending',
      'CONFIRMED': 'badge-confirmed',
      'PREPARING': 'badge-preparing',
      'READY': 'badge-ready',
      'COMPLETED': 'badge-completed',
      'CANCELLED': 'badge-cancelled'
    };
    return statusMap[status] || 'badge-pending';
  };

  const getStatusText = (status) => {
    const statusMap = {
      'PENDING': 'Ожидает',
      'CONFIRMED': 'Подтвержден',
      'PREPARING': 'Готовится',
      'READY': 'Готов к выдаче',
      'COMPLETED': 'Завершен',
      'CANCELLED': 'Отменен'
    };
    return statusMap[status] || status;
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Вы уверены, что хотите отменить этот заказ?')) {
      return;
    }

    try {
      await axios.post(`${API_BASE_URL}/orders/${orderId}/cancel`);
      loadOrders();
    } catch (err) {
      console.error('Failed to cancel order:', err);
      setError('Не удалось отменить заказ. Попробуйте снова.');
    }
  };

  if (isLoading) {
    return <div className="loading">Загрузка ваших заказов...</div>;
  }

  return (
    <div className="order-history">
      <h1 className="page-title">Мои заказы</h1>

      {error && <div className="error">{error}</div>}

      {orders.length === 0 ? (
        <div className="empty-state">
          <p>У вас пока нет заказов.</p>
          <a href="/" className="btn btn-primary">Перейти в меню</a>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map(order => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div className="order-info">
                  <h3>Заказ №{order.id}</h3>
                  <span className={`badge ${getStatusBadgeClass(order.currentStatus)}`}>
                    {getStatusText(order.currentStatus)}
                  </span>
                </div>
                <div className="order-date">
                  {formatDate(order.createdAt)}
                </div>
              </div>

              <div className="order-pickup-info">
                <div className="pickup-label">Время получения:</div>
                <div className="pickup-details">
                  <span className="pickup-date">{formatDate(order.timeSlot.slotDate)}</span>
                  <span className="pickup-time">
                    {formatTime(order.timeSlot.startTime)} - {formatTime(order.timeSlot.endTime)}
                  </span>
                </div>
              </div>

              <div className="order-items">
                <h4>Блюда:</h4>
                {order.items.map(item => (
                  <div key={item.id} className="order-item">
                    <span className="item-name">{item.menuItem.name}</span>
                    <span className="item-quantity">x{item.quantity}</span>
                    <span className="item-price">{item.price * item.quantity} ₽</span>
                  </div>
                ))}
              </div>

              <div className="order-footer">
                <div className="order-total">
                  <span>Итого:</span>
                  <span className="total-amount">{order.totalPrice} ₽</span>
                </div>
                {(order.currentStatus === 'PENDING' || order.currentStatus === 'CONFIRMED') && (
                  <button
                    className="btn btn-danger"
                    onClick={() => handleCancelOrder(order.id)}
                  >
                    Отменить заказ
                  </button>
                )}
              </div>

              {order.statusHistory && order.statusHistory.length > 0 && (
                <div className="status-history">
                  <h4>История статусов:</h4>
                  <div className="history-timeline">
                    {order.statusHistory.map((history, index) => (
                      <div key={index} className="history-item">
                        <span className={`history-badge ${getStatusBadgeClass(history.status)}`}>
                          {getStatusText(history.status)}
                        </span>
                        <span className="history-time">
                          {new Date(history.changedAt).toLocaleString('ru-RU')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;