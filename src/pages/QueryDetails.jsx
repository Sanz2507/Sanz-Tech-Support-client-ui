import { useParams, Link } from "react-router-dom";

export default function QueryDetails() {
  const { id } = useParams();

  return (
    <div className="card">
      <h1>Query Details (ID: {id})</h1>
      <p className="lead">Here you can view the full details of your query.</p>
      <div style={{ marginTop: 12 }}>
        <Link to="/queries" className="btn">Back to Queries</Link>
      </div>
    </div>
  );
}

