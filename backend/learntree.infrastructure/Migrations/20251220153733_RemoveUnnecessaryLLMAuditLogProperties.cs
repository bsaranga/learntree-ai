using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace learntree.infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class RemoveUnnecessaryLLMAuditLogProperties : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_LLMAuditLogs_RequestedAt",
                table: "LLMAuditLogs");

            migrationBuilder.DropColumn(
                name: "CompletedAt",
                table: "LLMAuditLogs");

            migrationBuilder.DropColumn(
                name: "DurationMs",
                table: "LLMAuditLogs");

            migrationBuilder.DropColumn(
                name: "ErrorMessage",
                table: "LLMAuditLogs");

            migrationBuilder.DropColumn(
                name: "RequestedAt",
                table: "LLMAuditLogs");

            migrationBuilder.DropColumn(
                name: "StatusCode",
                table: "LLMAuditLogs");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "CompletedAt",
                table: "LLMAuditLogs",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "DurationMs",
                table: "LLMAuditLogs",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "ErrorMessage",
                table: "LLMAuditLogs",
                type: "character varying(2000)",
                maxLength: 2000,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "RequestedAt",
                table: "LLMAuditLogs",
                type: "timestamp with time zone",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<int>(
                name: "StatusCode",
                table: "LLMAuditLogs",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_LLMAuditLogs_RequestedAt",
                table: "LLMAuditLogs",
                column: "RequestedAt");
        }
    }
}
