import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    api.get(`/api/events/${id}`).then(({ data }) => setEvent(data));
  }, [id]);

  if (!event) return <div>Loading...</div>;

  const toggleSeat = (seat) => {
    const key = `${seat.section}-${seat.row}-${seat.number}`;
    setSelected((prev) => prev.some(s => `${s.section}-${s.row}-${s.number}` === key)
      ? prev.filter(s => `${s.section}-${s.row}-${s.number}` !== key)
      : [...prev, seat]);
  };

  const book = async () => {
    const { data } = await api.post('/api/bookings', { eventId: id, seats: selected });
    navigate(`/booking/${data.id}/confirm`);
  };

  return (
    <div>
      <h2>{event.name}</h2>
      <p>{event.description}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
        {(event.seats || []).map((seat, idx) => {
          const key = `${seat.section}-${seat.row}-${seat.number}-${idx}`;
          const disabled = !seat.is_available;
          const active = selected.some(s => s.section === seat.section && s.row === seat.row && s.number === seat.number);
          return (
            <button key={key} disabled={disabled} onClick={() => toggleSeat(seat)} style={{ background: active ? '#4caf50' : '#eee' }}>
              {seat.section}-{seat.row}-{seat.number}
            </button>
          );
        })}
      </div>
      <div style={{ marginTop: 12 }}>
        <button disabled={!selected.length} onClick={book}>Book Selected ({selected.length})</button>
      </div>
    </div>
  );
}


