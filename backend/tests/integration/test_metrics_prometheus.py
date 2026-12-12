import pytest


@pytest.mark.asyncio
async def test_prometheus_metrics_endpoint(client):
    response = await client.get("/metrics/prometheus")
    assert response.status_code == 200
    assert "rlm_server_up 1" in response.text
    assert "rlm_memories_total" in response.text
