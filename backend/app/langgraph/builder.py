from langgraph.graph import StateGraph, END
from app.langgraph.nodes import (
    select_task_router,
    run_sentiment,
    run_emotion,
    run_topic,
    handle_prompt,
    run_summarizer
)

def build_langgraph_workflow():
    graph = StateGraph()

    # Nodes
    graph.add_node("select_task", select_task_router)
    graph.add_node("sentiment", run_sentiment)
    graph.add_node("emotion", run_emotion)
    graph.add_node("topic", run_topic)
    graph.add_node("prompt", handle_prompt)
    graph.add_node("summarize", run_summarizer)

    # Entry point
    graph.set_entry_point("select_task")

    # Conditional edges from select_task to analysis nodes
    graph.add_conditional_edges("select_task", lambda x: x["task"], {
        "sentiment": "sentiment",
        "emotion": "emotion",
        "topic": "topic",
        "prompt": "prompt"
    })

    # Connect analysis nodes to summarizer
    graph.add_edge("sentiment", "summarize")
    graph.add_edge("emotion", "summarize")
    graph.add_edge("topic", "summarize")

    # Direct prompt node to END (no summarization needed)
    graph.add_edge("prompt", END)

    # Terminal edge from summarizer
    graph.add_edge("summarize", END)

    return graph.compile()
