"""
Seed script: creates a demo user, project, and sample workflow.
Run with: python seed.py
"""
import uuid
from app.core.database import SessionLocal, engine, Base
from app.core.security import hash_password
from app.models.models import User, Project, Workflow, Node, Edge

Base.metadata.create_all(bind=engine)


def seed():
    db = SessionLocal()

    # Check if already seeded
    if db.query(User).filter(User.email == "demo@agentflow.dev").first():
        print("Already seeded. Skipping.")
        db.close()
        return

    # Create demo user
    user = User(
        email="demo@agentflow.dev",
        hashed_password=hash_password("demo1234"),
        full_name="Demo User",
    )
    db.add(user)
    db.flush()

    # Create sample project
    project = Project(
        user_id=user.id,
        name="Customer Support Bot",
        description="Handles tier 1 support queries and routes complex issues to human agents.",
        icon="support_agent",
        color="blue",
        status="active",
    )
    db.add(project)
    db.flush()

    # Create sample workflow
    workflow = Workflow(
        project_id=project.id,
        name="Feedback Summarizer",
    )
    db.add(workflow)
    db.flush()

    # Create nodes
    trigger = Node(
        workflow_id=workflow.id,
        type="manual_trigger",
        label="Manual Trigger",
        position_x=100,
        position_y=200,
        config={},
    )
    db.add(trigger)
    db.flush()

    llm_node = Node(
        workflow_id=workflow.id,
        type="llm",
        label="LLM Processor",
        position_x=400,
        position_y=200,
        config={
            "model": "gpt-3.5-turbo",
            "system_prompt": "You are a helpful assistant that summarizes customer feedback into actionable insights.",
            "prompt_template": "Summarize the following feedback:\n\n{{input}}",
            "temperature": 0.7,
        },
    )
    db.add(llm_node)
    db.flush()

    condition_node = Node(
        workflow_id=workflow.id,
        type="condition",
        label="Check Sentiment",
        position_x=700,
        position_y=200,
        config={
            "expression": "'negative' in response.lower() if isinstance(response, str) else False",
        },
    )
    db.add(condition_node)
    db.flush()

    http_node = Node(
        workflow_id=workflow.id,
        type="http_request",
        label="Notify Slack",
        position_x=1000,
        position_y=100,
        config={
            "method": "POST",
            "url": "https://httpbin.org/post",
            "headers": {"Content-Type": "application/json"},
            "body": '{"text": "Negative feedback detected!"}',
        },
    )
    db.add(http_node)
    db.flush()

    output_node = Node(
        workflow_id=workflow.id,
        type="output",
        label="Final Output",
        position_x=1000,
        position_y=300,
        config={},
    )
    db.add(output_node)
    db.flush()

    # Create edges
    edges = [
        Edge(workflow_id=workflow.id, source_node_id=trigger.id, target_node_id=llm_node.id),
        Edge(workflow_id=workflow.id, source_node_id=llm_node.id, target_node_id=condition_node.id),
        Edge(workflow_id=workflow.id, source_node_id=condition_node.id, target_node_id=http_node.id, source_handle="true"),
        Edge(workflow_id=workflow.id, source_node_id=condition_node.id, target_node_id=output_node.id, source_handle="false"),
    ]
    for e in edges:
        db.add(e)

    # Create a second project
    project2 = Project(
        user_id=user.id,
        name="Data Scraper Agent",
        description="Extracts pricing information from competitor websites daily.",
        icon="data_exploration",
        color="purple",
        status="paused",
    )
    db.add(project2)

    project3 = Project(
        user_id=user.id,
        name="Content Generator",
        description="Drafts weekly newsletter content based on top performing blog posts.",
        icon="edit_note",
        color="orange",
        status="active",
    )
    db.add(project3)

    db.commit()
    db.close()
    print("Seed complete! Login with: demo@agentflow.dev / demo1234")


if __name__ == "__main__":
    seed()
