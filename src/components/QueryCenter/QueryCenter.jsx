import React from 'react';
import './QueryCenter.css';

function formatDate(d) {
  if (!d) return '';
  const dt = typeof d === 'string' || typeof d === 'number' ? new Date(d) : d;
  if (Number.isNaN(dt.getTime())) return d;
  return dt.toLocaleString();
}

/**
 * QueryCenter
 * Props:
 * - queries: array of { title, project, status, priority, created, assignedTo }
 * - onNewQuery(): callback when New Query clicked
 * - onView(query): callback when View clicked for a row
 * - contact: { email, phone }
 * - showReports: boolean to show the reports box (default true)
 */
const QueryCenter = ({
  queries = [],
  onNewQuery = () => {},
  onView = () => {},
  contact = { email: 'support@techportal.com', phone: '+91 0000000000' },
  showReports = true,
}) => {
  const counts = {
    total: queries.length,
    monthly: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
  };

  const now = new Date();
  queries.forEach((q) => {
    const d = q.created || q.createdOn || q.displayDate;
    const dt = d ? new Date(d) : null;
    if (dt && !Number.isNaN(dt.getTime())) {
      if (dt.getMonth() === now.getMonth() && dt.getFullYear() === now.getFullYear()) counts.monthly++;
    }
    const s = (q.status || '').toLowerCase();
    if (s.includes('pending')) counts.pending++;
    if (s.includes('progress') || s.includes('in progress')) counts.inProgress++;
    if (s.includes('resolved') || s.includes('closed')) counts.resolved++;
    if (s.includes('reject')) counts.rejected++;
  });

  return (
    <div className="qc-root">
      <div className="qc-main">
        <div className="qc-kpis">
          <div className="qc-card">
            <div>
              <h4>Overall Queries</h4>
              <p>All queries combined</p>
              <span className="qc-number">{counts.total}</span>
            </div>
          </div>
          <div className="qc-card">
            <div>
              <h4>Monthly Queries</h4>
              <p>Current month queries</p>
              <span className="qc-number">{counts.monthly}</span>
            </div>
          </div>
          <div className="qc-card">
            <div>
              <h4>Pending Queries</h4>
              <p>Queries still pending</p>
              <span className="qc-number">{counts.pending}</span>
            </div>
          </div>
          <div className="qc-card">
            <div>
              <h4>In Progress Queries</h4>
              <p>Currently being worked on</p>
              <span className="qc-number">{counts.inProgress}</span>
            </div>
          </div>
          <div className="qc-card">
            <div>
              <h4>Resolved Queries</h4>
              <p>Successfully closed</p>
              <span className="qc-number">{counts.resolved}</span>
            </div>
          </div>
          <div className="qc-card">
            <div>
              <h4>Rejected Queries</h4>
              <p>Declined queries</p>
              <span className="qc-number">{counts.rejected}</span>
            </div>
          </div>
        </div>

        <h2>Query Management</h2>
        <p className="qc-sub">List of all your submitted queries.</p>

        <div className="qc-filters">
          <div className="qc-left">
            <div className="qc-search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m21 21-4.34-4.34"></path><circle cx="11" cy="11" r="8"></circle></svg>
              <input placeholder="Search queries..." aria-label="Search queries" />
            </div>
          </div>
          <div>
            <button className="qc-new" onClick={onNewQuery}>+ New Query</button>
          </div>
        </div>

        <div className="qc-table">
          <h4>Queries ({queries.length})</h4>
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Project</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Created</th>
                <th>Assigned To</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {queries.map((q, i) => (
                <tr key={i}>
                  <td>{q.title}</td>
                  <td><span className="qc-badge">{q.project}</span></td>
                  <td><span className="qc-status">{q.status}</span></td>
                  <td><span className="qc-priority">{q.priority}</span></td>
                  <td>{formatDate(q.created || q.createdOn || q.displayDate)}</td>
                  <td>{q.assignedTo}</td>
                  <td><button className="qc-link" onClick={() => onView(q)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <aside className="qc-sidebar">
        <div className="qc-contact">
          <h4>📞 Contact Support</h4>
          <p>Need help? Reach out to our support team anytime.</p>
          <p><strong>Email:</strong> {contact.email}</p>
          <p><strong>Phone:</strong> {contact.phone}</p>
        </div>

        {showReports && (
          <div className="qc-reports">
            <h3>Reports & Export</h3>
            <p>Generate detailed reports and export data for analysis and audit purposes.</p>
            <div className="qc-report-card" aria-hidden>
              <div className="qc-report-header">📊 Query Summary Report</div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default QueryCenter;
