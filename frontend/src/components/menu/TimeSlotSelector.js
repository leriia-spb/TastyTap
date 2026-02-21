import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import './TimeSlotSelector.css';

const TimeSlotSelector = ({ selectedItems, onBack, onComplete }) => {
  const [timeSlots, setTimeSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadAvailableTimeSlots();
  }, []);

  const loadAvailableTimeSlots = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/menu/timeslots/available`);
      setTimeSlots(response.data);
    } catch (err) {
      console.error('Failed to load time slots:', err);
      setError('Не удалось загрузить доступные временные слоты');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (timeString) => {
    return timeString.substring(0, 5);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getTotalPrice = () => {
    return selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleSubmitOrder = async () => {
    if (!selectedSlot) {
      setError('Пожалуйста, выберите время получения');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const orderData = {
        timeSlotId: selectedSlot.id,
        items: selectedItems.map(item => ({
          menuItemId: item.id,
          quantity: item.quantity
        }))
      };

      await axios.post(`${API_BASE_URL}/orders/create`, orderData);
      setSuccess('Заказ успешно оформлен!');

      setTimeout(() => {
        onComplete();
      }, 2000);
    } catch (err) {
      console.error('Failed to create order:', err);
      setError(err.response?.data?.message || 'Не удалось оформить заказ. Попробуйте снова.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const groupSlotsByDate = () => {
    const grouped = {};
    timeSlots.forEach(slot => {
      const date = slot.slotDate;
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(slot);
    });
    return grouped;
  };

  if (success) {
    return (
      <div className="time-slot-selector">
        <div className="success-message">
          <div className="success-icon">✓</div>
          <h2>{success}</h2>
          <p>Вы будете перенаправлены в меню...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="time-slot-selector">
      <div className="selector-header">
        <button className="btn btn-secondary" onClick={onBack}>
          ← Назад в меню
        </button>
        <h1>Выберите время получения</h1>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="selector-content">
        <div className="time-slots-section">
          {isLoading ? (
            <div className="loading">Загрузка доступных временных слотов...</div>
          ) : (
            <div className="time-slots-list">
              {Object.entries(groupSlotsByDate()).map(([date, slots]) => (
                <div key={date} className="date-group">
                  <h3 className="date-header">{formatDate(date)}</h3>
                  <div className="slots-grid">
                    {slots.map(slot => (
                      <button
                        key={slot.id}
                        className={`time-slot-btn ${selectedSlot?.id === slot.id ? 'selected' : ''} ${!slot.available ? 'unavailable' : ''}`}
                        onClick={() => slot.available && setSelectedSlot(slot)}
                        disabled={!slot.available}
                      >
                        <div className="slot-time">
                          {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                        </div>
                        {!slot.available && (
                          <div className="slot-status">Занято</div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="order-confirmation">
          <h2>Итоговый заказ</h2>
          <div className="confirmation-items">
            {selectedItems.map(item => (
              <div key={item.id} className="confirmation-item">
                <span className="item-name">{item.name}</span>
                <span className="item-quantity">x{item.quantity}</span>
                <span className="item-price">{item.price * item.quantity} ₽</span>
              </div>
            ))}
          </div>

          {selectedSlot && (
            <div className="selected-slot-info">
              <h3>Выбранное время:</h3>
              <p className="slot-date">{formatDate(selectedSlot.slotDate)}</p>
              <p className="slot-time">
                {formatTime(selectedSlot.startTime)} - {formatTime(selectedSlot.endTime)}
              </p>
            </div>
          )}

          <div className="confirmation-total">
            <span>Итого:</span>
            <span className="total-amount">{getTotalPrice()} ₽</span>
          </div>

          <button
            className="btn btn-success btn-block"
            onClick={handleSubmitOrder}
            disabled={!selectedSlot || isSubmitting}
          >
            {isSubmitting ? 'Оформление заказа...' : 'Подтвердить заказ'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TimeSlotSelector;