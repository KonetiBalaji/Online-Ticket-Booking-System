import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';

export default function BookingConfirmation() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [qr, setQr] = useState(null);

  useEffect(() => {
    api.get(`/api/bookings/${id}`).then(({ data }) => setBooking(data));
    api.get(`/api/bookings/${id}/qr`).then(({ data }) => setQr(data.image));
  }, [id]);

  if (!booking) return <div>Loading...</div>;

  return (
    <div className="events-page" style={{ maxWidth: 720 }}>
      <div className="card" style={{ textAlign: 'center' }}>
        <h2>Booking Confirmed</h2>
        <div style={{ marginTop: 8 }}>Booking ID: {booking.id}</div>
        <div style={{ marginTop: 4, fontWeight: 600 }}>Total: {new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(booking.total_amount)}</div>
        {qr && (
          <div style={{ marginTop: 16 }}>
            <img src={qr} alt="QR" style={{ background: '#fff', padding: 10, borderRadius: 12, border: '1px solid rgba(0,0,0,0.08)' }} />
          </div>
        )}
      </div>
    </div>
  );
}


