# EquipCare - Equipment Management Platform

EquipCare is a comprehensive platform for technical consulting and equipment management. It helps businesses track their equipment, schedule maintenance, and receive automated reminders.

## Features

- User authentication and authorization
- Equipment management (CRUD operations)
- Maintenance scheduling and tracking
- Automated reminder system
- Promo code management for access control
- Admin panel for managing users and settings
- Responsive design for desktop and mobile

## Tech Stack

### Backend
- **Python** with **FastAPI** for high-performance API
- **PostgreSQL** for reliable data storage
- **SQLAlchemy** as ORM
- **Redis** for caching and task queues
- **Celery** for background tasks
- **JWT** for secure authentication

### Frontend
- **React** with **TypeScript**
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **React Router** for navigation
- **React Hook Form** and **Zod** for form validation
- **Zustand** for state management
- **Axios** for API calls
- **TanStack Query** for data fetching

## Getting Started

### Prerequisites

- Python 3.8+
- Node.js 16+
- PostgreSQL
- Redis

### Setting up the Backend

1. Navigate to the backend directory:
```bash
cd equipcare/backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create a `.env` file in the backend directory with your database configuration:
```env
DATABASE_URL=postgresql://username:password@localhost/equipcare_db
SECRET_KEY=your-secret-key-here
```

5. Run the application:
```bash
uvicorn main:app --reload --port 8000
```

### Setting up the Frontend

1. Navigate to the frontend directory:
```bash
cd equipcare/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory:
```env
REACT_APP_API_BASE_URL=http://localhost:8000
```

4. Run the development server:
```bash
npm start
```

The application will be available at `http://localhost:3000`.

## Project Structure

```
equipcare/
├── backend/              # FastAPI backend
│   ├── app/
│   ├── models/           # Database models
│   ├── schemas/          # Pydantic schemas
│   ├── routers/          # API routes
│   ├── services/         # Business logic
│   ├── middleware/       # Middleware functions
│   ├── utils/            # Utility functions
│   ├── config/           # Configuration files
│   └── main.py           # Application entry point
├── frontend/             # React frontend
│   ├── public/           # Public assets
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── stores/       # State stores (Zustand)
│   │   ├── services/     # API services
│   │   ├── hooks/        # Custom hooks
│   │   ├── context/      # React context
│   │   ├── lib/          # Utilities and constants
│   │   ├── types/        # TypeScript types
│   │   ├── styles/       # Style sheets
│   │   ├── App.tsx       # Main app component
│   │   └── index.tsx     # Entry point
├── database/             # Database migration files
├── scripts/              # Utility scripts
└── README.md
```

## API Endpoints

The backend exposes the following main API endpoints:

- `POST /api/auth/token` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user info
- `GET /api/equipment/` - Get user's equipment
- `POST /api/equipment/` - Create new equipment
- `PUT /api/equipment/{id}` - Update equipment
- `DELETE /api/equipment/{id}` - Delete equipment
- `GET /api/users/` - Get all users (admin only)
- `POST /api/promo-codes/` - Create promo code (admin only)
- `POST /api/promo-codes/redeem` - Redeem promo code

## Running Tests

To be implemented...

## Deployment

For deployment instructions, see the deployment guide in the documentation.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Contact

Created by [Your Name] - feel free to contact me at [your-email@example.com]

Project Link: [https://github.com/yourusername/equipcare](https://github.com/yourusername/equipcare)# equpcare
