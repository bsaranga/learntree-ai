using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace learntree.infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddLLMAuditLogModelForeignKey : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_LLMAuditLogs_Model",
                table: "LLMAuditLogs",
                column: "Model");

            migrationBuilder.AddForeignKey(
                name: "FK_LLMAuditLogs_ModelPricings_Model",
                table: "LLMAuditLogs",
                column: "Model",
                principalTable: "ModelPricings",
                principalColumn: "ModelName",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_LLMAuditLogs_ModelPricings_Model",
                table: "LLMAuditLogs");

            migrationBuilder.DropIndex(
                name: "IX_LLMAuditLogs_Model",
                table: "LLMAuditLogs");
        }
    }
}
