#!/usr/bin/env python3
"""Optional FastAPI HTTP server exposing BidTrap Hunter Backend APIs for Round 2 MVP.

Run locally:
  uvicorn backend.api_server:app --reload --port 8000
"""

from __future__ import annotations

import os
from typing import Any, Literal

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse

from backend.email_digest import render_email_html
from backend.montecarlo_engine import run_scenario
from backend.pareto_optimizer import run_pareto_optimizer
from backend.rule_engine import run_audit
from backend.tco_optimizer import run_tco_optimization

app = FastAPI(
    title="BidTrap Hunter Local Demo API",
    version="1.1.0",
    description="Hybrid Rule Engine, TCO Cost Optimizer, Pareto, Scenario Simulation & Daily Email Digest.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/api/v1/health")
def health() -> dict[str, str]:
    deployment = os.getenv("DEPLOYMENT_MODE", "local-demo")
    return {"status": "ok", "service": "bidtrap-hunter-backend",
            "sovereign_mode": deployment, "deployment_mode": deployment, "data_mode": "local-fixtures"}


@app.get("/api/v1/audit")
def get_audit() -> dict[str, Any]:
    return run_audit()


@app.get("/api/v1/tco")
def get_tco() -> dict[str, Any]:
    return run_tco_optimization()


@app.get("/api/v1/pareto")
def get_pareto() -> dict[str, Any]:
    return run_pareto_optimizer()


@app.get("/api/v1/montecarlo")
def get_montecarlo(
    n_trials: int = Query(10000, description="1000, 5000, 10000"),
    shift: float = Query(0.0, ge=-4, le=4, allow_inf_nan=False),
    cost_vnd: int | None = Query(None, gt=0, le=2**53 - 1),
    mode: Literal["egp", "demo"] = "egp",
) -> dict[str, Any]:
    try:
        return run_scenario(n_trials=n_trials, shift_pp=shift, cost_vnd=cost_vnd, mode=mode)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


@app.get("/api/v1/digest/preview", response_class=HTMLResponse)
def get_digest_preview() -> str:
    return render_email_html()
