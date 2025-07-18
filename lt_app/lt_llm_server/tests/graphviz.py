import graphviz

dot = graphviz.Digraph(comment='The Round Table')
dot.node('A', 'King Arthur')
dot.node('B', 'Sir Bedevere the Wise')
dot.node('L', 'Sir Lancelot the Brave')
dot.node('C', 'Sir Robin')
dot.edges(['AB', 'AL', 'AC'])
dot.edge('B', 'L', constraint='false')
dot.render('tests/graph.gv', view=False, format='png')