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
            // Use raw SQL to handle both cases:
            // 1. If ConceptMaps tables exist -> rename them
            // 2. If they don't exist -> create KnowledgeGraph tables fresh

            migrationBuilder.Sql(@"
                DO $$
                BEGIN
                    -- Check if old ConceptMaps table exists
                    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'ConceptMaps') THEN
                        -- Drop foreign keys from old tables
                        ALTER TABLE ""ConceptMaps"" DROP CONSTRAINT IF EXISTS ""FK_ConceptMaps_AspNetUsers_UserId"";
                        ALTER TABLE ""ConceptMapSubGraph"" DROP CONSTRAINT IF EXISTS ""FK_ConceptMapSubGraph_ConceptMaps_ConceptMapId"";
                        ALTER TABLE ""ConceptMapSubGraphEdgeIndex"" DROP CONSTRAINT IF EXISTS ""FK_ConceptMapSubGraphEdgeIndex_ConceptMapSubGraph_SubgraphId"";
                        ALTER TABLE ""ConceptMapSubGraphNodeIndex"" DROP CONSTRAINT IF EXISTS ""FK_ConceptMapSubGraphNodeIndex_ConceptMapSubGraph_SubgraphId"";

                        -- Drop primary keys from old tables
                        ALTER TABLE ""ConceptMapSubGraphNodeIndex"" DROP CONSTRAINT IF EXISTS ""PK_ConceptMapSubGraphNodeIndex"";
                        ALTER TABLE ""ConceptMapSubGraphEdgeIndex"" DROP CONSTRAINT IF EXISTS ""PK_ConceptMapSubGraphEdgeIndex"";
                        ALTER TABLE ""ConceptMapSubGraph"" DROP CONSTRAINT IF EXISTS ""PK_ConceptMapSubGraph"";
                        ALTER TABLE ""ConceptMaps"" DROP CONSTRAINT IF EXISTS ""PK_ConceptMaps"";

                        -- Rename tables
                        ALTER TABLE ""ConceptMapSubGraphNodeIndex"" RENAME TO ""KnowledgeGraphSubGraphNodeIndex"";
                        ALTER TABLE ""ConceptMapSubGraphEdgeIndex"" RENAME TO ""KnowledgeGraphSubGraphEdgeIndex"";
                        ALTER TABLE ""ConceptMapSubGraph"" RENAME TO ""KnowledgeGraphSubGraph"";
                        ALTER TABLE ""ConceptMaps"" RENAME TO ""KnowledgeGraphs"";

                        -- Rename indexes
                        ALTER INDEX IF EXISTS ""IX_ConceptMapSubGraphNodeIndex_SubgraphId"" RENAME TO ""IX_KnowledgeGraphSubGraphNodeIndex_SubgraphId"";
                        ALTER INDEX IF EXISTS ""IX_ConceptMapSubGraphEdgeIndex_SubgraphId"" RENAME TO ""IX_KnowledgeGraphSubGraphEdgeIndex_SubgraphId"";
                        ALTER INDEX IF EXISTS ""IX_ConceptMapSubGraph_ConceptMapId"" RENAME TO ""IX_KnowledgeGraphSubGraph_KnowledgeGraphId"";
                        ALTER INDEX IF EXISTS ""IX_ConceptMaps_UserId"" RENAME TO ""IX_KnowledgeGraphs_UserId"";
                        ALTER INDEX IF EXISTS ""IX_ConceptMaps_CreatedAt"" RENAME TO ""IX_KnowledgeGraphs_CreatedAt"";

                        -- Rename column in KnowledgeGraphSubGraph
                        ALTER TABLE ""KnowledgeGraphSubGraph"" RENAME COLUMN ""ConceptMapId"" TO ""KnowledgeGraphId"";

                        -- Add primary keys to renamed tables
                        ALTER TABLE ""KnowledgeGraphSubGraphNodeIndex"" ADD CONSTRAINT ""PK_KnowledgeGraphSubGraphNodeIndex"" PRIMARY KEY (""NodeId"", ""SubgraphId"");
                        ALTER TABLE ""KnowledgeGraphSubGraphEdgeIndex"" ADD CONSTRAINT ""PK_KnowledgeGraphSubGraphEdgeIndex"" PRIMARY KEY (""EdgeId"", ""SubgraphId"");
                        ALTER TABLE ""KnowledgeGraphSubGraph"" ADD CONSTRAINT ""PK_KnowledgeGraphSubGraph"" PRIMARY KEY (""Id"");
                        ALTER TABLE ""KnowledgeGraphs"" ADD CONSTRAINT ""PK_KnowledgeGraphs"" PRIMARY KEY (""Id"");

                        -- Add foreign keys to renamed tables
                        ALTER TABLE ""KnowledgeGraphs"" ADD CONSTRAINT ""FK_KnowledgeGraphs_AspNetUsers_UserId""
                            FOREIGN KEY (""UserId"") REFERENCES ""AspNetUsers"" (""Id"") ON DELETE CASCADE;
                        ALTER TABLE ""KnowledgeGraphSubGraph"" ADD CONSTRAINT ""FK_KnowledgeGraphSubGraph_KnowledgeGraphs_KnowledgeGraphId""
                            FOREIGN KEY (""KnowledgeGraphId"") REFERENCES ""KnowledgeGraphs"" (""Id"") ON DELETE CASCADE;
                        ALTER TABLE ""KnowledgeGraphSubGraphEdgeIndex"" ADD CONSTRAINT ""FK_KnowledgeGraphSubGraphEdgeIndex_KnowledgeGraphSubGraph_Subg~""
                            FOREIGN KEY (""SubgraphId"") REFERENCES ""KnowledgeGraphSubGraph"" (""Id"") ON DELETE CASCADE;
                        ALTER TABLE ""KnowledgeGraphSubGraphNodeIndex"" ADD CONSTRAINT ""FK_KnowledgeGraphSubGraphNodeIndex_KnowledgeGraphSubGraph_Subg~""
                            FOREIGN KEY (""SubgraphId"") REFERENCES ""KnowledgeGraphSubGraph"" (""Id"") ON DELETE CASCADE;

                    -- If ConceptMaps doesn't exist, check if KnowledgeGraphs already exists
                    ELSIF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'KnowledgeGraphs') THEN
                        -- Create KnowledgeGraphs table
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

                        -- Create KnowledgeGraphSubGraph table
                        CREATE TABLE ""KnowledgeGraphSubGraph"" (
                            ""Id"" uuid NOT NULL,
                            ""KnowledgeGraphId"" character varying(36) NOT NULL,
                            ""GraphData"" jsonb NOT NULL,
                            ""IsFull"" boolean NOT NULL DEFAULT false,
                            ""CreatedAt"" timestamp with time zone NOT NULL,
                            ""UpdatedAt"" timestamp with time zone NOT NULL,
                            CONSTRAINT ""PK_KnowledgeGraphSubGraph"" PRIMARY KEY (""Id""),
                            CONSTRAINT ""FK_KnowledgeGraphSubGraph_KnowledgeGraphs_KnowledgeGraphId"" FOREIGN KEY (""KnowledgeGraphId"") REFERENCES ""KnowledgeGraphs"" (""Id"") ON DELETE CASCADE
                        );

                        CREATE INDEX ""IX_KnowledgeGraphSubGraph_KnowledgeGraphId"" ON ""KnowledgeGraphSubGraph"" (""KnowledgeGraphId"");

                        -- Create KnowledgeGraphSubGraphNodeIndex table
                        CREATE TABLE ""KnowledgeGraphSubGraphNodeIndex"" (
                            ""NodeId"" text NOT NULL,
                            ""SubgraphId"" uuid NOT NULL,
                            ""NodeData"" jsonb NOT NULL,
                            ""CreatedAt"" timestamp with time zone NOT NULL,
                            ""UpdatedAt"" timestamp with time zone NOT NULL,
                            CONSTRAINT ""PK_KnowledgeGraphSubGraphNodeIndex"" PRIMARY KEY (""NodeId"", ""SubgraphId""),
                            CONSTRAINT ""FK_KnowledgeGraphSubGraphNodeIndex_KnowledgeGraphSubGraph_Subg~"" FOREIGN KEY (""SubgraphId"") REFERENCES ""KnowledgeGraphSubGraph"" (""Id"") ON DELETE CASCADE
                        );

                        CREATE INDEX ""IX_KnowledgeGraphSubGraphNodeIndex_SubgraphId"" ON ""KnowledgeGraphSubGraphNodeIndex"" (""SubgraphId"");

                        -- Create KnowledgeGraphSubGraphEdgeIndex table
                        CREATE TABLE ""KnowledgeGraphSubGraphEdgeIndex"" (
                            ""EdgeId"" text NOT NULL,
                            ""SubgraphId"" uuid NOT NULL,
                            ""EdgeDescription"" text NOT NULL,
                            ""EdgeData"" jsonb,
                            ""CreatedAt"" timestamp with time zone NOT NULL,
                            ""UpdatedAt"" timestamp with time zone NOT NULL,
                            CONSTRAINT ""PK_KnowledgeGraphSubGraphEdgeIndex"" PRIMARY KEY (""EdgeId"", ""SubgraphId""),
                            CONSTRAINT ""FK_KnowledgeGraphSubGraphEdgeIndex_KnowledgeGraphSubGraph_Subg~"" FOREIGN KEY (""SubgraphId"") REFERENCES ""KnowledgeGraphSubGraph"" (""Id"") ON DELETE CASCADE
                        );

                        CREATE INDEX ""IX_KnowledgeGraphSubGraphEdgeIndex_SubgraphId"" ON ""KnowledgeGraphSubGraphEdgeIndex"" (""SubgraphId"");
                    END IF;
                END $$;
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // For rollback, we just drop the KnowledgeGraph tables
            // We don't try to restore ConceptMaps tables as they may never have existed
            migrationBuilder.Sql(@"
                DROP TABLE IF EXISTS ""KnowledgeGraphSubGraphNodeIndex"";
                DROP TABLE IF EXISTS ""KnowledgeGraphSubGraphEdgeIndex"";
                DROP TABLE IF EXISTS ""KnowledgeGraphSubGraph"";
                DROP TABLE IF EXISTS ""KnowledgeGraphs"";
            ");
        }
    }
}
