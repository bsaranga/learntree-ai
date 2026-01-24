using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace learntree.infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AgeConversion : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Use IF EXISTS to handle cases where tables may have already been dropped
            // by a previous migration or may not exist in a fresh database
            migrationBuilder.Sql(@"
                DROP TABLE IF EXISTS ""KnowledgeGraphSubGraphEdgeIndex"" CASCADE;
                DROP TABLE IF EXISTS ""KnowledgeGraphSubGraphNodeIndex"" CASCADE;
                DROP TABLE IF EXISTS ""KnowledgeGraphSubGraph"" CASCADE;
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Recreate tables if rolling back (for compatibility)
            migrationBuilder.Sql(@"
                DO $$
                BEGIN
                    -- Only create if KnowledgeGraphs exists and SubGraph doesn't
                    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'KnowledgeGraphs')
                       AND NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'KnowledgeGraphSubGraph') THEN

                        CREATE TABLE ""KnowledgeGraphSubGraph"" (
                            ""Id"" uuid NOT NULL,
                            ""KnowledgeGraphId"" character varying(36) NOT NULL,
                            ""GraphData"" jsonb NOT NULL,
                            ""IsFull"" boolean NOT NULL DEFAULT false,
                            ""CreatedAt"" timestamp with time zone NOT NULL,
                            ""UpdatedAt"" timestamp with time zone NOT NULL,
                            CONSTRAINT ""PK_KnowledgeGraphSubGraph"" PRIMARY KEY (""Id""),
                            CONSTRAINT ""FK_KnowledgeGraphSubGraph_KnowledgeGraphs_KnowledgeGraphId""
                                FOREIGN KEY (""KnowledgeGraphId"") REFERENCES ""KnowledgeGraphs"" (""Id"") ON DELETE CASCADE
                        );

                        CREATE INDEX ""IX_KnowledgeGraphSubGraph_KnowledgeGraphId""
                            ON ""KnowledgeGraphSubGraph"" (""KnowledgeGraphId"");

                        CREATE TABLE ""KnowledgeGraphSubGraphEdgeIndex"" (
                            ""EdgeId"" text NOT NULL,
                            ""SubgraphId"" uuid NOT NULL,
                            ""EdgeDescription"" text NOT NULL,
                            ""EdgeData"" jsonb NOT NULL,
                            ""CreatedAt"" timestamp with time zone NOT NULL,
                            ""UpdatedAt"" timestamp with time zone NOT NULL,
                            CONSTRAINT ""PK_KnowledgeGraphSubGraphEdgeIndex"" PRIMARY KEY (""EdgeId"", ""SubgraphId""),
                            CONSTRAINT ""FK_KnowledgeGraphSubGraphEdgeIndex_KnowledgeGraphSubGraph_Subg~""
                                FOREIGN KEY (""SubgraphId"") REFERENCES ""KnowledgeGraphSubGraph"" (""Id"") ON DELETE CASCADE
                        );

                        CREATE INDEX ""IX_KnowledgeGraphSubGraphEdgeIndex_SubgraphId""
                            ON ""KnowledgeGraphSubGraphEdgeIndex"" (""SubgraphId"");

                        CREATE TABLE ""KnowledgeGraphSubGraphNodeIndex"" (
                            ""NodeId"" text NOT NULL,
                            ""SubgraphId"" uuid NOT NULL,
                            ""NodeData"" jsonb NOT NULL,
                            ""CreatedAt"" timestamp with time zone NOT NULL,
                            ""UpdatedAt"" timestamp with time zone NOT NULL,
                            CONSTRAINT ""PK_KnowledgeGraphSubGraphNodeIndex"" PRIMARY KEY (""NodeId"", ""SubgraphId""),
                            CONSTRAINT ""FK_KnowledgeGraphSubGraphNodeIndex_KnowledgeGraphSubGraph_Subg~""
                                FOREIGN KEY (""SubgraphId"") REFERENCES ""KnowledgeGraphSubGraph"" (""Id"") ON DELETE CASCADE
                        );

                        CREATE INDEX ""IX_KnowledgeGraphSubGraphNodeIndex_SubgraphId""
                            ON ""KnowledgeGraphSubGraphNodeIndex"" (""SubgraphId"");

                    END IF;
                END $$;
            ");
        }
    }
}
