#!/usr/bin/env python
import os

# Update views.py
views_path = 'adminreg/views.py'
with open(views_path, 'r') as f:
    content = f.read()

# Add redirect import at the top
if 'from django.shortcuts import redirect' not in content:
    content = 'from django.shortcuts import redirect\n' + content

# Add root_redirect function before StudentViewSet
root_redirect_func = '''

def root_redirect(request):
    """Redirect root URL to frontend on localhost:5173"""
    return redirect('http://localhost:5173')
'''

if 'class StudentViewSet' in content and 'def root_redirect' not in content:
    content = content.replace('class StudentViewSet', root_redirect_func + '\nclass StudentViewSet')

with open(views_path, 'w') as f:
    f.write(content)

print('views.py updated')

# Update urls.py
urls_path = 'admin_side/urls.py'
with open(urls_path, 'r') as f:
    urls_content = f.read()

# Update imports
if 'from adminreg.views import root_redirect' not in urls_content:
    urls_content = urls_content.replace(
        'from django.urls import path,include',
        'from django.urls import path, include\nfrom adminreg.views import root_redirect'
    )

# Add root path
if "path('', root_redirect" not in urls_content:
    urls_content = urls_content.replace(
        'urlpatterns = [',
        "urlpatterns = [\n    path('', root_redirect, name='root'),"
    )

with open(urls_path, 'w') as f:
    f.write(urls_content)

print('urls.py updated')
print('SUCCESS: Root URL now redirects to http://localhost:5173')
