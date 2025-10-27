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
    <div>
      <h2>My Bookings</h2>
      <ul>
        {items.map(b => (
          <li key={b.id}>
            {b.event} - ${b.total_amount}
            <button style={{ marginLeft: 8 }} onClick={() => navigate(`/booking/${b.id}/confirm`)}>View</button>
          </li>
        ))}
      </ul>
      <div style={{ marginTop: 12 }}>
        <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>Prev</button>
        <span style={{ margin: '0 8px' }}>{page}</span>
        <button onClick={() => setPage(page * pageSize < total ? page + 1 : page)} disabled={page * pageSize >= total}>Next</button>
      </div>
    </div>
  );
}


