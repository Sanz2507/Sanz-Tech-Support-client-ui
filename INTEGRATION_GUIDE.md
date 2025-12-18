# TechSupport Dashboard Integration Guide

## Files Included

1. **TechSupportDashboard.jsx** - Complete dashboard React component (ready to integrate into DMO)
2. **forgot-standalone.html** - Forgot password standalone HTML page

---

## Installation & Setup

### Step 1: Copy Component to DMO

Place `TechSupportDashboard.jsx` in your DMO project at:
```
src/app/panel/admin/TechSupportDashboard.jsx
```

### Step 2: Install Required Dependencies

Add these to your DMO `package.json`:

```bash
npm install lucide-react jspdf jspdf-autotable xlsx docx file-saver
```

Or:

```bash
yarn add lucide-react jspdf jspdf-autotable xlsx docx file-saver
```

### Step 3: Configure API Endpoint

Update the API base URL in `TechSupportDashboard.jsx` (line 22):

**Option A: Environment Variable (Recommended)**
```jsx
const API_BASE = process.env.REACT_APP_TECHSUPPORT_API || "http://localhost:5000";
```

Create `.env` in DMO root:
```env
REACT_APP_TECHSUPPORT_API=http://your-api-domain.com:5000
```

**Option B: Direct URL**
```jsx
const API_BASE = "http://your-api-domain.com:5000";
```

### Step 4: Add Route in DMO

In your DMO routing file (e.g., `src/App.jsx` or your router config):

```jsx
import TechSupportDashboard from './app/panel/admin/TechSupportDashboard';

// Inside your Routes or routing config:
<Route path="/panel/admin/techsupport" element={<TechSupportDashboard />} />

// Or with React Router v5:
<Route path="/panel/admin/techsupport">
  <TechSupportDashboard />
</Route>
```

### Step 5: Add Navigation Link

Add a link in your DMO navigation:

```jsx
<Link to="/panel/admin/techsupport">TechSupport Dashboard</Link>
```

Or with plain HTML:
```html
<a href="/panel/admin/techsupport">TechSupport Dashboard</a>
```

---

## Features Included

✅ **Query Management**
- View all queries
- Add new queries
- Edit existing queries
- Search and filter queries

✅ **KPI Dashboard**
- Overall queries count
- Monthly queries count
- Pending queries
- In Progress queries
- Resolved queries
- Rejected queries

✅ **Reports & Export**
- PDF export with jsPDF
- Excel export with XLSX
- Word document export with docx
- Date range filtering

✅ **Dark Mode**
- Toggle button in header
- Full dark mode support throughout the app

✅ **Responsive Design**
- Mobile-friendly layout
- Flexible grid system
- Adaptive modals

---

## API Requirements

The component expects these endpoints on your backend:

### GET /api/queries
Returns list of all queries:
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Network Issue",
    "project": "VMC",
    "status": "in progress",
    "priority": "medium",
    "description": "Network connectivity issues",
    "assigned": ["jhon", "sarah"],
    "createdOn": "2025-11-13T12:35:55Z"
  }
]
```

### POST /api/queries
Create a new query:
```json
{
  "title": "Network Issue",
  "project": "VMC",
  "status": "pending",
  "priority": "medium",
  "description": "Network connectivity issues",
  "assigned": ["jhon"]
}
```

### PUT /api/queries/:id
Update a query (if needed):
```json
{
  "title": "Updated Title",
  "status": "resolved",
  "priority": "high"
}
```

### GET /health
Backend health check:
```json
{
  "status": "Server is running"
}
```

---

## Forgot Password Page

### Installation

1. Extract `forgot-standalone.html` from the zip
2. Place it on your DMO server at a public path, e.g.: `/public/forgot-password.html`
3. Add a link from your login page:

```html
<a href="/forgot-password.html">Forgot Password?</a>
```

Or from DMO login component:
```jsx
<a href="/forgot-password.html">Forgot Password?</a>
```

### Configure API Endpoint

Add this before loading the page (in your login component or page header):

```jsx
<script>
  window.TECHSUPPORT_API_BASE = 'http://your-api-domain.com:5000';
</script>
```

Or append to URL:
```html
<a href="/forgot-password.html?apiBase=http://your-api-domain.com:5000">Forgot Password?</a>
```

### API Endpoint

The page POSTs to: `${API_BASE}/auth/forgot-password`

Expected payload:
```json
{
  "email": "user@example.com"
}
```

Expected response on success (200 OK):
```json
{
  "message": "Reset link sent successfully",
  "success": true
}
```

---

## Environment Variables (.env)

```env
# TechSupport Dashboard API
REACT_APP_TECHSUPPORT_API=http://localhost:5000

# Or if hosted on different domain:
REACT_APP_TECHSUPPORT_API=https://api.yourdomain.com
```

---

## Troubleshooting

### "Failed to fetch queries"
- Check if backend is running at `REACT_APP_TECHSUPPORT_API`
- Verify `/api/queries` endpoint exists on backend
- Check browser console for CORS errors

### "Network error. Please try again." (Forgot page)
- Verify API base URL is set correctly
- Check if `/auth/forgot-password` endpoint exists
- Check CORS headers on backend

### Dark mode not persisting
- Currently uses local state; to persist, add:
```jsx
// Save to localStorage
localStorage.setItem("darkMode", isDarkMode);

// Load on mount
useEffect(() => {
  const saved = localStorage.getItem("darkMode") === "true";
  setIsDarkMode(saved);
}, []);
```

### Styling looks off
- Ensure all dependencies are installed: `npm install`
- Clear node_modules cache: `npm cache clean --force && npm install`
- Rebuild: `npm run build`

---

## Support

For issues or questions:
- Email: support@techportal.com


---

## License & Attribution

This component was extracted from the TechSupport User Portal project.
- Original repo: TechSupport Portal
- Created for DMO integration

