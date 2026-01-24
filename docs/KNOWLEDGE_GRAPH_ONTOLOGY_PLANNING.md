# Knowledge Graph Ontology Planning

This document outlines the technical design for implementing SKOS-based knowledge graphs in LearnTree, including domain entities, relational schema, and the relationship between Concept Graphs and Knowledge Graphs.

---

## Conceptual Architecture

### Two Distinct Layers

LearnTree maintains two complementary layers:

| Layer | Purpose | Storage | User Interaction |
|-------|---------|---------|------------------|
| **Concept Graph (CG)** | Visual exploration and manipulation | Apache AGE | Direct (create, edit, expand, navigate) |
| **Knowledge Graph (KG)** | Semantic structure and reasoning | PostgreSQL + AGE | Indirect (projected from CG, queried) |

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                           │
│                    (Graph Canvas + Chat)                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      CONCEPT GRAPH (CG)                         │
│  • Single entity type: Concept                                  │
│  • Single relationship type: RELATES_TO                         │
│  • Visual nodes with positions, colors, sizes                   │
│  • Informal, user-friendly structure                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                         1:1 MAPPING
                (automatic and in the background)
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                KNOWLEDGE GRAPH (KG) — exactly one per CG        │
│  • Multiple typed entities (skos:Concept, extensions)           │
│  • Rich relationships (broader, narrower, related, custom)      │
│  • CG Concepts expand to KG Concepts (1:N within the KG)        │
│  • Ontology-constrained, queryable structure                    │
└─────────────────────────────────────────────────────────────────┘
```

### CG Simplicity Model

The Concept Graph intentionally uses a **minimal, informal schema**:

| Element | CG | KG |
|---------|-----|-----|
| **Entity Type** | `Concept` (single type) | Multiple types (`skos:Concept`, domain extensions) |
| **Relationship Type** | `RELATES_TO` (single type) | Multiple types (`broader`, `narrower`, `related`, custom) |
| **Structure** | Flat, user-friendly | Hierarchical, semantically rich |

This simplicity keeps the visual layer intuitive for users while the KG handles semantic complexity behind the scenes.

### CG Node → KG Concept Expansion (Within the Single KG)

Within a CG's corresponding KG, a single CG Concept may be **expanded** into multiple KG concepts:

```
CG Layer (simple)                    KG Layer (rich)
─────────────────                    ───────────────
                                     ┌─────────────────┐
                                     │ Machine Learning│ (skos:Concept)
┌─────────────────┐                  │ [broader: AI]   │
│ Machine Learning│   ═══════════►   ├─────────────────┤
│    (Concept)    │   expansion      │ Supervised ML   │ (ml:Algorithm)
│                 │                  │ [narrower: ML]  │
└─────────────────┘                  ├─────────────────┤
                                     │ Neural Networks │ (ml:Technique)
                                     │ [narrower: ML]  │
                                     └─────────────────┘
```

The expansion process (all within the single KG):
1. **Keep as-is**: CG Concept maps 1:1 to a KG Concept (simplest case)
2. **Decompose**: CG Concept is broken into related sub-concepts with typed relationships
3. **Enrich**: Additional properties and relationships are inferred

**Important**: This is expansion of *concepts within the KG*, not creation of multiple KGs. Each CG always has exactly one KG.

**Referential integrity is maintained**: Every KG concept tracks its source CG node via `ConceptNodeMapping`, enabling bidirectional navigation.

### Key Principles

1. **CGs are the source of truth for visual state** — node positions, user preferences, expansion history
2. **KG is the source of truth for semantic structure** — typed entities, ontology-compliant relationships
3. **One CG → One KG (always)** — each Concept Graph has exactly one Knowledge Graph; this is a strict 1:1 relationship
4. **Projection is implicit and continuous** — as a CG evolves, its corresponding KG is automatically updated in the background
5. **Bidirectional evolution** — the CG primarily drives the KG, but the KG may fire events back to the CG layer (e.g., de-duplication suggestions)
6. **One ontology per KG** — each KG has a single evolving ontology that extends SKOS

---

## SKOS Foundation

### Why SKOS?

SKOS (Simple Knowledge Organization System) is a W3C standard that provides:

- **Simplicity** — minimal core concepts that users can understand
- **Extensibility** — custom entity and relationship types can extend the base
- **Interoperability** — standard URIs enable future export to RDF/JSON-LD
- **Semantic richness** — hierarchical (broader/narrower) and associative (related) relationships

### Core SKOS Elements Used

| SKOS Element | Purpose in LearnTree |
|--------------|---------------------|
| `skos:Concept` | Base entity type for all projected nodes |
| `skos:ConceptScheme` | Container for a coherent set of concepts (maps to KG) |
| `skos:broader` | Hierarchical parent relationship |
| `skos:narrower` | Hierarchical child relationship |
| `skos:related` | Associative (non-hierarchical) relationship |
| `skos:prefLabel` | Primary display name |
| `skos:altLabel` | Alternative names (synonyms) |
| `skos:definition` | Formal definition text |
| `skos:note` | General notes |
| `skos:scopeNote` | Usage context |
| `skos:inScheme` | Links concept to its scheme |

---

## Domain Entities (Entity Framework)

The following C# domain entities should be created in `learntree.domain`:

### Ontology.cs

```csharp
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// Represents an ontology namespace (e.g., SKOS core or a user extension).
/// Ontologies define the vocabulary of entity types, relationship types, and properties
/// available for use in knowledge graphs.
/// </summary>
public class Ontology : IAuditableEntity
{
    /// <summary>
    /// Unique identifier for the ontology.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = null!;

    /// <summary>
    /// Human-readable name of the ontology.
    /// </summary>
    [Required]
    [MaxLength(255)]
    public string Name { get; set; } = null!;

    /// <summary>
    /// Short prefix used in compact URIs (e.g., "skos", "ltree").
    /// </summary>
    [Required]
    [MaxLength(50)]
    public string Prefix { get; set; } = null!;

    /// <summary>
    /// Full namespace URI (e.g., "http://www.w3.org/2004/02/skos/core#").
    /// </summary>
    [MaxLength(512)]
    public string? NamespaceUri { get; set; }

    /// <summary>
    /// Description of the ontology's purpose and scope.
    /// </summary>
    public string? Description { get; set; }

    /// <summary>
    /// Whether this is a system ontology (immutable, e.g., SKOS).
    /// </summary>
    public bool IsSystem { get; set; } = false;

    /// <summary>
    /// Version identifier for the ontology.
    /// </summary>
    [MaxLength(50)]
    public string? Version { get; set; }

    /// <summary>
    /// Foreign key to parent ontology (e.g., SKOS) that this ontology extends.
    /// NULL for base ontologies like SKOS.
    /// </summary>
    [MaxLength(36)]
    public string? ParentOntologyId { get; set; }

    /// <summary>
    /// Navigation property to the parent ontology.
    /// </summary>
    [ForeignKey(nameof(ParentOntologyId))]
    public Ontology? ParentOntology { get; set; }

    /// <summary>
    /// Navigation property to child ontologies that extend this one.
    /// </summary>
    public ICollection<Ontology> ChildOntologies { get; set; } = new List<Ontology>();

    /// <summary>
    /// Navigation property to entity types defined in this ontology.
    /// </summary>
    public ICollection<EntityType> EntityTypes { get; set; } = new List<EntityType>();

    /// <summary>
    /// Navigation property to relationship types defined in this ontology.
    /// </summary>
    public ICollection<RelationshipType> RelationshipTypes { get; set; } = new List<RelationshipType>();

    /// <summary>
    /// Navigation property to property types defined in this ontology.
    /// </summary>
    public ICollection<PropertyType> PropertyTypes { get; set; } = new List<PropertyType>();

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
```

### EntityType.cs

```csharp
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// Represents a class/type of entity in an ontology (e.g., skos:Concept).
/// Entity types define what kinds of nodes can exist in a knowledge graph.
/// </summary>
public class EntityType : IAuditableEntity
{
    /// <summary>
    /// Unique identifier for the entity type.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = null!;

    /// <summary>
    /// Foreign key to the ontology that defines this type.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string OntologyId { get; set; } = null!;

    /// <summary>
    /// Navigation property to the parent ontology.
    /// </summary>
    [ForeignKey(nameof(OntologyId))]
    public Ontology Ontology { get; set; } = null!;

    /// <summary>
    /// Local name within the ontology (e.g., "Concept").
    /// Combined with ontology namespace to form full URI.
    /// </summary>
    [Required]
    [MaxLength(255)]
    public string LocalName { get; set; } = null!;

    /// <summary>
    /// Human-readable label for display.
    /// </summary>
    [MaxLength(255)]
    public string? Label { get; set; }

    /// <summary>
    /// Description of what this entity type represents.
    /// </summary>
    public string? Description { get; set; }

    /// <summary>
    /// Foreign key to parent type for inheritance (e.g., med:Disease extends skos:Concept).
    /// </summary>
    [MaxLength(36)]
    public string? ParentTypeId { get; set; }

    /// <summary>
    /// Navigation property to the parent type.
    /// </summary>
    [ForeignKey(nameof(ParentTypeId))]
    public EntityType? ParentType { get; set; }

    /// <summary>
    /// Whether this type is abstract (cannot be instantiated directly).
    /// </summary>
    public bool IsAbstract { get; set; } = false;

    /// <summary>
    /// Navigation property to child types that inherit from this type.
    /// </summary>
    public ICollection<EntityType> ChildTypes { get; set; } = new List<EntityType>();

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
```

### RelationshipType.cs

```csharp
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// Represents a type of relationship between entities (e.g., skos:broader).
/// Relationship types define what kinds of edges can exist in a knowledge graph.
/// </summary>
public class RelationshipType : IAuditableEntity
{
    /// <summary>
    /// Unique identifier for the relationship type.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = null!;

    /// <summary>
    /// Foreign key to the ontology that defines this type.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string OntologyId { get; set; } = null!;

    /// <summary>
    /// Navigation property to the parent ontology.
    /// </summary>
    [ForeignKey(nameof(OntologyId))]
    public Ontology Ontology { get; set; } = null!;

    /// <summary>
    /// Local name within the ontology (e.g., "broader").
    /// </summary>
    [Required]
    [MaxLength(255)]
    public string LocalName { get; set; } = null!;

    /// <summary>
    /// Human-readable label for display.
    /// </summary>
    [MaxLength(255)]
    public string? Label { get; set; }

    /// <summary>
    /// Description of what this relationship represents.
    /// </summary>
    public string? Description { get; set; }

    /// <summary>
    /// Foreign key constraining the source entity type (NULL = any type).
    /// </summary>
    [MaxLength(36)]
    public string? DomainTypeId { get; set; }

    /// <summary>
    /// Navigation property to the domain (source) type constraint.
    /// </summary>
    [ForeignKey(nameof(DomainTypeId))]
    public EntityType? DomainType { get; set; }

    /// <summary>
    /// Foreign key constraining the target entity type (NULL = any type).
    /// </summary>
    [MaxLength(36)]
    public string? RangeTypeId { get; set; }

    /// <summary>
    /// Navigation property to the range (target) type constraint.
    /// </summary>
    [ForeignKey(nameof(RangeTypeId))]
    public EntityType? RangeType { get; set; }

    /// <summary>
    /// Whether the relationship is symmetric (A rel B implies B rel A).
    /// Example: skos:related is symmetric.
    /// </summary>
    public bool IsSymmetric { get; set; } = false;

    /// <summary>
    /// Whether the relationship is transitive (A rel B and B rel C implies A rel C).
    /// Example: skos:broader is transitive.
    /// </summary>
    public bool IsTransitive { get; set; } = false;

    /// <summary>
    /// Whether the relationship is reflexive (A rel A is always true).
    /// </summary>
    public bool IsReflexive { get; set; } = false;

    /// <summary>
    /// Foreign key to the inverse relationship type (e.g., broader ↔ narrower).
    /// </summary>
    [MaxLength(36)]
    public string? InverseTypeId { get; set; }

    /// <summary>
    /// Navigation property to the inverse relationship type.
    /// </summary>
    [ForeignKey(nameof(InverseTypeId))]
    public RelationshipType? InverseType { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
```

### PropertyType.cs

```csharp
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// Represents a data property that can be attached to entities (e.g., skos:prefLabel).
/// Property types define the schema for entity attributes.
/// </summary>
public class PropertyType : IAuditableEntity
{
    /// <summary>
    /// Unique identifier for the property type.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = null!;

    /// <summary>
    /// Foreign key to the ontology that defines this property.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string OntologyId { get; set; } = null!;

    /// <summary>
    /// Navigation property to the parent ontology.
    /// </summary>
    [ForeignKey(nameof(OntologyId))]
    public Ontology Ontology { get; set; } = null!;

    /// <summary>
    /// Local name within the ontology (e.g., "prefLabel").
    /// </summary>
    [Required]
    [MaxLength(255)]
    public string LocalName { get; set; } = null!;

    /// <summary>
    /// Human-readable label for display.
    /// </summary>
    [MaxLength(255)]
    public string? Label { get; set; }

    /// <summary>
    /// Description of what this property represents.
    /// </summary>
    public string? Description { get; set; }

    /// <summary>
    /// Foreign key constraining which entity types can have this property (NULL = any).
    /// </summary>
    [MaxLength(36)]
    public string? DomainTypeId { get; set; }

    /// <summary>
    /// Navigation property to the domain type constraint.
    /// </summary>
    [ForeignKey(nameof(DomainTypeId))]
    public EntityType? DomainType { get; set; }

    /// <summary>
    /// Data type of the property value.
    /// Values: string, text, integer, decimal, boolean, date, datetime, uri, langString
    /// </summary>
    [Required]
    [MaxLength(50)]
    public string DataType { get; set; } = "string";

    /// <summary>
    /// Whether this property is required on entities of the domain type.
    /// </summary>
    public bool IsRequired { get; set; } = false;

    /// <summary>
    /// Whether this property can have multiple values (e.g., altLabel).
    /// </summary>
    public bool IsMultiValued { get; set; } = false;

    /// <summary>
    /// Maximum length for string/text values (NULL = unlimited).
    /// </summary>
    public int? MaxLength { get; set; }

    /// <summary>
    /// Regex pattern for validation (NULL = no pattern validation).
    /// </summary>
    [MaxLength(255)]
    public string? Pattern { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
```

### KnowledgeGraph.cs

```csharp
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// Represents a knowledge graph that is automatically projected from a concept graph.
/// IMPORTANT: Each CG has exactly ONE KG (strict 1:1 relationship). A CG never creates multiple KGs.
/// The KG evolves together with its CG through continuous background sync.
/// The KG contains SKOS-typed concepts and relationships with a single evolving ontology.
/// </summary>
public class KnowledgeGraph : IAuditableEntity
{
    /// <summary>
    /// Unique identifier for the knowledge graph.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = null!;

    /// <summary>
    /// Foreign key to the source concept graph (1:1 relationship).
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string ConceptGraphId { get; set; } = null!;

    /// <summary>
    /// Navigation property to the source concept graph.
    /// </summary>
    [ForeignKey(nameof(ConceptGraphId))]
    public ConceptGraph ConceptGraph { get; set; } = null!;

    /// <summary>
    /// Foreign key to the ontology used by this knowledge graph.
    /// Each KG has exactly one ontology that extends SKOS and evolves over time.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string OntologyId { get; set; } = null!;

    /// <summary>
    /// Navigation property to the KG's ontology.
    /// </summary>
    [ForeignKey(nameof(OntologyId))]
    public Ontology Ontology { get; set; } = null!;

    /// <summary>
    /// Apache AGE graph name for storing instance data.
    /// Format: kg_{conceptGraphId}
    /// </summary>
    [Required]
    [MaxLength(255)]
    public string AgeGraphName { get; set; } = null!;

    /// <summary>
    /// Current count of concepts in the KG.
    /// </summary>
    public int ConceptCount { get; set; } = 0;

    /// <summary>
    /// Current count of relationships in the KG.
    /// </summary>
    public int RelationshipCount { get; set; } = 0;

    /// <summary>
    /// Timestamp of the last successful sync from CG.
    /// </summary>
    public DateTime? LastSyncedAt { get; set; }

    /// <summary>
    /// Navigation property to sync events for this KG.
    /// </summary>
    public ICollection<KnowledgeGraphSyncEvent> SyncEvents { get; set; } = new List<KnowledgeGraphSyncEvent>();

    /// <summary>
    /// Navigation property to CG node → KG concept mappings.
    /// </summary>
    public ICollection<ConceptNodeMapping> NodeMappings { get; set; } = new List<ConceptNodeMapping>();

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
```

### KnowledgeGraphSyncEvent.cs

```csharp
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// Records sync events between a concept graph and its knowledge graph.
/// Used for auditing, debugging, and tracking the continuous projection process.
/// </summary>
public class KnowledgeGraphSyncEvent : IAuditableEntity
{
    /// <summary>
    /// Unique identifier for the sync event.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = null!;

    /// <summary>
    /// Foreign key to the knowledge graph.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string KnowledgeGraphId { get; set; } = null!;

    /// <summary>
    /// Navigation property to the knowledge graph.
    /// </summary>
    [ForeignKey(nameof(KnowledgeGraphId))]
    public KnowledgeGraph KnowledgeGraph { get; set; } = null!;

    /// <summary>
    /// Direction of the sync event.
    /// Values: "cg_to_kg" (normal projection), "kg_to_cg" (e.g., de-duplication feedback)
    /// </summary>
    [Required]
    [MaxLength(20)]
    public string Direction { get; set; } = "cg_to_kg";

    /// <summary>
    /// Type of sync event.
    /// Values: "node_added", "node_updated", "node_removed", "edge_added", "edge_updated",
    ///         "edge_removed", "bulk_sync", "deduplication", "type_inference"
    /// </summary>
    [Required]
    [MaxLength(50)]
    public string EventType { get; set; } = null!;

    /// <summary>
    /// Number of nodes affected in this sync event.
    /// </summary>
    public int NodesAffected { get; set; } = 0;

    /// <summary>
    /// Number of edges affected in this sync event.
    /// </summary>
    public int EdgesAffected { get; set; } = 0;

    /// <summary>
    /// JSON metadata about the sync event (affected IDs, error details, etc.).
    /// </summary>
    [Column(TypeName = "jsonb")]
    public string? Metadata { get; set; }

    /// <summary>
    /// Whether the sync completed successfully.
    /// </summary>
    public bool Success { get; set; } = true;

    /// <summary>
    /// Error message if sync failed.
    /// </summary>
    public string? ErrorMessage { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
```

### ConceptNodeMapping.cs

```csharp
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// Maps CG nodes to their corresponding KG concepts within the single KG.
/// Maintains referential integrity between the visual layer (CG) and semantic layer (KG).
/// A single CG node can map to multiple KG concepts (1:N) when expansion occurs,
/// but all mappings are within the same KG (since each CG has exactly one KG).
/// </summary>
public class ConceptNodeMapping : IAuditableEntity
{
    /// <summary>
    /// Unique identifier for the mapping.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = null!;

    /// <summary>
    /// Foreign key to the knowledge graph.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string KnowledgeGraphId { get; set; } = null!;

    /// <summary>
    /// Navigation property to the knowledge graph.
    /// </summary>
    [ForeignKey(nameof(KnowledgeGraphId))]
    public KnowledgeGraph KnowledgeGraph { get; set; } = null!;

    /// <summary>
    /// The CG node ID (from Apache AGE graph).
    /// This is the source node in the Concept Graph.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string CgNodeId { get; set; } = null!;

    /// <summary>
    /// The KG concept ID (from Apache AGE graph).
    /// This is the target concept in the Knowledge Graph.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string KgConceptId { get; set; } = null!;

    /// <summary>
    /// Whether this is the primary KG concept for the CG node.
    /// When a CG node expands to multiple KG concepts, one is marked as primary.
    /// </summary>
    public bool IsPrimary { get; set; } = true;

    /// <summary>
    /// The entity type of the KG concept.
    /// </summary>
    [MaxLength(36)]
    public string? EntityTypeId { get; set; }

    /// <summary>
    /// Navigation property to the entity type.
    /// </summary>
    [ForeignKey(nameof(EntityTypeId))]
    public EntityType? EntityType { get; set; }

    /// <summary>
    /// How this mapping was created.
    /// Values: "direct" (1:1 mapping), "expansion" (CG node was decomposed),
    ///         "inference" (KG inferred additional concept)
    /// </summary>
    [Required]
    [MaxLength(20)]
    public string MappingType { get; set; } = "direct";

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
```

---

## Relational Schema Summary

```
┌─────────────────┐       ┌──────────────────┐
│   Ontology      │       │  EntityType      │
├─────────────────┤       ├──────────────────┤
│ Id (PK)         │◄──────│ OntologyId (FK)  │
│ Name            │       │ Id (PK)          │
│ Prefix          │       │ LocalName        │
│ NamespaceUri    │       │ ParentTypeId(FK) │──┐
│ IsSystem        │       │ ...              │  │ (self-ref)
│ ParentOntologyId│──┐    └──────────────────┘◄─┘
└─────────────────┘◄─┘
      (self-ref for extension hierarchy)
        │
        │
        ▼
┌──────────────────┐      ┌──────────────────┐
│ RelationshipType │      │  PropertyType    │
├──────────────────┤      ├──────────────────┤
│ OntologyId (FK)  │      │ OntologyId (FK)  │
│ Id (PK)          │      │ Id (PK)          │
│ LocalName        │      │ LocalName        │
│ DomainTypeId(FK) │      │ DomainTypeId(FK) │
│ RangeTypeId (FK) │      │ DataType         │
│ InverseTypeId(FK)│──┐   │ IsRequired       │
│ IsSymmetric      │  │   │ IsMultiValued    │
│ IsTransitive     │  │   └──────────────────┘
└──────────────────┘◄─┘
                          (self-ref for inverse)


┌─────────────────┐                    ┌─────────────────┐
│  ConceptGraph   │ 1:1                │  KnowledgeGraph │
├─────────────────┤◄───────────────────├─────────────────┤
│ Id (PK)         │                    │ Id (PK)         │
│ Name            │                    │ ConceptGraphId  │
│ UserId (FK)     │                    │ OntologyId (FK) │───► Ontology
│ Metadata        │                    │ AgeGraphName    │
│                 │                    │ ConceptCount    │
│ ┌─────────────┐ │                    │ LastSyncedAt    │
│ │ AGE: Nodes  │ │                    └─────────────────┘
│ │ (Concept)   │ │                            │
│ │ RELATES_TO  │ │                            │ 1:N
│ └─────────────┘ │                            ▼
└─────────────────┘                    ┌─────────────────────────┐
        │                              │  ConceptNodeMapping     │
        │                              ├─────────────────────────┤
        │         1:N                  │ Id (PK)                 │
        └─────────────────────────────►│ KnowledgeGraphId (FK)   │
          (one CG node can map         │ CgNodeId                │◄── AGE node ID
           to multiple KG concepts)    │ KgConceptId             │◄── AGE node ID
                                       │ IsPrimary               │
                                       │ EntityTypeId (FK)       │───► EntityType
                                       │ MappingType             │
                                       └─────────────────────────┘
                                               │
                                               │ 1:N
                                               ▼
                                       ┌─────────────────────────┐
                                       │ KnowledgeGraphSyncEvent │
                                       ├─────────────────────────┤
                                       │ Id (PK)                 │
                                       │ KnowledgeGraphId (FK)   │
                                       │ Direction               │
                                       │ EventType               │
                                       │ NodesAffected           │
                                       │ EdgesAffected           │
                                       │ Success                 │
                                       └─────────────────────────┘
```

### Key Relationships

| Relationship | Cardinality | Description |
|--------------|-------------|-------------|
| ConceptGraph → KnowledgeGraph | **1:1 (strict)** | Each CG has exactly one KG — never multiple |
| KnowledgeGraph → Ontology | N:1 | Each KG has one evolving ontology (extends SKOS) |
| KnowledgeGraph → SyncEvent | 1:N | Audit trail of sync operations |
| KnowledgeGraph → ConceptNodeMapping | 1:N | Tracks CG node → KG concept references |
| CG Node → KG Concept (via mapping) | 1:N | One CG node can expand to multiple KG concepts *within the single KG* |
| Ontology → EntityType | 1:N | Types defined in ontology |
| Ontology → RelationshipType | 1:N | Relationships defined in ontology |
| Ontology → PropertyType | 1:N | Properties defined in ontology |

---

## SKOS Seed Data

The SKOS ontology should be seeded as immutable system data during database initialization:

```csharp
// In a migration or seed data class
public static class SkosSeeder
{
    public static readonly string SkosOntologyId = "00000000-0000-0000-0000-000000000001";

    public static Ontology GetSkosOntology() => new()
    {
        Id = SkosOntologyId,
        Name = "SKOS Core Vocabulary",
        Prefix = "skos",
        NamespaceUri = "http://www.w3.org/2004/02/skos/core#",
        Description = "Simple Knowledge Organization System - W3C Recommendation",
        IsSystem = true,
        Version = "2009-08-18"
    };

    public static IEnumerable<EntityType> GetSkosEntityTypes()
    {
        yield return new EntityType
        {
            Id = "skos-concept",
            OntologyId = SkosOntologyId,
            LocalName = "Concept",
            Label = "Concept",
            Description = "A unit of thought - an idea, meaning, or category of objects"
        };
        yield return new EntityType
        {
            Id = "skos-conceptscheme",
            OntologyId = SkosOntologyId,
            LocalName = "ConceptScheme",
            Label = "Concept Scheme",
            Description = "A set of concepts, optionally with semantic relationships"
        };
        yield return new EntityType
        {
            Id = "skos-collection",
            OntologyId = SkosOntologyId,
            LocalName = "Collection",
            Label = "Collection",
            Description = "A labeled or ordered group of concepts"
        };
    }

    public static IEnumerable<RelationshipType> GetSkosRelationshipTypes()
    {
        yield return new RelationshipType
        {
            Id = "skos-broader",
            OntologyId = SkosOntologyId,
            LocalName = "broader",
            Label = "has broader concept",
            Description = "Relates a concept to a more general concept",
            IsTransitive = true,
            InverseTypeId = "skos-narrower"
        };
        yield return new RelationshipType
        {
            Id = "skos-narrower",
            OntologyId = SkosOntologyId,
            LocalName = "narrower",
            Label = "has narrower concept",
            Description = "Relates a concept to a more specific concept",
            IsTransitive = true,
            InverseTypeId = "skos-broader"
        };
        yield return new RelationshipType
        {
            Id = "skos-related",
            OntologyId = SkosOntologyId,
            LocalName = "related",
            Label = "has related concept",
            Description = "Relates a concept to another with associative (non-hierarchical) link",
            IsSymmetric = true
        };
        yield return new RelationshipType
        {
            Id = "skos-inscheme",
            OntologyId = SkosOntologyId,
            LocalName = "inScheme",
            Label = "is in scheme",
            Description = "Relates a concept to the concept scheme it belongs to"
        };
        yield return new RelationshipType
        {
            Id = "skos-topconceptof",
            OntologyId = SkosOntologyId,
            LocalName = "topConceptOf",
            Label = "is top concept of",
            Description = "Relates a concept to a scheme where it is a top-level concept"
        };
        // Mapping relationships for inter-scheme links
        yield return new RelationshipType
        {
            Id = "skos-exactmatch",
            OntologyId = SkosOntologyId,
            LocalName = "exactMatch",
            Label = "has exact match",
            Description = "Indicates high degree of confidence that concepts are interchangeable",
            IsSymmetric = true,
            IsTransitive = true
        };
        yield return new RelationshipType
        {
            Id = "skos-closematch",
            OntologyId = SkosOntologyId,
            LocalName = "closeMatch",
            Label = "has close match",
            Description = "Indicates concepts are similar enough to be used interchangeably in some contexts",
            IsSymmetric = true
        };
    }

    public static IEnumerable<PropertyType> GetSkosPropertyTypes()
    {
        var conceptId = "skos-concept";

        yield return new PropertyType
        {
            Id = "skos-preflabel",
            OntologyId = SkosOntologyId,
            LocalName = "prefLabel",
            Label = "Preferred Label",
            Description = "The preferred lexical label for a resource",
            DomainTypeId = conceptId,
            DataType = "langString",
            IsRequired = true,
            IsMultiValued = false
        };
        yield return new PropertyType
        {
            Id = "skos-altlabel",
            OntologyId = SkosOntologyId,
            LocalName = "altLabel",
            Label = "Alternative Label",
            Description = "An alternative lexical label (synonym, abbreviation)",
            DomainTypeId = conceptId,
            DataType = "langString",
            IsMultiValued = true
        };
        yield return new PropertyType
        {
            Id = "skos-hiddenlabel",
            OntologyId = SkosOntologyId,
            LocalName = "hiddenLabel",
            Label = "Hidden Label",
            Description = "A label for search/indexing not intended for display",
            DomainTypeId = conceptId,
            DataType = "langString",
            IsMultiValued = true
        };
        yield return new PropertyType
        {
            Id = "skos-definition",
            OntologyId = SkosOntologyId,
            LocalName = "definition",
            Label = "Definition",
            Description = "A formal explanation of the meaning of a concept",
            DomainTypeId = conceptId,
            DataType = "langString"
        };
        yield return new PropertyType
        {
            Id = "skos-example",
            OntologyId = SkosOntologyId,
            LocalName = "example",
            Label = "Example",
            Description = "An example of the use of a concept",
            DomainTypeId = conceptId,
            DataType = "langString",
            IsMultiValued = true
        };
        yield return new PropertyType
        {
            Id = "skos-note",
            OntologyId = SkosOntologyId,
            LocalName = "note",
            Label = "Note",
            Description = "A general note about the concept",
            DomainTypeId = conceptId,
            DataType = "langString",
            IsMultiValued = true
        };
        yield return new PropertyType
        {
            Id = "skos-scopenote",
            OntologyId = SkosOntologyId,
            LocalName = "scopeNote",
            Label = "Scope Note",
            Description = "Information about intended meaning or application",
            DomainTypeId = conceptId,
            DataType = "langString"
        };
        yield return new PropertyType
        {
            Id = "skos-notation",
            OntologyId = SkosOntologyId,
            LocalName = "notation",
            Label = "Notation",
            Description = "A notation or code for the concept",
            DomainTypeId = conceptId,
            DataType = "string",
            IsMultiValued = true
        };
    }
}
```

---

## Extension Ontologies

When a user needs domain-specific types, they create an extension ontology that inherits from SKOS:

### Example: KG-Specific Ontology (Auto-Created)

When a KnowledgeGraph is created, a KG-specific ontology is automatically generated that extends SKOS:

```csharp
// Auto-created when KG is initialized
var kgOntology = new Ontology
{
    Id = $"kg-ontology-{knowledgeGraph.Id}",
    Name = $"Ontology for {conceptGraph.Name}",
    Prefix = $"kg{knowledgeGraph.Id[..8]}", // Short unique prefix
    NamespaceUri = $"https://learntree.ai/kg/{knowledgeGraph.Id}/ontology#",
    IsSystem = false,
    ParentOntologyId = SkosSeeder.SkosOntologyId  // Extends SKOS
};
```

### Example: Adding Domain-Specific Types

As the CG evolves, the sync process may add domain-specific types to the KG's ontology:

```csharp
// Sync process detects medical concepts and adds types

// Entity types extend skos:Concept
var diseaseType = new EntityType
{
    OntologyId = medicalOntology.Id,
    LocalName = "Disease",
    Label = "Disease",
    Description = "A medical condition or disorder",
    ParentTypeId = "skos-concept"  // Inherits from skos:Concept
};

var treatmentType = new EntityType
{
    OntologyId = medicalOntology.Id,
    LocalName = "Treatment",
    Label = "Treatment",
    ParentTypeId = "skos-concept"
};

// Domain-specific relationships
var treatsWithRel = new RelationshipType
{
    OntologyId = medicalOntology.Id,
    LocalName = "treatsWith",
    Label = "is treated with",
    DomainTypeId = diseaseType.Id,
    RangeTypeId = treatmentType.Id
};

// Domain-specific properties
var icdCodeProp = new PropertyType
{
    OntologyId = medicalOntology.Id,
    LocalName = "icdCode",
    Label = "ICD-10 Code",
    DomainTypeId = diseaseType.Id,
    DataType = "string",
    Pattern = @"^[A-Z]\d{2}(\.\d{1,2})?$"
};
```

---

## Instance Data in Apache AGE

The actual KG content (concepts, relationships) is stored in Apache AGE graphs:

```sql
-- Create graph for a knowledge graph
SELECT create_graph('kg_user123_abc');

-- Create a concept node
SELECT * FROM cypher('kg_user123_abc', $$
    CREATE (c:Concept {
        id: 'uuid-here',
        entity_type_id: 'skos-concept',
        prefLabel: 'Machine Learning',
        altLabel: ['ML', 'Statistical Learning'],
        definition: 'A subset of AI that enables systems to learn from data'
    })
    RETURN c
$$) AS (node agtype);

-- Create hierarchical relationship
SELECT * FROM cypher('kg_user123_abc', $$
    MATCH (child:Concept {id: 'ml-uuid'})
    MATCH (parent:Concept {id: 'ai-uuid'})
    CREATE (child)-[r:broader {
        relationship_type_id: 'skos-broader'
    }]->(parent)
    RETURN r
$$) AS (rel agtype);
```

---

## Continuous Sync: CG ↔ KG

Projection is **automatic and continuous** — as users interact with the Concept Graph, changes are immediately reflected in the Knowledge Graph in the background. This is not a user-triggered action but an implicit system behavior.

### Sync Direction

```
┌─────────────────┐                      ┌─────────────────┐
│  Concept Graph  │ ════════════════════►│ Knowledge Graph │
│    (Primary)    │   Continuous Sync    │   (Derived)     │
│                 │◄════════════════════ │                 │
└─────────────────┘   Feedback Events    └─────────────────┘
```

| Direction | Trigger | Examples |
|-----------|---------|----------|
| **CG → KG** (primary) | Any CG mutation | Node added, edge created, node expanded, content updated |
| **KG → CG** (feedback) | KG analysis detects issues | De-duplication suggestions, type conflicts, orphan detection |

### Sync Process (CG → KG)

When a CG mutation occurs:

1. **Queue Mutation**: Add to background processing queue
2. **LLM Generation**: Call LLM with:
   - CG node content (name, data, context)
   - Available ontology schema (entity types, relationship types)
   - Existing KG context (nearby concepts for coherence)
3. **LLM Output**: Receives typed KG content:
   - Typed concept(s) with `entity_type_id`
   - Typed relationships with `relationship_type_id`
   - Properties (`prefLabel`, `definition`, etc.)
4. **Validation**: Verify LLM output against ontology
   - Unknown entity type → fallback to `skos:Concept`
   - Unknown relationship type → fallback to `skos:related`
5. **Create KG Structure**:
   - Create typed KG concept(s) in AGE graph
   - Create typed relationships between KG concepts
6. **Record Mappings**: Create `ConceptNodeMapping` entries
   - Mark one as `IsPrimary = true` for direct navigation
   - Set `MappingType` ("direct", "expansion", or "inference")
7. **Log Sync Event**: Record the operation in `KnowledgeGraphSyncEvent`

### Referential Integrity

The `ConceptNodeMapping` table ensures bidirectional navigation:

```sql
-- Find all KG concepts derived from a CG node
SELECT kg.* FROM kg_concepts kg
JOIN concept_node_mappings m ON m.kg_concept_id = kg.id
WHERE m.cg_node_id = 'cg-node-123';

-- Find the source CG node for a KG concept
SELECT m.cg_node_id, m.is_primary, m.mapping_type
FROM concept_node_mappings m
WHERE m.kg_concept_id = 'kg-concept-456';

-- Navigate from CG to primary KG concept
SELECT kg.* FROM kg_concepts kg
JOIN concept_node_mappings m ON m.kg_concept_id = kg.id
WHERE m.cg_node_id = 'cg-node-123' AND m.is_primary = true;
```

### Feedback Events (KG → CG)

The KG can emit events that suggest changes to the CG:

| Event Type | Description | CG Action |
|------------|-------------|-----------|
| `deduplication` | Duplicate concepts detected | Suggest merge or highlight duplicates |
| `type_conflict` | Inconsistent typing | Prompt user to resolve |
| `orphan_detected` | Disconnected concepts | Suggest connections or removal |
| `hierarchy_cycle` | Circular broader/narrower | Highlight for user review |

These are **suggestions**, not automatic mutations — the CG remains the user-controlled layer.

### Ontology Evolution

Each KG has a single ontology that starts from SKOS and grows as needed:

1. **Base**: SKOS core (immutable system ontology)
2. **Extension**: KG-specific types added during sync
3. **Inheritance**: Custom types extend `skos:Concept` or other SKOS types

```
SKOS (system, immutable)
└── kg_ontology_abc123 (KG-specific, evolving)
    ├── Disease (extends skos:Concept)
    ├── Treatment (extends skos:Concept)
    └── treatsWith (new relationship type)
```

---

## Implementation Phases

### Phase 1: Domain Entities & Schema
- [ ] Create domain entities in `learntree.domain`:
  - `Ontology`, `EntityType`, `RelationshipType`, `PropertyType`
  - `KnowledgeGraph`, `KnowledgeGraphSyncEvent`, `ConceptNodeMapping`
- [ ] Add DbContext configurations in `learntree.infrastructure`
- [ ] Generate and apply EF migration
- [ ] Seed SKOS ontology data (immutable system ontology)
- [ ] Auto-create KnowledgeGraph when ConceptGraph is created (1:1)
- [ ] Auto-create KG-specific ontology extending SKOS

### Phase 2: Ontology Management API
- [ ] Add-only endpoints for EntityType, RelationshipType, PropertyType
- [ ] Duplicate detection (prevent same `LocalName` in same ontology)
- [ ] Validation to block modifications to system ontologies
- [ ] Type inheritance resolution
- [ ] API to retrieve ontology schema (for LLM prompts)

### Phase 3: Continuous Sync Infrastructure
- [ ] Mutation queue (in-memory, processed sequentially)
- [ ] Background sync worker service
- [ ] LLM integration for typed KG generation (ontology-aware prompts)
- [ ] Validation layer (verify LLM output against ontology, fallback to defaults)
- [ ] AGE graph operations for sync (create/update concepts and relationships)
- [ ] `ConceptNodeMapping` record creation
- [ ] `KnowledgeGraphSyncEvent` logging

### Phase 4: Feedback System (Low Priority)
- [ ] KG analysis for detecting issues (duplicates, orphans, cycles)
- [ ] Feedback event generation and storage
- [ ] API for CG to consume feedback events
- [ ] Notification center UI in CG view
- [ ] User actions: merge duplicates, accept suggestions, dismiss

### Future Considerations (Post-MVP)
- [ ] Multi-language label support (`langString` with language tags)
- [ ] Ontology deprecation flags (`IsDeprecated`)
- [ ] Cross-KG concept matching (if multi-user features added)

---

## Design Decisions (Resolved)

### 1. Type Assignment Strategy

**Decision: LLM assigns types directly during KG generation**

Since the LLM already generates KG content during the sync/expansion process, it assigns entity and relationship types directly based on the available ontology. No separate "type inference" system is needed.

```
CG Node Mutation
       │
       ▼
┌─────────────────────────────────────────┐
│ LLM KG Generation                       │
│                                         │
│ Prompt includes:                        │
│  • CG node content (name, data)         │
│  • Available ontology schema            │
│  • Existing KG context (nearby nodes)   │
│                                         │
│ LLM outputs:                            │
│  • Typed KG concept(s) with entity_type │
│  • Typed relationships (broader, etc.)  │
│  • Properties (prefLabel, definition)   │
└─────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│ Validation Layer                        │
│  • Verify entity_type exists in ontology│
│  • Verify relationship_type is valid    │
│  • Fallback to skos:Concept if invalid  │
└─────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│ Store in KG + Create Mappings           │
└─────────────────────────────────────────┘
```

**LLM Prompt Structure (Conceptual):**
```
You are expanding a concept graph node into a knowledge graph.

Available Entity Types:
- skos:Concept (general concept)
- skos:Collection (group of concepts)
- [any KG-specific extensions...]

Available Relationship Types:
- skos:broader (parent/generalization)
- skos:narrower (child/specialization)
- skos:related (associative link)
- [any KG-specific extensions...]

CG Node to expand:
- Name: "Machine Learning"
- Context: Child of "Artificial Intelligence"

Generate typed KG content...
```

**Validation Fallbacks:**
- If LLM returns unknown entity type → default to `skos:Concept`
- If LLM returns unknown relationship type → default to `skos:related`
- Log validation failures for ontology improvement

### 2. Sync Granularity

**Decision: Per-mutation with background queue**

```
CG Mutation Event
       │
       ▼
┌─────────────────┐
│  Mutation Queue │ ← Mutations added here immediately
│  (In-Memory)    │
└─────────────────┘
       │
       ▼ (background worker)
┌─────────────────┐
│  Process One    │ → Type inference
│  At a Time      │ → KG update
│                 │ → Mapping record
└─────────────────┘
       │
       ▼
┌─────────────────┐
│  Log Sync Event │
└─────────────────┘
```

- Mutations are queued immediately when they occur in the CG
- Background worker processes queue sequentially (FIFO)
- Each mutation is processed independently
- Ensures consistency and allows for retry on failure

### 3. Multi-language Support

**Decision: Single language only (for now)**

- All labels (`prefLabel`, `altLabel`, etc.) use plain `string` type
- No language tags or `langString` support initially
- Multi-language support will be added once the application shows success and user demand

**Future Migration Path:**
```csharp
// Current (Phase 1)
public string PrefLabel { get; set; }

// Future (when needed)
public Dictionary<string, string> PrefLabels { get; set; } // { "en": "...", "es": "..." }
```

### 4. Ontology Versioning

**Decision: Append-only (no updates, no deletes)**

| Operation | Allowed | Notes |
|-----------|---------|-------|
| Add EntityType | ✅ Yes | Must not duplicate existing `LocalName` in same ontology |
| Add RelationshipType | ✅ Yes | Must not duplicate existing `LocalName` in same ontology |
| Add PropertyType | ✅ Yes | Must not duplicate existing `LocalName` in same ontology |
| Update any type | ❌ No | Prevents breaking existing KG content |
| Delete any type | ❌ No | Prevents orphaning existing KG content |
| Modify system ontology (SKOS) | ❌ No | System ontologies are immutable |

**Enforcement:**
```csharp
// In service layer
public async Task<EntityType> AddEntityType(EntityType type)
{
    // Check for duplicates
    var exists = await _context.EntityTypes
        .AnyAsync(e => e.OntologyId == type.OntologyId
                    && e.LocalName == type.LocalName);

    if (exists)
        throw new DuplicateTypeException($"EntityType '{type.LocalName}' already exists");

    // Check ontology is not system
    var ontology = await _context.Ontologies.FindAsync(type.OntologyId);
    if (ontology.IsSystem)
        throw new ImmutableOntologyException("Cannot modify system ontology");

    return await _context.EntityTypes.AddAsync(type);
}
```

**Deprecation (Future)**: If a type needs to be "removed", add an `IsDeprecated` flag rather than deleting.

### 5. Feedback UX (KG → CG Notifications)

**Decision: Small notification center in CG view (low priority)**

```
┌─────────────────────────────────────────────────────────┐
│  Graph Canvas                              🔔 (2)       │
│                                            ▲            │
│  [Graph visualization...]                  │            │
│                                      Notification       │
│                                      indicator          │
└─────────────────────────────────────────────────────────┘

Clicking 🔔 opens:
┌─────────────────────────────┐
│ KG Insights                 │
├─────────────────────────────┤
│ ⚠️ Possible duplicate:      │
│   "ML" ≈ "Machine Learning" │
│   [Merge] [Ignore]          │
├─────────────────────────────┤
│ 💡 Type suggestion:         │
│   "Python" → SoftwareType?  │
│   [Accept] [Dismiss]        │
└─────────────────────────────┘
```

**Event Types for Notification:**
- `deduplication` — Potential duplicate concepts detected
- `type_suggestion` — KG inferred a more specific type
- `orphan_warning` — Disconnected concept detected
- `hierarchy_cycle` — Circular relationship detected

**Priority: Low** — Implement after core sync is stable. Users can work without this initially.

---

---

## Domain Entity Summary

| Entity | Purpose |
|--------|---------|
| `Ontology` | Namespace container with parent reference for extension hierarchy |
| `EntityType` | Classes like `skos:Concept` with inheritance support |
| `RelationshipType` | Edge types like `broader`/`narrower` with semantic properties |
| `PropertyType` | Data attributes like `prefLabel`, `definition` |
| `KnowledgeGraph` | KG instance — exactly one per ConceptGraph (strict 1:1) |
| `KnowledgeGraphSyncEvent` | Audit trail for continuous CG↔KG sync operations |
| `ConceptNodeMapping` | Links CG nodes to KG concepts (1:N within the single KG) |

**Total: 7 domain entities** (plus existing `ConceptGraph`)

### CG vs KG Structure Comparison

| Aspect | Concept Graph (CG) | Knowledge Graph (KG) |
|--------|-------------------|---------------------|
| **Entity Types** | 1 (`Concept`) | Many (SKOS + extensions) |
| **Relationship Types** | 1 (`RELATES_TO`) | Many (`broader`, `narrower`, `related`, custom) |
| **Node Count** | N nodes | ≥ N nodes (expansion possible) |
| **Schema** | Informal, visual-friendly | Formal, ontology-constrained |
| **User Interaction** | Direct manipulation | Query and analysis |

---

*Last updated: January 2025*
