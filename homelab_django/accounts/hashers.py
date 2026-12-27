"""পাসওয়ার্ড হ্যাশ করার নিয়ম: Argon2id, প্রতিটি পাসওয়ার্ডে আলাদা salt।

Django-র ডিফল্ট Argon2 প্রতি লগইনে ১০০ MB মেমরি নেয়; cPanel-এর শেয়ার্ড হোস্টিংয়ে একসাথে কয়েকজন লগইন করলে
মেমরির সীমা পেরিয়ে সাইট থেমে যেতে পারে। তাই OWASP-এর সুপারিশ করা মান: ১৯ MB, ২ বার, ১ থ্রেড।
https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
"""
from django.contrib.auth.hashers import Argon2PasswordHasher


class HomelabArgon2Hasher(Argon2PasswordHasher):
    time_cost = 2
    memory_cost = 19 * 1024
    parallelism = 1
