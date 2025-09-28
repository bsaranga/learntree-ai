learntree_backend/
│
├── domain/                     # Core domain layer (business rules, pure logic, framework-agnostic)
│   ├── __init__.py
│   ├── entities/               # Entities with identity (User, Order, etc.)
│   │   ├── __init__.py
│   │   ├── base.py             # BaseEntity with UUID identity
│   │   └── user.py             # UserEntity inheriting BaseEntity
│   ├── value_objects/          # Value objects (immutable, equality-based)
│   │   ├── __init__.py
│   │   ├── email.py            # Email value object
│   │   └── money.py            # Money value object
│   ├── services/               # Domain services (complex domain logic not fitting into entities/VOs)
│   │   └── payment_service.py
│   ├── events/                 # Domain events
│   │   └── order_created.py
│   ├── repositories/           # Repository interfaces (abstractions)
│   │   └── user_repository.py  # Abstract repository for User
│   └── exceptions.py           # Domain-specific exceptions
│
├── application/                # Application layer (use cases, orchestrates domain)
│   ├── __init__.py
│   ├── buses/                  # Command/Query bus infrastructure
│   │   └── command_bus.py
│   │   └── query_bus.py
│   ├── commands/               # Command objects (write operations)
│   ├── queries/                # Query objects (read operations)
│   ├── handlers/               # Handlers for commands and queries
│   │   └── command_hanlders/   # Command handlers
│   │   └── query_hanlders/     # Query handlers
│   ├── use_cases/              # Application use cases (coordinate domain logic)
│   │   └── register_user.py
│   ├── dto/                    # Data Transfer Objects (Pydantic schemas for communication)
│   │   └── user_dto.py
│   └── mappers/                # Mapping between DTOs and Entities
│       └── user_mapper.py
│
├── infrastructure/             # Infrastructure layer (technical implementation details)
│   ├── __init__.py
│   ├── persistence/            # Persistence details (database, ORM, migrations)
│   │   ├── __init__.py
│   │   └── migrations/         # Database migration scripts
│   │   └── schema/             # Database schema definitions
│   ├── repositories/           # Repository implementations (DB-backed)
│   ├── services/               # External service implementations (e.g., 3rd party APIs)
│   └── configuration/          # Configuration (DI, env vars, setup)
│
├── presentation/               # Presentation layer (FastAPI, HTTP, CLI, etc.)
│   ├── __init__.py
│   ├── routes/                 # API endpoints / controllers
│   │   ├── __init__.py
│   │   ├── user_controller.py
│   │   └── order_controller.py
│   └── middleware/             # Middleware (auth, logging, error handling)
│   └── utils.py                # Presentation-specific utilities
│
├── tests/                      # Tests (all layers)
│   ├── unit/                   # Unit tests (domain/application logic)
│   ├── integration/            # Integration tests (infrastructure interactions)
│   └── e2e/                    # End-to-end tests (full system flows)
│
├── server.py                   # FastAPI application entrypoint
├── requirements.txt            # Dependencies list
└── README.md                   # Documentation
