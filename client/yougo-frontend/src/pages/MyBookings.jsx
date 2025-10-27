import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function MyBookings() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/api/bookings', { params: { page, pageSize } }).then(({ data }) => {
      setItems(data.items);
      setTotal(data.total);
    });
  }, [page, pageSize]);

  return (
    <div className="events-page">
      <h2 className="events-title">My Bookings</h2>
      <div>
        {items.map(b => (
          <div key={b.id} className="list-card">
            <div>
              <div style={{ fontWeight: 600 }}>{b.event_name || 'Event'}</div>
              <div style={{ fontSize: 14, color: '#374151' }}>Total {new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(b.total_amount)}</div>
            </div>
            <button className="btn btn-ghost" onClick={() => navigate(`/booking/${b.id}/confirm`)}>View</button>
          </div>
        ))}
        {items.length === 0 && (
          <div className="events-state">No bookings yet.</div>
        )}
      </div>
      <div className="pagination">
        <button className="btn btn-ghost" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>Prev</button>
        <span className="page-number">{page}</span>
        <button className="btn btn-ghost" onClick={() => setPage(page * pageSize < total ? page + 1 : page)} disabled={page * pageSize >= total}>Next</button>
      </div>
    </div>
  );
}


