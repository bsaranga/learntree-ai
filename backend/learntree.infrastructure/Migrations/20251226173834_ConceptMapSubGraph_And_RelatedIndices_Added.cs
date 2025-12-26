using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace learntree.infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ConceptMapSubGraph_And_RelatedIndices_Added : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ConceptMapSubGraph",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ConceptMapId = table.Column<string>(type: "character varying(36)", nullable: false),
                    GraphData = table.Column<string>(type: "jsonb", nullable: false),
                    IsFull = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ConceptMapSubGraph", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ConceptMapSubGraph_ConceptMaps_ConceptMapId",
                        column: x => x.ConceptMapId,
                        principalTable: "ConceptMaps",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ConceptMapSubGraphEdgeIndex",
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
                    table.PrimaryKey("PK_ConceptMapSubGraphEdgeIndex", x => new { x.EdgeId, x.SubgraphId });
                    table.ForeignKey(
                        name: "FK_ConceptMapSubGraphEdgeIndex_ConceptMapSubGraph_SubgraphId",
                        column: x => x.SubgraphId,
                        principalTable: "ConceptMapSubGraph",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ConceptMapSubGraphNodeIndex",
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
                    table.PrimaryKey("PK_ConceptMapSubGraphNodeIndex", x => new { x.NodeId, x.SubgraphId });
                    table.ForeignKey(
                        name: "FK_ConceptMapSubGraphNodeIndex_ConceptMapSubGraph_SubgraphId",
                        column: x => x.SubgraphId,
                        principalTable: "ConceptMapSubGraph",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ConceptMapSubGraph_ConceptMapId",
                table: "ConceptMapSubGraph",
                column: "ConceptMapId");

            migrationBuilder.CreateIndex(
                name: "IX_ConceptMapSubGraphEdgeIndex_SubgraphId",
                table: "ConceptMapSubGraphEdgeIndex",
                column: "SubgraphId");

            migrationBuilder.CreateIndex(
                name: "IX_ConceptMapSubGraphNodeIndex_SubgraphId",
                table: "ConceptMapSubGraphNodeIndex",
                column: "SubgraphId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ConceptMapSubGraphEdgeIndex");

            migrationBuilder.DropTable(
                name: "ConceptMapSubGraphNodeIndex");

            migrationBuilder.DropTable(
                name: "ConceptMapSubGraph");
        }
    }
}
