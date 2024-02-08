namespace lt_api.DTOs
{
    public class GraphDataDTO
    {
        public List<Node> Nodes { get; set; }
        public List<Edge> Edges { get; set; }

        public GraphDataDTO(List<Node> Nodes, List<Edge> Edges)
        {
            this.Nodes = Nodes;
            this.Edges = Edges;
        }
    }

    public class Edge
    {
        public bool CrossLink { get; set; }
        public string Source { get; set; } = null!;
        public string Target { get; set; } = null!;
    }

    public class Node
    {
        public string Id { get; set; } = null!;
        public int Incoming { get; set; }
        public int Index { get; set; }
        public string Name { get; set; } = null!;
        public int Outgoing { get; set; }
        public double Radius { get; set; }
        public bool SharedNode { get; set; }
        public double X { get; set; }
        public double Y { get; set; }
    }
}
