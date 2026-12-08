from django.db import models


class Division(models.Model):
    name = models.CharField("নাম (ইংরেজি)", max_length=100, unique=True)
    bn_name = models.CharField("নাম (বাংলা)", max_length=100)
    lat = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    lng = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "বিভাগ"
        verbose_name_plural = "বিভাগ"

    def __str__(self):
        return self.bn_name or self.name


class District(models.Model):
    division = models.ForeignKey(Division, on_delete=models.PROTECT, related_name="districts", verbose_name="বিভাগ")
    name = models.CharField("নাম (ইংরেজি)", max_length=100)
    bn_name = models.CharField("নাম (বাংলা)", max_length=100)
    lat = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    lng = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    is_serviceable = models.BooleanField("সেবা দেওয়া হয়", default=False)

    class Meta:
        ordering = ["name"]
        verbose_name = "জেলা"
        verbose_name_plural = "জেলা"

    def __str__(self):
        return self.bn_name or self.name


class Thana(models.Model):
    district = models.ForeignKey(District, on_delete=models.PROTECT, related_name="thanas", verbose_name="জেলা")
    name = models.CharField("নাম (ইংরেজি)", max_length=100)
    bn_name = models.CharField("নাম (বাংলা)", max_length=100)
    is_serviceable = models.BooleanField("সেবা দেওয়া হয়", default=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "থানা"
        verbose_name_plural = "থানা"

    def __str__(self):
        return self.bn_name or self.name
