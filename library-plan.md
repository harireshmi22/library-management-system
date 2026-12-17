library-management-system/
│
├── backend/
│   │
│   ├── src/
│   │   │
│   │   ├── app.js
│   │   ├── server.js
│   │   │
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   ├── cors.config.js
│   │   │   ├── env.config.js
│   │   │   ├── logger.config.js
│   │   │   └── swagger.config.js
│   │   │
│   │   ├── modules/
│   │   │   │
│   │   │   ├── auth/
│   │   │   │   ├── auth.controller.js
│   │   │   │   ├── auth.service.js
│   │   │   │   ├── auth.repository.js
│   │   │   │   ├── auth.validation.js
│   │   │   │   ├── auth.module.js
│   │   │   │   └── routes/
│   │   │   │       └── v1.routes.js
│   │   │   │
│   │   │   ├── users/
│   │   │   │   ├── user.model.js
│   │   │   │   ├── user.repository.js
│   │   │   │   ├── user.service.js
│   │   │   │   ├── user.controller.js
│   │   │   │   ├── user.validation.js
│   │   │   │   ├── user.module.js
│   │   │   │   └── routes/
│   │   │   │       └── v1.routes.js
│   │   │   │
│   │   │   ├── books/
│   │   │   │   ├── book.model.js // done
│   │   │   │   ├── book.repository.js // done
│   │   │   │   ├── book.service.js // done 
│   │   │   │   ├── book.controller.js // done
│   │   │   │   ├── book.validation.js // done
│   │   │   │   ├── book.module.js
│   │   │   │   └── routes/
│   │   │   │       └── v1.routes.js
│   │   │   │
│   │   │   ├── book-copies/
│   │   │   │   ├── copy.model.js
│   │   │   │   ├── copy.repository.js
│   │   │   │   ├── copy.service.js
│   │   │   │   ├── copy.controller.js
│   │   │   │   ├── copy.validation.js
│   │   │   │   ├── copy.module.js
│   │   │   │   └── routes/
│   │   │   │       └── v1.routes.js
│   │   │   │
│   │   │   ├── categories/
│   │   │   │   ├── category.model.js
│   │   │   │   ├── category.repository.js
│   │   │   │   ├── category.service.js
│   │   │   │   ├── category.controller.js
│   │   │   │   ├── category.module.js
│   │   │   │   └── routes/
│   │   │   │       └── v1.routes.js
│   │   │   │
│   │   │   ├── authors/
│   │   │   │   ├── author.model.js
│   │   │   │   ├── author.repository.js
│   │   │   │   ├── author.service.js
│   │   │   │   ├── author.controller.js
│   │   │   │   ├── author.module.js
│   │   │   │   └── routes/
│   │   │   │       └── v1.routes.js
│   │   │   │
│   │   │   ├── borrowings/
│   │   │   │   ├── borrowing.model.js
│   │   │   │   ├── borrowing.repository.js
│   │   │   │   ├── borrowing.service.js
│   │   │   │   ├── borrowing.controller.js
│   │   │   │   ├── borrowing.validation.js
│   │   │   │   ├── borrowing.module.js
│   │   │   │   └── routes/
│   │   │   │       └── v1.routes.js
│   │   │   │
│   │   │   ├── reservations/
│   │   │   │   ├── reservation.model.js
│   │   │   │   ├── reservation.repository.js
│   │   │   │   ├── reservation.service.js
│   │   │   │   ├── reservation.controller.js
│   │   │   │   ├── reservation.module.js
│   │   │   │   └── routes/
│   │   │   │       └── v1.routes.js
│   │   │   │
│   │   │   ├── fines/
│   │   │   │   ├── fine.model.js
│   │   │   │   ├── fine.repository.js
│   │   │   │   ├── fine.service.js
│   │   │   │   ├── fine.controller.js
│   │   │   │   ├── fine.module.js
│   │   │   │   └── routes/
│   │   │   │       └── v1.routes.js
│   │   │   │
│   │   │   ├── payments/
│   │   │   │   ├── payment.model.js
│   │   │   │   ├── payment.repository.js
│   │   │   │   ├── payment.service.js
│   │   │   │   ├── payment.controller.js
│   │   │   │   ├── payment.module.js
│   │   │   │   └── routes/
│   │   │   │       └── v1.routes.js
│   │   │   │
│   │   │   ├── notifications/
│   │   │   │   ├── notification.model.js
│   │   │   │   ├── notification.repository.js
│   │   │   │   ├── notification.service.js
│   │   │   │   ├── notification.controller.js
│   │   │   │   ├── notification.module.js
│   │   │   │   └── routes/
│   │   │   │       └── v1.routes.js
│   │   │   │
│   │   │   ├── reports/
│   │   │   │   ├── report.repository.js
│   │   │   │   ├── report.service.js
│   │   │   │   ├── report.controller.js
│   │   │   │   ├── report.module.js
│   │   │   │   └── routes/
│   │   │   │       └── v1.routes.js
│   │   │   │
│   │   │   └── dashboard/
│   │   │       ├── dashboard.repository.js
│   │   │       ├── dashboard.service.js
│   │   │       ├── dashboard.controller.js
│   │   │       ├── dashboard.module.js
│   │   │       └── routes/
│   │   │           └── v1.routes.js
│   │   │
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js
│   │   │   ├── role.middleware.js
│   │   │   ├── error.middleware.js
│   │   │   ├── validate.middleware.js
│   │   │   ├── rate-limit.middleware.js
│   │   │   └── not-found.middleware.js
│   │   │
│   │   ├── utils/
│   │   │   ├── ApiError.js
│   │   │   ├── ApiResponse.js
│   │   │   ├── asyncHandler.js
│   │   │   ├── pagination.js
│   │   │   └── date.utils.js
│   │   │
│   │   ├── constants/
│   │   │   ├── roles.js
│   │   │   ├── permissions.js
│   │   │   └── status-codes.js
│   │   │
│   │   ├── jobs/
│   │   │   ├── overdue-check.job.js
│   │   │   └── reminder.job.js
│   │   │
│   │   ├── routes/
│   │   │   └── index.js
│   │   │
│   │   └── docs/
│   │       └── openapi.yaml
│   │
│   ├── tests/
│   │   ├── unit/
│   │   │   ├── books/
│   │   │   ├── borrowings/
│   │   │   └── fines/
│   │   │
│   │   ├── integration/
│   │   │   ├── books.test.js
│   │   │   ├── auth.test.js
│   │   │   └── borrowings.test.js
│   │   │
│   │   └── setup.js
│   │
│   ├── scripts/
│   │   ├── seed-admin.js
│   │   └── seed-books.js
│   │
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── eslint.config.js
│   └── jest.config.js
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── axios.js
│   │   │   └── endpoints.js
│   │   │
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── layout/
│   │   │   └── ui/
│   │   │
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   │
│   │   │   ├── admin/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── ManageBooks.jsx
│   │   │   │   ├── ManageUsers.jsx
│   │   │   │   └── Reports.jsx
│   │   │   │
│   │   │   ├── librarian/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── IssueBook.jsx
│   │   │   │   └── ReturnBook.jsx
│   │   │   │
│   │   │   └── student/
│   │   │       ├── Dashboard.jsx
│   │   │       ├── BrowseBooks.jsx
│   │   │       ├── MyBorrowings.jsx
│   │   │       ├── Reservations.jsx
│   │   │       └── MyFines.jsx
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── books/
│   │   │   ├── borrowings/
│   │   │   └── reservations/
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   └── useDebounce.js
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── routes/
│   │   │   ├── AppRoutes.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   │
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── public/
│   ├── package.json
│   ├── index.html
│   └── vite.config.js
│
├── docs/
│   ├── HLD.md
│   ├── LLD.md
│   ├── API.md
│   └── DATABASE.md
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── README.md
├── .gitignore
└── docker-compose.yml
