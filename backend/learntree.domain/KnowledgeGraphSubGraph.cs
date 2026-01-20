using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

public class KnowledgeGraphSubGraph : IAuditableEntity
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public string KnowledgeGraphId { get; set; } = null!;

    [ForeignKey(nameof(KnowledgeGraphId))]
    public KnowledgeGraph KnowledgeGraph { get; set; } = null!;

    [Required]
    [Column(TypeName = "jsonb")]
    public string GraphData { get; set; } = null!;

    public bool IsFull { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class KnowledgeGraphSubGraphNodeIndex : IAuditableEntity
{
    public string NodeId { get; set; } = null!;

    [Required]
    public Guid SubgraphId { get; set; }

    [ForeignKey(nameof(SubgraphId))]
    public KnowledgeGraphSubGraph KnowledgeGraphSubGraph { get; set; } = null!;

    [Required]
    [Column(TypeName = "jsonb")]
    public string NodeData { get; set; } = null!;

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class KnowledgeGraphSubGraphEdgeIndex : IAuditableEntity
{
    public string EdgeId { get; set; } = null!;

    [Required]
    public Guid SubgraphId { get; set; }

    [ForeignKey(nameof(SubgraphId))]
    public KnowledgeGraphSubGraph KnowledgeGraphSubGraph { get; set; } = null!;

    public string EdgeDescription { get; set; } = null!;

    [Column(TypeName = "jsonb")]
    public string EdgeData { get; set; } = null!;

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
