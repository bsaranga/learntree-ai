using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace learntree.infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddModelPricing : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ModelPricings",
                columns: table => new
                {
                    Id = table.Column<string>(type: "character varying(36)", maxLength: 36, nullable: false),
                    ModelName = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    ModelProvider = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    InputPricePerMillionTokens = table.Column<decimal>(type: "numeric(18,6)", nullable: false),
                    OutputPricePerMillionTokens = table.Column<decimal>(type: "numeric(18,6)", nullable: false),
                    InputBatchPricePerMillionTokens = table.Column<decimal>(type: "numeric(18,6)", nullable: true),
                    OutputBatchPricePerMillionTokens = table.Column<decimal>(type: "numeric(18,6)", nullable: true),
                    Enabled = table.Column<bool>(type: "boolean", nullable: false, defaultValue: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ModelPricings", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ModelPricings_Enabled",
                table: "ModelPricings",
                column: "Enabled");

            migrationBuilder.CreateIndex(
                name: "IX_ModelPricings_ModelName",
                table: "ModelPricings",
                column: "ModelName");

            migrationBuilder.CreateIndex(
                name: "IX_ModelPricings_ModelName_ModelProvider",
                table: "ModelPricings",
                columns: new[] { "ModelName", "ModelProvider" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ModelPricings_ModelProvider",
                table: "ModelPricings",
                column: "ModelProvider");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ModelPricings");
        }
    }
}
