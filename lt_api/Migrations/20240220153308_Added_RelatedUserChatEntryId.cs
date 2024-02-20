using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace lt_api.Migrations
{
    /// <inheritdoc />
    public partial class Added_RelatedUserChatEntryId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "RelatedUserChatEntryId",
                table: "ChatEntries",
                type: "uuid",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "RelatedUserChatEntryId",
                table: "ChatEntries");
        }
    }
}
