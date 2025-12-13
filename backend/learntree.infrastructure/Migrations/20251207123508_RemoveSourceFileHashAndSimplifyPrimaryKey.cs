using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace learntree.infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class RemoveSourceFileHashAndSimplifyPrimaryKey : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_ModelPricings",
                table: "ModelPricings");

            migrationBuilder.DropColumn(
                name: "SourceFileHash",
                table: "ModelPricings");

            migrationBuilder.AddPrimaryKey(
                name: "PK_ModelPricings",
                table: "ModelPricings",
                column: "ModelName");

            migrationBuilder.CreateIndex(
                name: "IX_ModelPricings_ModelProvider",
                table: "ModelPricings",
                column: "ModelProvider");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_ModelPricings",
                table: "ModelPricings");

            migrationBuilder.DropIndex(
                name: "IX_ModelPricings_ModelProvider",
                table: "ModelPricings");

            migrationBuilder.AddColumn<string>(
                name: "SourceFileHash",
                table: "ModelPricings",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.AddPrimaryKey(
                name: "PK_ModelPricings",
                table: "ModelPricings",
                columns: new[] { "ModelName", "ModelProvider" });
        }
    }
}
