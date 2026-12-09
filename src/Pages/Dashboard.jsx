
import { useEffect, useState } from 'react';
import axios from 'axios';
import '../Pages/Dashboard.css';

const API_URL = import.meta.env.VITE_API_URL;

function Dashboard() {
    const [originalUrl, setOriginalUrl] = useState('');
    const [links, setLinks] = useState([]);
    const [keyword, setKeyword] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const token = localStorage.getItem('token');

    const api = axios.create({
        baseURL: `${API_URL}/api/url`,
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const fetchLinks = async () => {
        try {
            const res = await api.get('/my-links');
            setLinks(res.data);
        } catch (error) {
            setMessage('Unable to load links. Please login again.');
        }
    };

    useEffect(() => {
        if (!token) {
            window.location.href = '/login';
            return;
        }
        fetchLinks();
    }, []);

    const createShortUrl = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        try {
            await api.post('/shorten', { originalUrl });
            setOriginalUrl('');
            setMessage('Short URL created successfully!');
            fetchLinks();
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'URL creation failed'
            );
        } finally {
            setLoading(false);
        }
    };

    const searchLinks = async (e) => {
        e.preventDefault();
        setMessage('');

        try {
            if (!keyword.trim()) {
                fetchLinks();
                return;
            }

            const res = await api.get(
                `/search?keyword=${encodeURIComponent(keyword)}`
            );

            setLinks(res.data.results);
        } catch (error) {
            setMessage('Search failed');
        }
    };

    const deleteLink = async (id) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this link?'
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/${id}`);
            setMessage('Link deleted successfully!');
            fetchLinks();
        } catch (error) {
            setMessage('Delete failed');
        }
    };

    const copyLink = async (shortCode) => {
        const shortUrl = `${API_URL}/${shortCode}`;

        try {
            await navigator.clipboard.writeText(shortUrl);
            setMessage('Short link copied!');
        } catch (error) {
            setMessage('Unable to copy link');
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        window.location.href = '/login';
    };

    const totalLinks = links.length;

    const totalClicks = links.reduce((total, link) => {
        return total + (link.totalClicks || 0);
    }, 0);

    const averageClicks = totalLinks === 0
        ? 0
        : (totalClicks / totalLinks).toFixed(1);

    const maxClicks = Math.max(
        ...links.map((link) => link.totalClicks || 0),
        1
    );

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <h1>LinkPulse</h1>
                <button onClick={logout}>Logout</button>
            </header>

            <main className="dashboard-content">
                <section className="stats-container">
                    <div className="stat-card">
                        <h3>Total Links</h3>
                        <h2>{totalLinks}</h2>
                    </div>

                    <div className="stat-card">
                        <h3>Total Clicks</h3>
                        <h2>{totalClicks}</h2>
                    </div>

                    <div className="stat-card">
                        <h3>Average Clicks</h3>
                        <h2>{averageClicks}</h2>
                    </div>
                </section>

                <section className="welcome-section">
                    <h2>Dashboard</h2>
                    <p>Manage and track all your shortened URLs.</p>
                </section>

                <section className="analytics-section">
                    <h3>Click Analytics</h3>

                    {links.length === 0 ? (
                        <p>No data available.</p>
                    ) : (
                        links.map((link) => {
                            const percentage =
                                ((link.totalClicks || 0) / maxClicks) * 100;

                            return (
                                <div className="analytics-item" key={link._id}>
                                    <p>{link.shortCode}</p>

                                    <div className="bar-background">
                                        <div
                                            className="bar-fill"
                                            style={{ width: `${percentage}%` }}
                                        ></div>
                                    </div>

                                    <span>{link.totalClicks || 0} clicks</span>
                                </div>
                            );
                        })
                    )}
                </section>

                <section className="create-section">
                    <h3>Create Short URL</h3>

                    <form onSubmit={createShortUrl}>
                        <input
                            type="url"
                            placeholder="Enter your original URL"
                            value={originalUrl}
                            onChange={(e) => setOriginalUrl(e.target.value)}
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? 'Creating...' : 'Shorten URL'}
                        </button>
                    </form>
                </section>

                <section className="search-section">
                    <h3>Search Your Links</h3>

                    <form onSubmit={searchLinks}>
                        <input
                            type="text"
                            placeholder="Search by URL or short code"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                        />

                        <button type="submit">Search</button>

                        <button
                            type="button"
                            className="reset-btn"
                            onClick={() => {
                                setKeyword('');
                                fetchLinks();
                            }}
                        >
                            Show All
                        </button>
                    </form>
                </section>

                {message && (
                    <p className="dashboard-message">{message}</p>
                )}

                <section className="links-section">
                    <h3>My Links ({links.length})</h3>

                    {links.length === 0 ? (
                        <p className="empty-message">No links found.</p>
                    ) : (
                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Original URL</th>
                                        <th>Short URL</th>
                                        <th>Clicks</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {links.map((link) => (
                                        <tr key={link._id}>
                                            <td className="original-url">
                                                {link.originalUrl}
                                            </td>

                                            <td>
                                                <a
                                                    href={`${API_URL}/${link.shortCode}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    {link.shortCode}
                                                </a>
                                            </td>

                                            <td>{link.totalClicks}</td>

                                            <td className="actions">
                                                <button
                                                    onClick={() => copyLink(link.shortCode)}
                                                >
                                                    Copy
                                                </button>

                                                <button
                                                    className="delete-btn"
                                                    onClick={() => deleteLink(link._id)}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default Dashboard;
