"""ব্রাউজারকে নিরাপত্তার নিয়ম জানানো।"""
import secrets

from django.utils.functional import SimpleLazyObject


class SecurityHeadersMiddleware:
    """Content-Security-Policy: পেজে শুধু আমাদের নিজের স্ক্রিপ্ট চলে।

    কোনো ফাঁকে কেউ পেজে <script> বা onclick ঢুকিয়ে ফেললেও ব্রাউজার তা চালায় না। তাই টেমপ্লেটে onclick= লেখা যাবে না,
    কাজটি static/js-এর ফাইলে লিখতে হবে। একান্ত দরকার হলে <script nonce="{{ request.csp_nonce }}">।
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        request.csp_nonce = SimpleLazyObject(lambda: secrets.token_urlsafe(16))
        response = self.get_response(request)
        response.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()")
        if response.get("Content-Type", "").startswith("text/html"):  # PDF-এ দিলে ব্রাউজারের PDF ভিউয়ার আটকে যেতে পারে
            response.setdefault("Content-Security-Policy", "; ".join([
                "default-src 'self'", f"script-src 'self' 'nonce-{request.csp_nonce}'",
                "style-src 'self' 'unsafe-inline'",  # অনেক টেমপ্লেটে style="--i:1" আছে
                "img-src 'self' data: blob:", "object-src 'none'", "base-uri 'self'", "form-action 'self'",
                "frame-ancestors 'none'"]))
        return response
