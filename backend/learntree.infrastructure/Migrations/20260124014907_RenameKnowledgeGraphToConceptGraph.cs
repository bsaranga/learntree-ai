using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace learntree.infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class RenameKnowledgeGraphToConceptGraph : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // First, drop the old trigger
            migrationBuilder.Sql(@"
                DROP TRIGGER IF EXISTS trg_drop_age_graph_on_kg_delete ON ""KnowledgeGraphs"";
            ");

            // Rename the table from KnowledgeGraphs to ConceptGraphs
            migrationBuilder.RenameTable(
                name: "KnowledgeGraphs",
                newName: "ConceptGraphs");

            // Rename the primary key constraint
            migrationBuilder.Sql(@"
                ALTER INDEX IF EXISTS ""PK_KnowledgeGraphs"" RENAME TO ""PK_ConceptGraphs"";
            ");

            // Rename the foreign key constraint
            migrationBuilder.Sql(@"
                ALTER TABLE ""ConceptGraphs"" RENAME CONSTRAINT ""FK_KnowledgeGraphs_AspNetUsers_UserId"" TO ""FK_ConceptGraphs_AspNetUsers_UserId"";
            ");

            // Rename indexes
            migrationBuilder.RenameIndex(
                name: "IX_KnowledgeGraphs_UserId",
                table: "ConceptGraphs",
                newName: "IX_ConceptGraphs_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_KnowledgeGraphs_CreatedAt",
                table: "ConceptGraphs",
                newName: "IX_ConceptGraphs_CreatedAt");

            // Update the function to use the new table name and "cg_" prefix
            migrationBuilder.Sql(@"
                CREATE OR REPLACE FUNCTION drop_age_graph_on_cg_delete()
                RETURNS TRIGGER AS $$
                DECLARE
                    graph_name TEXT;
                    graph_exists BOOLEAN;
                BEGIN
                    -- Construct the AGE graph name from the ConceptGraph Id
                    -- Replace hyphens with underscores to match the cg_<id> format
                    graph_name := 'cg_' || REPLACE(OLD.""Id"", '-', '_');

                    -- Check if AGE extension is available and graph exists
                    BEGIN
                        -- Load the AGE extension
                        LOAD 'age';
                        SET search_path = ag_catalog, ""$user"", public;

                        -- Check if the graph exists
                        SELECT EXISTS(
                            SELECT 1 FROM ag_catalog.ag_graph WHERE name = graph_name
                        ) INTO graph_exists;

                        -- Drop the graph if it exists
                        IF graph_exists THEN
                            PERFORM ag_catalog.drop_graph(graph_name, true);
                            RAISE NOTICE 'Dropped AGE graph: %', graph_name;
                        END IF;

                    EXCEPTION
                        WHEN OTHERS THEN
                            -- Log but don't fail if AGE operations fail
                            -- This allows the ConceptGraph deletion to proceed
                            RAISE WARNING 'Could not drop AGE graph %: %', graph_name, SQLERRM;
                    END;

                    RETURN OLD;
                END;
                $$ LANGUAGE plpgsql;
            ");

            // Create the new trigger on ConceptGraphs table
            migrationBuilder.Sql(@"
                CREATE TRIGGER trg_drop_age_graph_on_cg_delete
                    AFTER DELETE ON ""ConceptGraphs""
                    FOR EACH ROW
                    EXECUTE FUNCTION drop_age_graph_on_cg_delete();
            ");

            // Drop the old function
            migrationBuilder.Sql(@"
                DROP FUNCTION IF EXISTS drop_age_graph_on_kg_delete();
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Drop the new trigger
            migrationBuilder.Sql(@"
                DROP TRIGGER IF EXISTS trg_drop_age_graph_on_cg_delete ON ""ConceptGraphs"";
            ");

            // Rename the table back from ConceptGraphs to KnowledgeGraphs
            migrationBuilder.RenameTable(
                name: "ConceptGraphs",
                newName: "KnowledgeGraphs");

            // Rename the primary key constraint back
            migrationBuilder.Sql(@"
                ALTER INDEX IF EXISTS ""PK_ConceptGraphs"" RENAME TO ""PK_KnowledgeGraphs"";
            ");

            // Rename the foreign key constraint back
            migrationBuilder.Sql(@"
                ALTER TABLE ""KnowledgeGraphs"" RENAME CONSTRAINT ""FK_ConceptGraphs_AspNetUsers_UserId"" TO ""FK_KnowledgeGraphs_AspNetUsers_UserId"";
            ");

            // Rename indexes back
            migrationBuilder.RenameIndex(
                name: "IX_ConceptGraphs_UserId",
                table: "KnowledgeGraphs",
                newName: "IX_KnowledgeGraphs_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_ConceptGraphs_CreatedAt",
                table: "KnowledgeGraphs",
                newName: "IX_KnowledgeGraphs_CreatedAt");

            // Restore the old function
            migrationBuilder.Sql(@"
                CREATE OR REPLACE FUNCTION drop_age_graph_on_kg_delete()
                RETURNS TRIGGER AS $$
                DECLARE
                    graph_name TEXT;
                    graph_exists BOOLEAN;
                BEGIN
                    graph_name := 'kg_' || OLD.""Id"";

                    BEGIN
                        LOAD 'age';
                        SET search_path = ag_catalog, ""$user"", public;

                        SELECT EXISTS(
                            SELECT 1 FROM ag_catalog.ag_graph WHERE name = graph_name
                        ) INTO graph_exists;

                        IF graph_exists THEN
                            PERFORM ag_catalog.drop_graph(graph_name, true);
                            RAISE NOTICE 'Dropped AGE graph: %', graph_name;
                        END IF;

                    EXCEPTION
                        WHEN OTHERS THEN
                            RAISE WARNING 'Could not drop AGE graph %: %', graph_name, SQLERRM;
                    END;

                    RETURN OLD;
                END;
                $$ LANGUAGE plpgsql;
            ");

            // Create the old trigger on KnowledgeGraphs table
            migrationBuilder.Sql(@"
                CREATE TRIGGER trg_drop_age_graph_on_kg_delete
                    AFTER DELETE ON ""KnowledgeGraphs""
                    FOR EACH ROW
                    EXECUTE FUNCTION drop_age_graph_on_kg_delete();
            ");

            // Drop the new function
            migrationBuilder.Sql(@"
                DROP FUNCTION IF EXISTS drop_age_graph_on_cg_delete();
            ");
        }
    }
}
