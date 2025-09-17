using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace bff.Migrations
{
    /// <inheritdoc />
    public partial class UpdatedUserId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Sid",
                table: "ApplicationUsers",
                newName: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Id",
                table: "ApplicationUsers",
                newName: "Sid");
        }
    }
}
