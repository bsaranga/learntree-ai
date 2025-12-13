using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace learntree.infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ModelPricingCompositeKey : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_ModelPricings",
                table: "ModelPricings");

            migrationBuilder.DropIndex(
                name: "IX_ModelPricings_ModelName",
                table: "ModelPricings");

            migrationBuilder.DropIndex(
                name: "IX_ModelPricings_ModelName_ModelProvider",
                table: "ModelPricings");

            migrationBuilder.DropIndex(
                name: "IX_ModelPricings_ModelProvider",
                table: "ModelPricings");

            migrationBuilder.DropColumn(
                name: "Id",
                table: "ModelPricings");

            migrationBuilder.AddPrimaryKey(
                name: "PK_ModelPricings",
                table: "ModelPricings",
                columns: new[] { "ModelName", "ModelProvider" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_ModelPricings",
                table: "ModelPricings");

            migrationBuilder.AddColumn<string>(
                name: "Id",
                table: "ModelPricings",
                type: "character varying(36)",
                maxLength: 36,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddPrimaryKey(
                name: "PK_ModelPricings",
                table: "ModelPricings",
                column: "Id");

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
    }
}
