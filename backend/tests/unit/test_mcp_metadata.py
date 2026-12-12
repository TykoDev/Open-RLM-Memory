import pytest


@pytest.mark.asyncio
async def test_well_known_resource_metadata(client):
    response = await client.get("/.well-known/oauth-protected-resource")
    assert response.status_code == 200
    data = response.json()
    assert data["resource"] == "http://test/mcp"
    assert data["issuer"] == "http://test"


@pytest.mark.asyncio
async def test_well_known_mcp_metadata(client):
    response = await client.get("/.well-known/oauth-protected-resource/mcp")
    assert response.status_code == 200
    data = response.json()
    assert data["resource"] == "http://test/mcp"
    assert data["issuer"] == "http://test"


@pytest.mark.asyncio
async def test_mcp_session(client, monkeypatch):
    from unittest.mock import AsyncMock

    from app.api.routers import mcp
    from app.main import app

    app.state.mcp = mcp.create_manager()
    headers = {"Accept": "application/json, text/event-stream", "X-Memory-Namespace": "Team"}

    async def send(method, params, request_id=1):
        payload = {"jsonrpc": "2.0", "method": method, "params": params}
        if request_id:
            payload["id"] = request_id
        response = await client.post("/mcp", headers=headers, json=payload)
        assert response.is_success, response.text
        return response

    async with app.state.mcp.run():
        initialized = await send("initialize", {
            "protocolVersion": "2025-11-25",
            "capabilities": {},
            "clientInfo": {"name": "tests", "version": "1"},
        })
        headers["mcp-session-id"] = initialized.headers["mcp-session-id"]
        headers["mcp-protocol-version"] = initialized.json()["result"]["protocolVersion"]
        await send("notifications/initialized", {}, None)
        tools = (await send("tools/list", {})).json()["result"]["tools"]
        assert {tool["name"] for tool in tools} == {"search_memory", "save_memory", "delete_memory", "list_memory"}
        for name, args in [
            ("list_memory", {}),
            ("search_memory", {"query": "example"}),
            ("save_memory", {"content": "example", "namespace": "Other"}),
            ("delete_memory", {"memory_id": "example"}),
        ]:
            handler = AsyncMock(return_value="{}")
            monkeypatch.setitem(mcp.handlers, name, handler)
            result = await send("tools/call", {"name": name, "arguments": args})
            assert not result.json()["result"].get("isError"), result.text
            handler.assert_awaited_once_with(**{**args, "namespace": args.get("namespace", "team").lower()})
        invalid = await send("tools/call", {"name": "list_memory", "arguments": {"limit": -1}})
        assert invalid.json()["result"]["isError"]
        assert (await client.delete("/mcp", headers=headers)).is_success
