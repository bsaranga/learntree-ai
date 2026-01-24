using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace learntree.infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class RemoveConversationMessageColumns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CitedNodeIds",
                table: "ConversationMessages");

            migrationBuilder.DropColumn(
                name: "Confidence",
                table: "ConversationMessages");

            migrationBuilder.DropColumn(
                name: "Feedback",
                table: "ConversationMessages");

            migrationBuilder.DropColumn(
                name: "TokenCount",
                table: "ConversationMessages");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CitedNodeIds",
                table: "ConversationMessages",
                type: "jsonb",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Confidence",
                table: "ConversationMessages",
                type: "character varying(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Feedback",
                table: "ConversationMessages",
                type: "character varying(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "TokenCount",
                table: "ConversationMessages",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }
    }
}
