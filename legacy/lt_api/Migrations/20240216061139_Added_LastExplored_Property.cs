using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace lt_api.Migrations
{
    /// <inheritdoc />
    public partial class Added_LastExplored_Property : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "LastExplored",
                table: "ConceptMaps",
                type: "timestamp with time zone",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "LastExplored",
                table: "ConceptMaps");
        }
    }
}
