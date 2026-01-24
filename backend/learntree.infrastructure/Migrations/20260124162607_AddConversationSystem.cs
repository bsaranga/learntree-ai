using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Pgvector;

#nullable disable

namespace learntree.infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddConversationSystem : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Conversations",
                columns: table => new
                {
                    Id = table.Column<string>(type: "character varying(36)", maxLength: 36, nullable: false),
                    ConceptGraphId = table.Column<string>(type: "character varying(36)", maxLength: 36, nullable: false),
                    CgNodeId = table.Column<string>(type: "character varying(36)", maxLength: 36, nullable: true),
                    Type = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false, defaultValue: "root"),
                    Title = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: true),
                    Summary = table.Column<string>(type: "text", nullable: true),
                    MessageCount = table.Column<int>(type: "integer", nullable: false, defaultValue: 0),
                    LastMessageAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Conversations", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Conversations_ConceptGraphs_ConceptGraphId",
                        column: x => x.ConceptGraphId,
                        principalTable: "ConceptGraphs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ConversationMessages",
                columns: table => new
                {
                    Id = table.Column<string>(type: "character varying(36)", maxLength: 36, nullable: false),
                    ConversationId = table.Column<string>(type: "character varying(36)", maxLength: 36, nullable: false),
                    Role = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Content = table.Column<string>(type: "text", nullable: false),
                    SequenceNumber = table.Column<int>(type: "integer", nullable: false),
                    TokenCount = table.Column<int>(type: "integer", nullable: false, defaultValue: 0),
                    CitedNodeIds = table.Column<string>(type: "jsonb", nullable: true),
                    Confidence = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    Feedback = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    Metadata = table.Column<string>(type: "jsonb", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ConversationMessages", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ConversationMessages_Conversations_ConversationId",
                        column: x => x.ConversationId,
                        principalTable: "Conversations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "MessageEmbeddingChunks",
                columns: table => new
                {
                    Id = table.Column<string>(type: "character varying(36)", maxLength: 36, nullable: false),
                    ConversationId = table.Column<string>(type: "character varying(36)", maxLength: 36, nullable: false),
                    CgNodeId = table.Column<string>(type: "character varying(36)", maxLength: 36, nullable: true),
                    ConceptGraphId = table.Column<string>(type: "character varying(36)", maxLength: 36, nullable: false),
                    MessageIds = table.Column<string>(type: "jsonb", nullable: false, defaultValue: "[]"),
                    Content = table.Column<string>(type: "text", nullable: false),
                    ChunkIndex = table.Column<int>(type: "integer", nullable: false),
                    ChunkTimestamp = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    embedding = table.Column<Vector>(type: "vector(1536)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MessageEmbeddingChunks", x => x.Id);
                    table.ForeignKey(
                        name: "FK_MessageEmbeddingChunks_Conversations_ConversationId",
                        column: x => x.ConversationId,
                        principalTable: "Conversations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ConversationMessages_ConversationId",
                table: "ConversationMessages",
                column: "ConversationId");

            migrationBuilder.CreateIndex(
                name: "IX_ConversationMessages_ConversationId_SequenceNumber",
                table: "ConversationMessages",
                columns: new[] { "ConversationId", "SequenceNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ConversationMessages_Role",
                table: "ConversationMessages",
                column: "Role");

            migrationBuilder.CreateIndex(
                name: "IX_Conversations_CgNodeId",
                table: "Conversations",
                column: "CgNodeId",
                filter: "\"CgNodeId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Conversations_ConceptGraphId_CgNodeId",
                table: "Conversations",
                columns: new[] { "ConceptGraphId", "CgNodeId" },
                unique: true,
                filter: "\"CgNodeId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Conversations_ConceptGraphId_Root_Unique",
                table: "Conversations",
                column: "ConceptGraphId",
                unique: true,
                filter: "\"CgNodeId\" IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Conversations_Type",
                table: "Conversations",
                column: "Type");

            migrationBuilder.CreateIndex(
                name: "IX_MessageEmbeddingChunks_CgNodeId",
                table: "MessageEmbeddingChunks",
                column: "CgNodeId",
                filter: "\"CgNodeId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_MessageEmbeddingChunks_ChunkTimestamp",
                table: "MessageEmbeddingChunks",
                column: "ChunkTimestamp",
                descending: new[] { true });

            migrationBuilder.CreateIndex(
                name: "IX_MessageEmbeddingChunks_ConceptGraphId",
                table: "MessageEmbeddingChunks",
                column: "ConceptGraphId");

            migrationBuilder.CreateIndex(
                name: "IX_MessageEmbeddingChunks_ConversationId",
                table: "MessageEmbeddingChunks",
                column: "ConversationId");

            migrationBuilder.CreateIndex(
                name: "IX_MessageEmbeddingChunks_ConversationId_ChunkIndex",
                table: "MessageEmbeddingChunks",
                columns: new[] { "ConversationId", "ChunkIndex" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ConversationMessages");

            migrationBuilder.DropTable(
                name: "MessageEmbeddingChunks");

            migrationBuilder.DropTable(
                name: "Conversations");
        }
    }
}
