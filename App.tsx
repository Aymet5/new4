
import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import AdminDashboard from './components/AdminDashboard';
import { Appointment } from './types';

// НАСТРОЙКА TELEGRAM
// 1. Создайте бота в @BotFather
// 2. Добавьте его в свой канал
// 3. Узнайте ID канала (например через @userinfobot)
const TG_BOT_TOKEN = '8554220314:AAF8_c4YHusge0qbTBABjL8wFHXjvq47nPQ'; 
const TG_CHAT_ID = '-1003875610354';

const App: React.FC = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('vibe_appointments');
      if (saved) {
        setAppointments(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to parse appointments from localStorage', e);
    }
  }, []);

  const sendTelegramNotification = async (app: Appointment) => {
    const message = `
🔥 Новая запись в ВАЙБ!
✂️ Мастер: ${app.master}
👤 Клиент: ${app.customerName}
📞 Телефон: ${app.phone}
💇‍♂️ Услуга: ${app.service}
📅 Дата: ${app.date}
⏰ Время: ${app.time}
    `.trim();

    try {
      await fetch(`https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TG_CHAT_ID,
          text: message,
          parse_mode: 'HTML'
        })
      });
    } catch (error) {
      console.error('Ошибка отправки в Telegram:', error);
    }
  };

  const saveAppointment = (newApp: Appointment) => {
    const updated = [...appointments, newApp];
    setAppointments(updated);
    localStorage.setItem('vibe_appointments', JSON.stringify(updated));
    sendTelegramNotification(newApp);
  };

  const updateAppointment = (id: string, updates: Partial<Appointment>) => {
    const updated = appointments.map(app => app.id === id ? { ...app, ...updates } : app);
    setAppointments(updated);
    localStorage.setItem('vibe_appointments', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-yellow-500 selection:text-black">
      {isAdmin ? (
        <AdminDashboard 
          appointments={appointments} 
          onUpdate={updateAppointment}
          onLogout={() => setIsAdmin(false)} 
        />
      ) : (
        <LandingPage 
          onAdminLogin={() => setIsAdmin(true)} 
          onBooking={saveAppointment} 
        />
      )}
    </div>
  );
};

export default App;
