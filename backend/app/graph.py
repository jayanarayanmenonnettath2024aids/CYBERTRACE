import networkx as nx

def build_causal_graph(anomalous_events):
    G = nx.DiGraph()

    for event in anomalous_events:
        proc = event.get("process_name", "unknown")
        parent = event.get("parent_process", "unknown")
        src_ip = event.get("source_ip", "")
        dst_ip = event.get("destination_ip", "")
        cmd = event.get("command_line", "")
        
        # Add process nodes
        G.add_node(parent, type="process", label=parent)
        G.add_node(proc, type="process", label=proc, cmd=cmd)
        
        # Add execution edge
        G.add_edge(parent, proc, type="execution")
        
        # Add network nodes and edges if applicable
        if dst_ip and dst_ip not in ["127.0.0.1", "0.0.0.0", ""]:
            G.add_node(dst_ip, type="network", label=dst_ip)
            G.add_edge(proc, dst_ip, type="network_connection")

    # Export to JSON format suitable for React Flow
    nodes = []
    edges = []
    
    # Simple layout assignment (React Flow will likely need to handle layout, but we pass raw nodes/edges)
    for node, data in G.nodes(data=True):
        nodes.append({
            "id": node,
            "data": {"label": data.get("label", node), "type": data.get("type", "unknown")},
        })
        
    for source, target, data in G.edges(data=True):
        edges.append({
            "id": f"{source}-{target}",
            "source": source,
            "target": target,
            "label": data.get("type", "")
        })
        
    return {"nodes": nodes, "edges": edges}
