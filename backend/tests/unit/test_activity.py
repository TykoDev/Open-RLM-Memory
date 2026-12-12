from app.models.memory import Memory
from app.services.user_service import get_or_create_user_by_namespace


async def test_activity_is_scoped_and_zero_filled(client, db_session):
    user = await get_or_create_user_by_namespace(db_session, "alpha")
    db_session.add(Memory(user_id=user.id, content="example", type="knowledge"))
    await db_session.commit()
    for namespace, expected in [("alpha", 1), ("beta", 0)]:
        response = await client.get("/api/v1/memory/stats", headers={"X-Memory-Namespace": namespace})
        data = response.json()
        assert len(data["activity"]) == 30
        assert data["activity"][-1]["count"] == data["entries_today"] == expected
        assert sum(day["count"] for day in data["activity"]) == expected
