# 📘 **Top 20 Rules for Structuring DDD**

### Entities & Value Objects

1. **Entities are defined by identity.** If two entities share the same identity, they represent the same object, regardless of differences in their field values.
2. **Value Objects are defined by their attributes.** They have no identity, and two value objects with the same attribute values are interchangeable.
3. **Repositories manage entities.** They retrieve and persist entities (or aggregates). DTOs and persistence details stay hidden inside the repository.

### Aggregates & Roots

4. **Aggregates group related entities and value objects.** Each aggregate has a single aggregate root that controls access.
5. **Aggregates enforce invariants.** Business rules that must always hold are validated and protected within the aggregate boundary.
6. **Only the root is public.** External code should interact only with the aggregate root, not with internal entities.

### Domain Services & Logic

7. **Put behavior where it belongs.** Logic tied to an entity’s data lives inside the entity; logic tied to a value object’s data lives in the value object.
8. **Use domain services sparingly.** If logic doesn’t naturally belong to a single entity or value object, move it into a stateless domain service.
9. **Domain services remain stateless.** They operate on entities and value objects without holding state themselves.

### Repositories & Persistence

10. **Each aggregate root has one repository.** The repository provides a single access point for its aggregate.
11. **Repositories return full entities or aggregates.** Never return partial data or primitives when an entity is expected.
12. **Use query models for read-only data.** For projections or reporting, use separate DTOs or read models outside the domain.

### Bounded Contexts

13. **Bounded contexts define model boundaries.** Each bounded context owns its domain model and rules.
14. **Don’t share models between contexts.** Translate between contexts using anti-corruption layers instead of reusing entities directly.

### Ubiquitous Language

15. **Speak the language of the domain.** Use the same terms in code, tests, and discussions with domain experts.
16. **Name classes and methods after domain concepts.** Avoid technical or infrastructure-driven naming inside the domain.

### Factories & Creation

17. **Factories build complex objects.** Use them when creating an entity or value object requires more than simple construction.
18. **Factories guarantee validity.** They return objects that are fully initialized and respect domain invariants.

### Events & Integration

19. **Domain events capture what happened.** They represent meaningful business events that have already occurred.
20. **Publish and handle events for integration.** Use domain events to coordinate behavior inside the domain or across bounded contexts.

---

# ✅ **Quick Checklist**

* **Entity** → Identity over time, mutable state.
* **Value Object** → Defined by values, immutable, no identity.
* **Aggregate** → Consistency boundary, root enforces rules.
* **Repository** → Works only with entities/aggregates, persistence hidden.
* **Domain Service** → Stateless logic that doesn’t belong to a single object.
* **Bounded Context** → Explicit boundary for a model; use translation across contexts.
* **Ubiquitous Language** → Domain terms everywhere: code, docs, conversation.
* **Factory** → Creates valid objects when construction is complex.
* **Domain Event** → Immutable record of something that happened, used for integration.