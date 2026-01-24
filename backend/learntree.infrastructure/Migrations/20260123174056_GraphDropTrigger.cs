using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace learntree.infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class GraphDropTrigger : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Create a function that drops the associated AGE graph when a KnowledgeGraph is deleted.
            // The graph name follows the convention: kg_{knowledge_graph_id}
            //
            // Note: This function handles cases where:
            // - The AGE extension is not loaded (gracefully skips)
            // - The graph doesn't exist (gracefully skips)
            // - The graph exists and needs to be dropped
            migrationBuilder.Sql(@"
                CREATE OR REPLACE FUNCTION drop_age_graph_on_kg_delete()
                RETURNS TRIGGER AS $$
                DECLARE
                    graph_name TEXT;
                    graph_exists BOOLEAN;
                BEGIN
                    -- Construct the AGE graph name from the KnowledgeGraph Id
                    graph_name := 'kg_' || OLD.""Id"";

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
                            -- This allows the KnowledgeGraph deletion to proceed
                            RAISE WARNING 'Could not drop AGE graph %: %', graph_name, SQLERRM;
                    END;

                    RETURN OLD;
                END;
                $$ LANGUAGE plpgsql;
            ");

            // Create the trigger that fires AFTER DELETE on KnowledgeGraphs
            migrationBuilder.Sql(@"
                DROP TRIGGER IF EXISTS trg_drop_age_graph_on_kg_delete ON ""KnowledgeGraphs"";

                CREATE TRIGGER trg_drop_age_graph_on_kg_delete
                    AFTER DELETE ON ""KnowledgeGraphs""
                    FOR EACH ROW
                    EXECUTE FUNCTION drop_age_graph_on_kg_delete();
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Drop the trigger first
            migrationBuilder.Sql(@"
                DROP TRIGGER IF EXISTS trg_drop_age_graph_on_kg_delete ON ""KnowledgeGraphs"";
            ");

            // Drop the function
            migrationBuilder.Sql(@"
                DROP FUNCTION IF EXISTS drop_age_graph_on_kg_delete();
            ");
        }
    }
}
