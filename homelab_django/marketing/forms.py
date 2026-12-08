from django import forms

from core.models import Status

from .models import SMSDraft


class SMSForm(forms.Form):
    numbers = forms.CharField(label="মোবাইল নম্বরসমূহ", widget=forms.Textarea(attrs={
        "rows": 6, "placeholder": "01711XXXXXX, 01811XXXXXX ... (কমা, স্পেস বা নতুন লাইনে আলাদা করুন)"}))
    draft = forms.ModelChoiceField(label="খসড়া থেকে নিন (ঐচ্ছিক)", required=False, empty_label="খসড়া ছাড়া",
                                   queryset=SMSDraft.objects.filter(status=Status.ACTIVE))
    message = forms.CharField(label="বার্তা", widget=forms.Textarea(attrs={"rows": 5, "data-sms-counter": "1"}))
    note = forms.CharField(label="নিজের জন্য নোট (ঐচ্ছিক)", required=False, max_length=255)


class DraftForm(forms.ModelForm):
    class Meta:
        model = SMSDraft
        fields = ["title", "message"]
        widgets = {"message": forms.Textarea(attrs={"rows": 4, "data-sms-counter": "1"})}
