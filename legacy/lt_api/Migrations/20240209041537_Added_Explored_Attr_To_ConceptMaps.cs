using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace lt_api.Migrations
{
    /// <inheritdoc />
    public partial class Added_Explored_Attr_To_ConceptMaps : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "Explored",
                table: "ConceptMaps",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Explored",
                table: "ConceptMaps");
        }
    }
}
