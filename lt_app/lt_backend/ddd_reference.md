my_app/
│
├── domain/                     # Core business rules (framework-agnostic)
│   ├── __init__.py
│   ├── entities/
│   │   ├── __init__.py
│   │   ├── base.py             # BaseEntity with UUID identity
│   │   └── user.py             # UserEntity inheriting BaseEntity
│   ├── value_objects/
│   │   ├── __init__.py
│   │   ├── email.py
│   │   └── money.py
│   ├── services/
│   │   └── payment_service.py
│   ├── events/
│   │   └── order_created.py
│   ├── repositories/
│   │   └── user_repository.py  # abstract interface
│   └── exceptions.py
│
├── application/                # Application logic (use cases)
│   ├── __init__.py
│   ├── use_cases/
│   │   └── register_user.py
│   ├── dto/
│   │   └── user_dto.py        # Pydantic DTOs
│   └── mappers/
│       └── user_mapper.py
│
├── infrastructure/             # External systems, DB, APIs
│   ├── __init__.py
│   ├── persistence/
│   │   ├── __init__.py
│   │   ├── sqlalchemy_user_repository.py
│   │   └── migrations/
|   ├── readers/
|   |   ├── model_pricing_reader.py
|   |   └── ...
│   ├── services/
│   │   └── pricing_service.py  # combines reader + transformations + caching, etc
│   └── config.py               # DB connection, environment config
│
├── interfaces/                 # Presentation layer / FastAPI API
│   ├── __init__.py
│   ├── api/
│   │   ├── __init__.py
│   │   ├── user_controller.py
│   │   └── order_controller.py
│   └── events/
│       └── order_event_handler.py
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── main.py                     # FastAPI app entrypoint
├── requirements.txt / pyproject.toml
└── README.md