"""cPanel "Setup Python App" (Phusion Passenger) এই ফাইল দিয়ে সাইট চালু করে।"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "homelab.settings")

from django.core.wsgi import get_wsgi_application  # noqa: E402

application = get_wsgi_application()
