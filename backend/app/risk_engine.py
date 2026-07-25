from dataclasses import dataclass


@dataclass
class RiskResult:
    score: int
    level: str
    recommendation: str
    reasons: list[str]


def analyze_claim(
    *,
    claim_amount: float,
    previous_claims: int,
    policy_age_days: int,
    accident_type: str,
    police_report: bool,
    photos_attached: bool,
) -> RiskResult:
    """
    Prototype V0:
    A transparent rule-based scoring engine.

    This is intentionally not presented as a fraud decision model.
    It only prioritizes claims for employee review until a validated,
    anonymized historical dataset is available.
    """
    score = 5
    reasons: list[str] = []

    if claim_amount >= 200_000:
        score += 30
        reasons.append("Very high claim amount")
    elif claim_amount >= 100_000:
        score += 20
        reasons.append("High claim amount")
    elif claim_amount >= 50_000:
        score += 10
        reasons.append("Claim amount above the prototype review threshold")

    if previous_claims >= 4:
        score += 25
        reasons.append("Four or more previous claims")
    elif previous_claims >= 2:
        score += 15
        reasons.append("Multiple previous claims")
    elif previous_claims == 1:
        score += 5
        reasons.append("One previous claim")

    if policy_age_days < 30:
        score += 25
        reasons.append("Claim submitted within 30 days of policy start")
    elif policy_age_days < 90:
        score += 15
        reasons.append("Recently issued policy")
    elif policy_age_days < 180:
        score += 8
        reasons.append("Policy is less than six months old")

    if not police_report:
        score += 10
        reasons.append("Police report not attached")

    if not photos_attached:
        score += 10
        reasons.append("Damage photos not attached")

    if accident_type == "theft":
        score += 15
        reasons.append("Theft claims require additional verification")
    elif accident_type == "total_loss":
        score += 20
        reasons.append("Total-loss claim requires specialist review")
    elif accident_type == "fire":
        score += 10
        reasons.append("Fire claim requires additional documentation")

    score = min(score, 100)

    if score >= 65:
        level = "high"
        recommendation = "Requires priority manual review"
    elif score >= 35:
        level = "medium"
        recommendation = "Standard manual review"
    else:
        level = "low"
        recommendation = "Normal processing queue"

    if not reasons:
        reasons.append("No prototype risk indicators were triggered")

    return RiskResult(
        score=score,
        level=level,
        recommendation=recommendation,
        reasons=reasons,
    )
