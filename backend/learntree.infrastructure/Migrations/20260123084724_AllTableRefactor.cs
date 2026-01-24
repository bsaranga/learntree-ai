using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace learntree.infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AllTableRefactor : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // This migration handles the transition from JSONB-based graph storage to Apache AGE.
            // It:
            // 1. Renames ConceptMaps to KnowledgeGraphs if ConceptMaps exists
            // 2. Drops all SubGraph tables (ConceptMapSubGraph* and KnowledgeGraphSubGraph*)
            //    as graph data is now stored in Apache AGE
            // 3. Creates KnowledgeGraphs if neither ConceptMaps nor KnowledgeGraphs exists

            migrationBuilder.Sql(@"
                DO $$
                BEGIN
                    -- Handle ConceptMaps -> KnowledgeGraphs rename if ConceptMaps exists
                    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'ConceptMaps') THEN
                        -- Drop SubGraph tables that depend on ConceptMaps
                        DROP TABLE IF EXISTS ""ConceptMapSubGraphNodeIndex"" CASCADE;
                        DROP TABLE IF EXISTS ""ConceptMapSubGraphEdgeIndex"" CASCADE;
                        DROP TABLE IF EXISTS ""ConceptMapSubGraph"" CASCADE;

                        -- Drop constraints and indexes from ConceptMaps
                        ALTER TABLE ""ConceptMaps"" DROP CONSTRAINT IF EXISTS ""FK_ConceptMaps_AspNetUsers_UserId"";
                        ALTER TABLE ""ConceptMaps"" DROP CONSTRAINT IF EXISTS ""PK_ConceptMaps"";

                        -- Rename ConceptMaps to KnowledgeGraphs
                        ALTER TABLE ""ConceptMaps"" RENAME TO ""KnowledgeGraphs"";

                        -- Rename indexes
                        ALTER INDEX IF EXISTS ""IX_ConceptMaps_UserId"" RENAME TO ""IX_KnowledgeGraphs_UserId"";
                        ALTER INDEX IF EXISTS ""IX_ConceptMaps_CreatedAt"" RENAME TO ""IX_KnowledgeGraphs_CreatedAt"";

                        -- Add constraints back
                        ALTER TABLE ""KnowledgeGraphs"" ADD CONSTRAINT ""PK_KnowledgeGraphs"" PRIMARY KEY (""Id"");
                        ALTER TABLE ""KnowledgeGraphs"" ADD CONSTRAINT ""FK_KnowledgeGraphs_AspNetUsers_UserId""
                            FOREIGN KEY (""UserId"") REFERENCES ""AspNetUsers"" (""Id"") ON DELETE CASCADE;

                    -- If KnowledgeGraphs already exists, just drop SubGraph tables
                    ELSIF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'KnowledgeGraphs') THEN
                        DROP TABLE IF EXISTS ""KnowledgeGraphSubGraphNodeIndex"" CASCADE;
                        DROP TABLE IF EXISTS ""KnowledgeGraphSubGraphEdgeIndex"" CASCADE;
                        DROP TABLE IF EXISTS ""KnowledgeGraphSubGraph"" CASCADE;

                    -- Fresh install - create KnowledgeGraphs table only (no SubGraph tables)
                    ELSE
                        CREATE TABLE ""KnowledgeGraphs"" (
                            ""Id"" character varying(36) NOT NULL,
                            ""Name"" character varying(256) NOT NULL,
                            ""Metadata"" jsonb NOT NULL,
                            ""UserId"" text NOT NULL,
                            ""CreatedAt"" timestamp with time zone NOT NULL,
                            ""UpdatedAt"" timestamp with time zone NOT NULL,
                            CONSTRAINT ""PK_KnowledgeGraphs"" PRIMARY KEY (""Id""),
                            CONSTRAINT ""FK_KnowledgeGraphs_AspNetUsers_UserId"" FOREIGN KEY (""UserId"") REFERENCES ""AspNetUsers"" (""Id"") ON DELETE CASCADE
                        );

                        CREATE INDEX ""IX_KnowledgeGraphs_UserId"" ON ""KnowledgeGraphs"" (""UserId"");
                        CREATE INDEX ""IX_KnowledgeGraphs_CreatedAt"" ON ""KnowledgeGraphs"" (""CreatedAt"");
                    END IF;
                END $$;
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // For rollback, drop KnowledgeGraphs and recreate ConceptMaps
            // Note: This will lose all data stored in Apache AGE graphs
            migrationBuilder.Sql(@"
                DO $$
                BEGIN
                    -- Drop KnowledgeGraphs if it exists
                    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'KnowledgeGraphs') THEN
                        ALTER TABLE ""KnowledgeGraphs"" DROP CONSTRAINT IF EXISTS ""FK_KnowledgeGraphs_AspNetUsers_UserId"";
                        ALTER TABLE ""KnowledgeGraphs"" DROP CONSTRAINT IF EXISTS ""PK_KnowledgeGraphs"";

                        -- Rename back to ConceptMaps
                        ALTER TABLE ""KnowledgeGraphs"" RENAME TO ""ConceptMaps"";

                        -- Rename indexes back
                        ALTER INDEX IF EXISTS ""IX_KnowledgeGraphs_UserId"" RENAME TO ""IX_ConceptMaps_UserId"";
                        ALTER INDEX IF EXISTS ""IX_KnowledgeGraphs_CreatedAt"" RENAME TO ""IX_ConceptMaps_CreatedAt"";

                        -- Add constraints back
                        ALTER TABLE ""ConceptMaps"" ADD CONSTRAINT ""PK_ConceptMaps"" PRIMARY KEY (""Id"");
                        ALTER TABLE ""ConceptMaps"" ADD CONSTRAINT ""FK_ConceptMaps_AspNetUsers_UserId""
                            FOREIGN KEY (""UserId"") REFERENCES ""AspNetUsers"" (""Id"") ON DELETE CASCADE;
                    END IF;
                END $$;
            ");
        }
    }
}
