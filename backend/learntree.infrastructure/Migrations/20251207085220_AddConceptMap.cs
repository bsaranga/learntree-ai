using System;
using Microsoft.EntityFrameworkCore.Migrations;
using learntree.domain;

#nullable disable

namespace learntree.infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddKnowledgeGraph : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "KnowledgeGraphs",
                columns: table => new
                {
                    Id = table.Column<string>(type: "character varying(36)", maxLength: 36, nullable: false),
                    Name = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    Metadata = table.Column<KnowledgeGraphMetadata>(type: "jsonb", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_KnowledgeGraphs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_KnowledgeGraphs_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_KnowledgeGraphs_CreatedAt",
                table: "KnowledgeGraphs",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_KnowledgeGraphs_UserId",
                table: "KnowledgeGraphs",
                column: "UserId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "KnowledgeGraphs");
        }
    }
}
