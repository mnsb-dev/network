from django import forms

class Register(forms.Form):
    username = forms.CharField(max_length=30)
    email = forms.EmailField()
    password = forms.CharField(widget=forms.PasswordInput())
    profile = forms.CharField(max_length=100, widget=forms.Textarea())
    image = forms.URLField()