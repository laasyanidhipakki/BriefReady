import re
from typing import Any

_DOMAIN_PATTERNS: dict[str, re.Pattern[str]] = {
    "ecommerce": re.compile(
        r"\b(?:e-?commerce|online store|web store|shop|marketplace|cart|checkout|sell\s+\w+|orders?|catalog|products?)\b",
        re.IGNORECASE,
    ),
    "portfolio": re.compile(
        r"\b(?:portfolio|personal website|brochure|showcase|resume|cv|landing page|static site|static website)\b",
        re.IGNORECASE,
    ),
    "webapp": re.compile(
        r"\b(?:web\s*app|application|platform|portal|dashboard|saas|booking|system|api|backend)\b",
        re.IGNORECASE,
    ),
}

_ASPECT_RULES: list[dict[str, Any]] = [
    {
        "category": "Payment requirements",
        "item": "Payment methods, gateway, and currency handling",
        "relevance_domains": {"ecommerce"},
        "relevance_pattern": re.compile(
            r"\b(?:e-?commerce|store|shop|sell|checkout|cart|subscription|billing|payment|paid|marketplace)\b",
            re.IGNORECASE,
        ),
        "specified_pattern": re.compile(
            r"\b(?:stripe|paypal|razorpay|square|credit card|debit card|payment gateway|apple pay|google pay|currency|currencies|refund policy|no payments?)\b",
            re.IGNORECASE,
        ),
        "reason": "The project involves selling or transactions, but payment providers, supported methods, and currencies are not specified.",
        "suggested_question": "Which payment gateways, currencies, and refund or checkout workflows should be supported?",
    },
    {
        "category": "Authentication",
        "item": "User authentication and account access method",
        "relevance_domains": {"ecommerce", "webapp"},
        "relevance_pattern": re.compile(
            r"\b(?:users?|accounts?|profiles?|customers?|members?|admins?|dashboard|portal|login|sign\s*up)\b",
            re.IGNORECASE,
        ),
        "specified_pattern": re.compile(
            r"\b(?:oauth|sso|jwt|mfa|2fa|two-factor|passwordless|magic link|email and password|without login|no login|guest checkout|social login)\b",
            re.IGNORECASE,
        ),
        "reason": "The project involves users or accounts, but the authentication mechanism is not specified.",
        "suggested_question": "How should users authenticate (e.g., email/password, OAuth/SSO, MFA, or guest access)?",
    },
    {
        "category": "User roles and permissions",
        "item": "User roles and access control permissions",
        "relevance_domains": {"ecommerce", "webapp"},
        "relevance_pattern": re.compile(
            r"\b(?:users?|admins?|customers?|team|members?|staff|moderators?|dashboard|portal|manage)\b",
            re.IGNORECASE,
        ),
        "specified_pattern": re.compile(
            r"\b(?:rbac|role-based|permissions?|access control|admins?\s+(?:can|must|should)|guests?\s+(?:can|must|should)|only admins?)\b",
            re.IGNORECASE,
        ),
        "reason": "Multiple user types or management actions are implied, but specific roles and permissions are not defined.",
        "suggested_question": "What distinct user roles exist, and what permissions should each role have?",
    },
    {
        "category": "Data storage",
        "item": "Database and file storage requirements",
        "relevance_domains": {"ecommerce", "webapp"},
        "relevance_pattern": re.compile(
            r"\b(?:data|records?|profiles?|orders?|products?|history|upload|files?|images?|accounts?|users?|database|store)\b",
            re.IGNORECASE,
        ),
        "specified_pattern": re.compile(
            r"\b(?:sqlite|postgres|postgresql|mysql|mongodb|dynamodb|s3|cloud storage|blob storage|database|retention policy|local storage)\b",
            re.IGNORECASE,
        ),
        "reason": "The system manages persistent data, but storage technology, media hosting, or retention requirements are not specified.",
        "suggested_question": "What database or file storage solution and data retention rules are required?",
    },
    {
        "category": "Notifications",
        "item": "User and system notification channels",
        "relevance_domains": {"ecommerce"},
        "relevance_pattern": re.compile(
            r"\b(?:orders?|booking|alert|notify|notification|reminder|confirmation|updates?|messages?)\b",
            re.IGNORECASE,
        ),
        "specified_pattern": re.compile(
            r"\b(?:email notifications?|sms|push notifications?|in-app notifications?|webhooks?|no notifications?)\b",
            re.IGNORECASE,
        ),
        "reason": "Key events or updates are implied, but notification channels and triggers are not specified.",
        "suggested_question": "Which events should trigger notifications, and which channels (email, SMS, push, in-app) should be used?",
    },
    {
        "category": "Integrations",
        "item": "Third-party service and API integrations",
        "relevance_domains": set(),
        "relevance_pattern": re.compile(
            r"\b(?:integrat\w+|third-?party|external|api|sync|crm|erp|analytics|shipping|webhook)\b",
            re.IGNORECASE,
        ),
        "specified_pattern": re.compile(
            r"\b(?:stripe|sendgrid|twilio|google analytics|salesforce|hubspot|shopify|no integrations?|no third-party)\b",
            re.IGNORECASE,
        ),
        "reason": "External integrations or APIs are mentioned without specifying the exact services or data exchange requirements.",
        "suggested_question": "Which specific third-party services or external APIs need to be integrated?",
    },
    {
        "category": "Security",
        "item": "Data protection and security controls",
        "relevance_domains": {"ecommerce", "webapp"},
        "relevance_pattern": re.compile(
            r"\b(?:password|payment|personal data|user|account|admin|login|auth|api|gdpr|hipaa)\b",
            re.IGNORECASE,
        ),
        "specified_pattern": re.compile(
            r"\b(?:encrypt(?:ed|ion)?|https|ssl|tls|gdpr|hipaa|soc\s*2|rate limit(?:ing)?|csrf|hashing|hashed)\b",
            re.IGNORECASE,
        ),
        "reason": "The system handles user accounts or sensitive operations, but security and compliance requirements are not specified.",
        "suggested_question": "What security, encryption, or regulatory compliance standards (e.g., HTTPS, GDPR, rate limiting) must be met?",
    },
    {
        "category": "Performance",
        "item": "Performance, latency, and scalability targets",
        "relevance_domains": {"webapp"},
        "relevance_pattern": re.compile(
            r"\b(?:traffic|concurrent|scale|scalable|real-?time|fast|speed|dashboard|search|api)\b",
            re.IGNORECASE,
        ),
        "specified_pattern": re.compile(
            r"\b(?:latency|response time|load time|milliseconds?|seconds?|ms|uptime|99(?:\.\d+)?%|concurrent users|throughput)\b",
            re.IGNORECASE,
        ),
        "reason": "The description implies interactive or multi-user usage without measurable performance or scalability targets.",
        "suggested_question": "What are the expected user concurrency, response time, or uptime targets?",
    },
    {
        "category": "Deployment",
        "item": "Hosting environment and deployment strategy",
        "relevance_domains": {"ecommerce", "portfolio", "webapp"},
        "relevance_pattern": re.compile(
            r"\b(?:website|site|app|application|platform|portal|store|api|deploy|host)\b",
            re.IGNORECASE,
        ),
        "specified_pattern": re.compile(
            r"\b(?:aws|gcp|azure|vercel|netlify|heroku|docker|kubernetes|on-?premise|hosting|ci/cd|github pages)\b",
            re.IGNORECASE,
        ),
        "reason": "The target hosting platform and deployment environment are not specified.",
        "suggested_question": "Where should the application be hosted and deployed (e.g., AWS, Vercel, Netlify, Docker, or on-premise)?",
    },
    {
        "category": "Maintenance",
        "item": "Ongoing maintenance, updates, and monitoring",
        "relevance_domains": {"ecommerce", "portfolio", "webapp"},
        "relevance_pattern": re.compile(
            r"\b(?:website|site|app|application|platform|portal|store|content|blog|portfolio)\b",
            re.IGNORECASE,
        ),
        "specified_pattern": re.compile(
            r"\b(?:maintenance|sla|monitoring|logging|cms|content management|self-hosted updates|no ongoing maintenance)\b",
            re.IGNORECASE,
        ),
        "reason": "Post-launch content updates, monitoring, or maintenance expectations are not specified.",
        "suggested_question": "How will content updates, monitoring, and ongoing maintenance be handled after launch?",
    },
]


def _detect_domains(text: str) -> set[str]:
    """Identify high-level project domains present in the description."""
    return {
        domain for domain, pattern in _DOMAIN_PATTERNS.items() if pattern.search(text)
    }


def detect_missing_information(
    original_description: str | None,
    extracted: dict[str, Any] | None = None,
    classified: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Identify relevant missing project details without inventing requirements.

    Uses the original description plus any extracted/classified requirements to
    determine which project aspects are relevant yet unspecified.
    """
    safe_description = original_description or ""
    if not safe_description.strip():
        return {
            "original_text": safe_description,
            "missing_information": [],
            "total_missing": 0,
        }

    combined_parts = [safe_description]
    if extracted:
        for req in extracted.get("requirements") or []:
            if isinstance(req, dict) and req.get("statement"):
                combined_parts.append(str(req["statement"]))
    if classified:
        for req in classified.get("classified_requirements") or []:
            if isinstance(req, dict) and req.get("statement"):
                combined_parts.append(str(req["statement"]))

    combined_text = "\n".join(combined_parts)
    domains = _detect_domains(combined_text)

    missing_items: list[dict[str, str]] = []
    seen_categories: set[str] = set()

    for rule in _ASPECT_RULES:
        category = rule["category"]
        if category in seen_categories:
            continue

        is_relevant = bool(domains & rule["relevance_domains"]) or bool(
            rule["relevance_pattern"].search(combined_text)
        )
        if not is_relevant:
            continue

        if rule["specified_pattern"].search(combined_text):
            continue

        seen_categories.add(category)
        missing_items.append(
            {
                "item": rule["item"],
                "category": category,
                "reason": rule["reason"],
                "suggested_question": rule["suggested_question"],
                "supporting_context": safe_description,
            }
        )

    return {
        "original_text": safe_description,
        "missing_information": missing_items,
        "total_missing": len(missing_items),
    }
