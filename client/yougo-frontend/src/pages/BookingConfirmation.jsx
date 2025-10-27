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
    <div>
      <h2>Booking Confirmed</h2>
      <div>Booking ID: {booking.id}</div>
      <div>Total: ${booking.total_amount}</div>
      {qr && (
        <div style={{ marginTop: 12 }}>
          <img src={qr} alt="QR" />
        </div>
      )}
    </div>
  );
}


