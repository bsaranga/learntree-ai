using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace learntree.infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class KnowledgeGraphSubGraph_And_RelatedIndices_Added : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "KnowledgeGraphSubGraph",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    KnowledgeGraphId = table.Column<string>(type: "character varying(36)", nullable: false),
                    GraphData = table.Column<string>(type: "jsonb", nullable: false),
                    IsFull = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_KnowledgeGraphSubGraph", x => x.Id);
                    table.ForeignKey(
                        name: "FK_KnowledgeGraphSubGraph_KnowledgeGraphs_KnowledgeGraphId",
                        column: x => x.KnowledgeGraphId,
                        principalTable: "KnowledgeGraphs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "KnowledgeGraphSubGraphEdgeIndex",
                columns: table => new
                {
                    EdgeId = table.Column<string>(type: "text", nullable: false),
                    SubgraphId = table.Column<Guid>(type: "uuid", nullable: false),
                    EdgeDescription = table.Column<string>(type: "text", nullable: false),
                    EdgeData = table.Column<string>(type: "jsonb", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_KnowledgeGraphSubGraphEdgeIndex", x => new { x.EdgeId, x.SubgraphId });
                    table.ForeignKey(
                        name: "FK_KnowledgeGraphSubGraphEdgeIndex_KnowledgeGraphSubGraph_SubgraphId",
                        column: x => x.SubgraphId,
                        principalTable: "KnowledgeGraphSubGraph",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "KnowledgeGraphSubGraphNodeIndex",
                columns: table => new
                {
                    NodeId = table.Column<string>(type: "text", nullable: false),
                    SubgraphId = table.Column<Guid>(type: "uuid", nullable: false),
                    NodeData = table.Column<string>(type: "jsonb", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_KnowledgeGraphSubGraphNodeIndex", x => new { x.NodeId, x.SubgraphId });
                    table.ForeignKey(
                        name: "FK_KnowledgeGraphSubGraphNodeIndex_KnowledgeGraphSubGraph_SubgraphId",
                        column: x => x.SubgraphId,
                        principalTable: "KnowledgeGraphSubGraph",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_KnowledgeGraphSubGraph_KnowledgeGraphId",
                table: "KnowledgeGraphSubGraph",
                column: "KnowledgeGraphId");

            migrationBuilder.CreateIndex(
                name: "IX_KnowledgeGraphSubGraphEdgeIndex_SubgraphId",
                table: "KnowledgeGraphSubGraphEdgeIndex",
                column: "SubgraphId");

            migrationBuilder.CreateIndex(
                name: "IX_KnowledgeGraphSubGraphNodeIndex_SubgraphId",
                table: "KnowledgeGraphSubGraphNodeIndex",
                column: "SubgraphId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "KnowledgeGraphSubGraphEdgeIndex");

            migrationBuilder.DropTable(
                name: "KnowledgeGraphSubGraphNodeIndex");

            migrationBuilder.DropTable(
                name: "KnowledgeGraphSubGraph");
        }
    }
}
