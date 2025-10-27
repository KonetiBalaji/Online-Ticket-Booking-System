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
    <div className="events-page" style={{ maxWidth: 820 }}>
      <div className="card" style={{ maxWidth: 820 }}>
        <h2>{event.name}</h2>
        <p>{event.description}</p>
        <div className="seats-grid" style={{ marginTop: 10 }}>
          {(event.seats || []).map((seat, idx) => {
            const key = `${seat.section}-${seat.row}-${seat.number}-${idx}`;
            const disabled = !seat.is_available;
            const active = selected.some(s => s.section === seat.section && s.row === seat.row && s.number === seat.number);
            return (
              <button
                key={key}
                disabled={disabled}
                onClick={() => toggleSeat(seat)}
                className={`seat-btn${active ? ' active' : ''}`}
              >
                {seat.section}-{seat.row}-{seat.number}
              </button>
            );
          })}
        </div>
        <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>{selected.length} seat(s) selected</div>
          <button className="btn" disabled={!selected.length} onClick={book}>Book Selected</button>
        </div>
      </div>
    </div>
  );
}


