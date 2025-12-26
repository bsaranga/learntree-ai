using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

public class ConceptMapSubGraph : IAuditableEntity
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public string ConceptMapId { get; set; } = null!;

    [ForeignKey(nameof(ConceptMapId))]
    public ConceptMap ConceptMap { get; set; } = null!;

    [Required]
    [Column(TypeName = "jsonb")]
    public string GraphData { get; set; } = null!;

    public bool IsFull { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class ConceptMapSubGraphNodeIndex : IAuditableEntity
{
    public string NodeId { get; set; } = null!;

    [Required]
    public Guid SubgraphId { get; set; }

    [ForeignKey(nameof(SubgraphId))]
    public ConceptMapSubGraph ConceptMapSubGraph { get; set; } = null!;

    [Required]
    [Column(TypeName = "jsonb")]
    public string NodeData { get; set; } = null!;

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class ConceptMapSubGraphEdgeIndex : IAuditableEntity
{
    public string EdgeId { get; set; } = null!;

    [Required]
    public Guid SubgraphId { get; set; }

    [ForeignKey(nameof(SubgraphId))]
    public ConceptMapSubGraph ConceptMapSubGraph { get; set; } = null!;

    public string EdgeDescription { get; set; } = null!;

    [Column(TypeName = "jsonb")]
    public string EdgeData { get; set; } = null!;

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}