# AI Coding Agent Instructions for Library Management System

## Project Overview

This is a **Library Management System** - a full-stack web application (React + Node.js/Express + MySQL) for managing book inventory, user authentication, and book loans. The codebase uses a three-tier architecture with clean separation between frontend, backend, and database layers.

### Key Technology Stack
- **Frontend**: React 19, Vite, React Router 7, Tailwind CSS, Axios
- **Backend**: Node.js, Express 5, MySQL2 (promise-based), JWT + bcrypt for auth
- **Database**: MySQL with active/inactive soft-delete pattern
- **Language**: Vietnamese code comments throughout; both English and Vietnamese in UI

---

## Architecture & Data Flow

### Backend Structure (`/backend`)
The backend follows **MVC pattern with Services**:

```
backend/
├── server.js          # Express app initialization, route registration
├── config/db.js       # MySQL pool setup (loads .env vars, calls testConnection())
├── routes/            # Route handlers: /api/books, /api/auth, /api/loans
├── controllers/       # Business logic orchestration (calls models + services)
├── models/            # Database queries (all use promise-based db.query())
└── services/          # Auth logic: registerUser, loginUser (bcrypt + JWT)
```

**Critical Integration Point**: Database pool is shared across models via `require('../config/db')`. Queries use parameterized statements (?) for SQL injection prevention.

**Example Data Flow** (Book Creation):
1. `POST /api/books` → `bookController.createBook()`
2. Controller validates request → calls `Book.create(data)`
3. Model executes: `INSERT INTO Books VALUES (?, ?, ?, ...)`
4. Response: `{ id: newId, message: 'Thêm sách thành công.' }`

### Frontend Structure (`/frontend`)
Component-driven with **context-based state management** (no Redux):

```
frontend/src/
├── App.jsx            # Route definitions (Client, Admin, Auth pages)
├── main.jsx           # Context providers: SearchProvider, AuthProvider
├── pages/             # Route-level components (Dashboard, BookCatalogPage, etc.)
├── components/        # Reusable UI components + contexts
├── services/          # API clients using axios (baseURL: http://localhost:5000/api)
└── contexts/          # AuthContext, SearchContext
```

**Provider Hierarchy** (in `main.jsx`):
```jsx
<BrowserRouter>
  <SearchProvider>     // Global search state
    <AuthProvider>     // Global user/auth state
      <App />
    </AuthProvider>
  </SearchProvider>
</BrowserRouter>
```

### Authentication Flow

**Backend** (`backend/services/authService.js`):
- `registerUser()`: Hash password with bcrypt (salt=10) → Insert to Users table
- `loginUser()`: Query user by email → Compare password → Generate JWT (1-day expiry)
- Returns: `{ token, user: { id, username, email, role } }`

**Frontend** (`frontend/src/services/authService.js`):
- `login()`: POST to `/api/auth/login` → Call `setAuthData()` → Stores in **sessionStorage**
- `getCurrentUser()`: Reads from sessionStorage (not localStorage - clears on browser close)
- `useAuth()` hook in `AuthContext`: Provides `user`, `signIn()`, `signOut()`, `isLoggedIn`, `role`

**Key Pattern**: Auth state persists across page reloads (sessionStorage) but clears when browser tab closes.

---

## Project-Specific Conventions

### 1. **API Response Format**
All responses follow this pattern:
```javascript
// Success
{ message: 'Thành công.', id: 123 }  // or { token, user }
// Error (client sends via HTTP status)
{ message: 'Lỗi mô tả.' }  // HTTP 400, 401, 500
```

### 2. **Database Soft-Delete Pattern**
Books and users use `is_active` flag instead of hard delete:
```javascript
// Delete operation (UPDATE, not DELETE)
exports.delete = async (id) => {
    const [result] = await db.query(
        'UPDATE Books SET is_active = FALSE WHERE book_id = ?', [id]
    );
    return result.affectedRows;
};
// Queries always filter: WHERE is_active = TRUE
```

### 3. **JWT Token Handling**
- Token generated in backend: `jwt.sign({ id, role }, JWT_SECRET, { expiresIn: '1d' })`
- Stored in frontend sessionStorage as `token`
- **TODO**: Add authorization middleware to protected routes (currently not implemented)

### 4. **MySQL Pool Configuration**
Database connection is **centralized** in `backend/config/db.js`:
```javascript
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,      // CRITICAL: Must match your database name
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
});
```
**Environment Variables Required**: `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`, `JWT_SECRET`

### 5. **React Context Pattern**
All contexts use React hooks pattern (`useContext` + custom hooks):
```jsx
export const useAuth = () => useContext(AuthContext);  // Usage in components: const { user, signIn } = useAuth();
export const useSearch = () => useContext(SearchContext);
```

### 6. **Build Commands**
- **Backend**: `npm start` (node server.js) | `npm run dev` (nodemon with auto-reload)
- **Frontend**: `npm run dev` (Vite dev server) | `npm run build` (Vite production build)

---

## Common Development Tasks

### Adding a New API Endpoint
1. Create model method in `backend/models/[Resource].js` with db.query()
2. Create controller method in `backend/controllers/[Resource]Controller.js`
3. Add route in `backend/routes/[Resource]Routes.js`
4. Export/require in `backend/server.js`: `app.use('/api/[resource]', require('./routes/[resource]Routes'))`
5. In frontend, create service method in `frontend/src/services/[resource]Service.js` using axios

### Adding Protected Routes (Admin-Only)
- Middleware not yet implemented - review `backend/routes/` for pattern
- Currently using client-side role check: `role === 'Admin'` in AuthContext
- **TODO**: Implement backend JWT middleware to verify token on protected endpoints

### Database Schema Changes
- Schema defined in `backend/models/schema.sql`
- Pool reads from `.env` - ensure DB_NAME matches created database
- **Critical**: Update model query strings (?) when adding columns

---

## Debugging Tips

### Backend Issues
- Check `.env` file exists and has correct `DB_*` variables
- Test database connection: `db.testConnection()` is auto-called on server startup
- Server logs SQL errors in console: `"LỖI SERVER GỐC (models/Book.js):"`
- CORS errors? Check `app.use(cors())` in `server.js` before route definitions

### Frontend Issues
- Open DevTools → Network tab → Check API URLs match backend port (5000)
- Check sessionStorage: `sessionStorage.getItem('user')` / `sessionStorage.getItem('token')`
- React Router: Use `<Route element={<Layout />}>` syntax (React Router 7) not `<Route component={}/>`
- Tailwind not working? Ensure `tailwind.config.js` is configured

---

## Code Examples from Codebase

### Model Layer Query Pattern
```javascript
// backend/models/Book.js
const [rows] = await db.query(
    `SELECT b.book_id AS id, b.title, b.author, b.available_quantity
     FROM Books b
     LEFT JOIN Categories c ON b.category_id = c.category_id
     WHERE b.is_active = TRUE 
     ORDER BY b.title`
);
return rows;
```

### Frontend Service + Component Pattern
```javascript
// backend/services/bookService.js
export const getBooks = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/books`);
        return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
        console.error('Lỗi khi gọi API books:', error);
        return [];
    }
};
```

### Context Usage in Components
```jsx
// Using AuthContext in a component
const { user, isLoggedIn, role } = useAuth();
if (!isLoggedIn) return <Navigate to="/login" />;
if (role !== 'Admin') return <div>Bạn không có quyền truy cập</div>;
```

---

## Known Limitations & TODOs

1. **Auth Middleware**: Backend routes lack JWT verification - add middleware to check token validity
2. **Error Handling**: Frontend error messages are basic - should add toast notifications
3. **Loan API**: Routes defined but logic not fully implemented
4. **Pagination**: No pagination on book lists (loads all books)
5. **Validation**: Input validation minimal - add schema validation (e.g., joi, zod)
6. **Testing**: No test suite configured

---

## File Reference Map

| Purpose | Key Files |
|---------|-----------|
| Authentication | `backend/services/authService.js`, `frontend/src/services/authService.js`, `AuthContext.jsx` |
| Book Management | `backend/models/Book.js`, `backend/controllers/bookController.js`, `backend/routes/bookRoutes.js` |
| Database Config | `backend/config/db.js`, `.env` (not in repo) |
| Frontend Routing | `frontend/src/App.jsx`, `frontend/src/main.jsx` |
| API Services | `frontend/src/services/*.js` (axios clients) |
| State Management | `frontend/src/components/AuthContext.jsx`, `frontend/src/components/SearchContext.jsx` |
