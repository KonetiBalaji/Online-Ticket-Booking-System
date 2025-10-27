import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReactTable, getCoreRowModel, flexRender } from '@tanstack/react-table';
import api from '../api/axios';

export default function Events() {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date_time');
  const [sortDir, setSortDir] = useState('asc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await api.get('/api/events', {
          params: { page, pageSize, search, sortBy, sortDir },
        });
        setData(data.items);
        setTotal(data.total);
      } catch (err) {
        setError('Failed to load events.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [page, pageSize, search, sortBy, sortDir]);

  const columns = useMemo(() => [
    { header: 'Name', accessorKey: 'name' },
    { header: 'Date', accessorKey: 'date_time' },
    { header: 'Venue', accessorKey: 'venue' },
    { header: 'Base Price', accessorKey: 'base_price', cell: ({ getValue }) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(getValue())) },
    { header: 'Actions', cell: ({ row }) => (
      <button className="btn btn-ghost" onClick={() => navigate(`/events/${row.original.id}`)}>View</button>
    ) },
  ], [navigate]);

  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });

  return (
    <div className="events-page">
      <h2 className="events-title">Events</h2>

      <div className="events-toolbar">
        <input
          className="events-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search events"
        />
        <div className="events-sort">
          <label>
            <span>Sort</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="date_time">Date</option>
              <option value="name">Name</option>
              <option value="venue">Venue</option>
            </select>
          </label>
          <label>
            <span>Order</span>
            <select value={sortDir} onChange={(e) => setSortDir(e.target.value)}>
              <option value="asc">Asc</option>
              <option value="desc">Desc</option>
            </select>
          </label>
        </div>
      </div>

      {loading && <div className="events-state">Loading events…</div>}
      {!loading && error && <div className="events-state error">{error}</div>}
      {!loading && !error && data.length === 0 && (
        <div className="events-state">No events found.</div>
      )}

      {!loading && !error && data.length > 0 && (
        <div className="table-wrapper">
          <table className="events-table">
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id}>
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map(row => (
                <tr key={row.id}>
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="pagination">
        <button className="btn btn-ghost" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>Prev</button>
        <span className="page-number">{page}</span>
        <button className="btn btn-ghost" onClick={() => setPage(page * pageSize < total ? page + 1 : page)} disabled={page * pageSize >= total}>Next</button>
      </div>
    </div>
  );
}


