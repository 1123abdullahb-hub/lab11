import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';

const LIMIT = 5;

function App() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ users: [], total: 0 });
  const [status, setStatus] = useState('Loading...');
  const cache = useRef(new Map());

  // Debouncing: wait 500 ms after typing stops
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Pagination and caching
  useEffect(() => {
    const url = `https://jsonplaceholder.typicode.com/users?_page=${page}&_limit=${LIMIT}&q=${encodeURIComponent(query)}`;
    if (cache.current.has(url)) {
      setData(cache.current.get(url));
      setStatus('');
      return;
    }
    let ignore = false;
    setStatus('Loading...');
    fetch(url)
      .then(async (res) => {
        if (!res.ok) throw new Error();
        const result = { users: await res.json(), total: Number(res.headers.get('X-Total-Count')) };
        cache.current.set(url, result);
        if (!ignore) {
          setData(result);
          setStatus('');
        }
      })
      .catch(() => !ignore && setStatus('Could not load users'));
    return () => { ignore = true; };
  }, [page, query]);

  const pages = Math.max(1, Math.ceil(data.total / LIMIT));

  return (
    <div>
      <h1>Users</h1>
      <input placeholder="Search users" value={search} onChange={(e) => setSearch(e.target.value)} />
      {status ? <p>{status}</p> : (
        <ul>{data.users.map((u) => <li key={u.id}>{u.name} ({u.email})</li>)}</ul>
      )}
      <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span> Page {page} of {pages} </span>
      <button disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
