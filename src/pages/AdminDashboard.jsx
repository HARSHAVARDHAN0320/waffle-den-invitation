import { useEffect, useMemo, useState } from 'react';
import { FiActivity, FiEye, FiGift, FiHeart, FiMousePointer, FiRefreshCw, FiScissors } from 'react-icons/fi';
import { fetchAdminData } from '../firebase';

function AdminDashboard() {
  const [data, setData] = useState({ events: [], attempts: [], stats: null, offline: false });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const next = await fetchAdminData();
    setData(next);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const events = data.events || [];
    const attempts = data.attempts || [];
    const pages = data.stats?.pages || {};
    const favoritePage = Object.entries(pages).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Waiting';
    const latestAttempt = attempts[0] || {};
    return {
      opens: data.stats?.totalOpens ?? data.stats?.opens ?? events.filter((event) => event.type === 'open').length,
      closes: data.stats?.totalCloses ?? data.stats?.closes ?? events.filter((event) => event.type === 'close').length,
      no: data.stats?.noClicks ?? data.stats?.no ?? events.filter((event) => event.type === 'no_click').length,
      yes: data.stats?.yesClicks ?? data.stats?.yes ?? events.filter((event) => event.type === 'yes_click').length,
      envelope: data.stats?.envelopeOpens ?? data.stats?.envelope ?? events.filter((event) => event.type === 'envelope_open').length,
      ribbon: data.stats?.ribbonCuts ?? data.stats?.ribbon ?? events.filter((event) => event.type === 'ribbon_cut').length,
      game: data.stats?.heartGames ?? data.stats?.game ?? events.filter((event) => event.type === 'heart_game_complete').length,
      pageViews: data.stats?.pageViews ?? events.filter((event) => event.type === 'page_view').length,
      attempts: attempts.length,
      latestNo: latestAttempt.noClicks || 0,
      latestYes: latestAttempt.yesClicks || 0,
      viewed: favoritePage,
    };
  }, [data]);

  return (
    <main className="admin-page">
      <section className="admin-shell">
        <div className="admin-head">
          <div>
            <p>Waffle Den</p>
            <h1>Invitation Tracking</h1>
          </div>
          <button onClick={load}><FiRefreshCw /> Refresh</button>
        </div>
        {data.offline && <div className="admin-note">Firebase env vars are not configured. Showing local fallback events from this browser.</div>}
        <div className="admin-note">
          Per-attempt rows show exactly how many times that attempt pressed <strong>No</strong> before <strong>Yes</strong>. Attempts are not merged together.
        </div>
        <div className="admin-grid">
          <Metric icon={<FiActivity />} label="Attempts" value={stats.attempts} />
          <Metric icon={<FiMousePointer />} label="Latest attempt No" value={stats.latestNo} />
          <Metric icon={<FiHeart />} label="Latest attempt Yes" value={stats.latestYes} />
          <Metric icon={<FiEye />} label="Total opens" value={stats.opens} />
          <Metric icon={<FiMousePointer />} label="Lifetime No clicks" value={stats.no} />
          <Metric icon={<FiHeart />} label="Lifetime Yes clicks" value={stats.yes} />
          <Metric icon={<FiGift />} label="Envelope opens" value={stats.envelope} />
          <Metric icon={<FiScissors />} label="Ribbon cuts" value={stats.ribbon} />
        </div>
        <div className="admin-note">Most viewed page: <strong>{stats.viewed}</strong></div>
        <div className="admin-table">
          <h2>Attempts</h2>
          {loading ? (
            <p>Loading...</p>
          ) : (
            (data.attempts || []).map((attempt, index) => (
              <div className="attempt-row" key={attempt.id || attempt.attemptId || index}>
                <span>Attempt {index + 1}</span>
                <strong>No tried: {attempt.noClicks || 0}</strong>
                <strong>Yes: {attempt.yesClicks || 0}</strong>
                <em>{attempt.device || 'unknown'}</em>
                <small>{attempt.mostViewedPage || attempt.lastEvent || 'Started'}</small>
                <small>{formatTime(attempt.lastSeenAt || attempt.openedAt)}</small>
              </div>
            ))
          )}
        </div>
        <div className="admin-table">
          <h2>Recent activity</h2>
          {loading ? (
            <p>Loading...</p>
          ) : (
            data.events.map((event, index) => (
              <div className="admin-row" key={event.id || `${event.type}-${index}`}>
                <span>{event.type}</span>
                <strong>{event.device || 'unknown'}</strong>
                <em>{event.timeSpent || 0}s</em>
                <small>{formatTime(event.createdAt)}</small>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}

function Metric({ icon, label, value }) {
  return (
    <div className="metric">
      <span>{icon}</span>
      <p>{label}</p>
      <strong>{value}</strong>
    </div>
  );
}

function formatTime(value) {
  if (!value) return 'now';
  if (value.seconds) return new Date(value.seconds * 1000).toLocaleString();
  return new Date(value).toLocaleString();
}

export default AdminDashboard;
