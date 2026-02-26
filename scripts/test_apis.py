#!/usr/bin/env python3
"""
API smoke tests for the microservices project.

Usage:
  python scripts/test_apis.py
  python scripts/test_apis.py --user-base-url http://localhost:3001 --order-base-url http://localhost:3002
"""

from __future__ import annotations

import argparse
import json
import sys
import uuid
import urllib.error
import urllib.request
from dataclasses import dataclass


@dataclass
class TestStats:
    passed: int = 0
    failed: int = 0


def http_request(method: str, url: str, payload: dict | None = None) -> tuple[int, dict]:
    data = None
    headers = {"Content-Type": "application/json"}

    if payload is not None:
        data = json.dumps(payload).encode("utf-8")

    req = urllib.request.Request(url=url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=10) as response:
            status = response.status
            body = response.read().decode("utf-8")
            return status, json.loads(body) if body else {}
    except urllib.error.HTTPError as err:
        body = err.read().decode("utf-8") if err.fp else ""
        parsed = {}
        if body:
            try:
                parsed = json.loads(body)
            except json.JSONDecodeError:
                parsed = {"raw": body}
        return err.code, parsed


def run_test(name: str, func, stats: TestStats) -> None:
    try:
        func()
        stats.passed += 1
        print(f"[PASS] {name}")
    except Exception as exc:
        stats.failed += 1
        print(f"[FAIL] {name} - {exc}")


def assert_status(actual: int, expected: int, body: dict) -> None:
    if actual != expected:
        raise AssertionError(f"expected status {expected}, got {actual}; body={body}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Run API smoke tests")
    parser.add_argument("--user-base-url", default="http://localhost:3001")
    parser.add_argument("--order-base-url", default="http://localhost:3002")
    args = parser.parse_args()

    user_base = args.user_base_url.rstrip("/")
    order_base = args.order_base_url.rstrip("/")

    print("Running API smoke tests...")
    print(f"User Service: {user_base}")
    print(f"Order Service: {order_base}")

    stats = TestStats()
    state: dict[str, str] = {}

    def test_user_health() -> None:
        status, body = http_request("GET", f"{user_base}/health")
        assert_status(status, 200, body)
        if body.get("status") != "ok" or body.get("service") != "user-service":
            raise AssertionError(f"unexpected response: {body}")

    def test_order_health() -> None:
        status, body = http_request("GET", f"{order_base}/health")
        assert_status(status, 200, body)
        if body.get("status") != "ok" or body.get("service") != "order-service":
            raise AssertionError(f"unexpected response: {body}")

    def test_create_user() -> None:
        email = f"alice.{uuid.uuid4().hex[:8]}@example.com"
        payload = {"name": "Alice", "email": email}
        status, body = http_request("POST", f"{user_base}/api/users", payload)
        assert_status(status, 201, body)

        user_id = body.get("_id")
        if not user_id:
            raise AssertionError(f"missing _id in response: {body}")
        if body.get("email") != email:
            raise AssertionError(f"email mismatch: {body}")
        if body.get("orderCount") != 0:
            raise AssertionError(f"expected orderCount=0, got: {body}")

        state["email"] = email
        state["user_id"] = user_id

    def test_duplicate_email_409() -> None:
        payload = {"name": "Alice Again", "email": state["email"]}
        status, body = http_request("POST", f"{user_base}/api/users", payload)
        assert_status(status, 409, body)

    def test_invalid_user_400() -> None:
        payload = {"name": "Bad User", "email": "not-an-email"}
        status, body = http_request("POST", f"{user_base}/api/users", payload)
        assert_status(status, 400, body)

    def test_create_order() -> None:
        payload = {
            "userId": state["user_id"],
            "items": [{"name": "Book", "quantity": 2, "price": 10}],
            "totalPrice": 20,
        }
        status, body = http_request("POST", f"{order_base}/api/orders", payload)
        assert_status(status, 201, body)

        order_id = body.get("_id")
        if not order_id:
            raise AssertionError(f"missing _id in response: {body}")
        if body.get("userId") != state["user_id"]:
            raise AssertionError(f"userId mismatch: {body}")
        if float(body.get("totalPrice", -1)) != 20.0:
            raise AssertionError(f"expected totalPrice=20, got: {body}")

        state["order_id"] = order_id

    def test_invalid_order_400() -> None:
        payload = {"userId": "x", "items": [], "totalPrice": -1}
        status, body = http_request("POST", f"{order_base}/api/orders", payload)
        assert_status(status, 400, body)

    def test_user_404() -> None:
        status, body = http_request("GET", f"{user_base}/nope")
        assert_status(status, 404, body)

    def test_order_404() -> None:
        status, body = http_request("GET", f"{order_base}/nope")
        assert_status(status, 404, body)

    run_test("User health endpoint", test_user_health, stats)
    run_test("Order health endpoint", test_order_health, stats)
    run_test("Create user (201)", test_create_user, stats)
    run_test("Duplicate email returns 409", test_duplicate_email_409, stats)
    run_test("Invalid user payload returns 400", test_invalid_user_400, stats)
    run_test("Create order (201)", test_create_order, stats)
    run_test("Invalid order payload returns 400", test_invalid_order_400, stats)
    run_test("User service unknown route returns 404", test_user_404, stats)
    run_test("Order service unknown route returns 404", test_order_404, stats)

    print(f"\nSummary: {stats.passed} passed, {stats.failed} failed")
    if stats.failed:
        return 1

    print(f"Created userId: {state.get('user_id', '')}")
    print(f"Created orderId: {state.get('order_id', '')}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
