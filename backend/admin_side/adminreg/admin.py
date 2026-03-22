from django.contrib import admin
from .models import Student

@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
	list_display = ('student_id', 'first_name', 'last_name', 'email', 'program', 'year_level', 'status', 'created_at')
	list_filter = ('status', 'program', 'year_level', 'gender', 'created_at')
	search_fields = ('student_id', 'first_name', 'last_name', 'email', 'phone')
	readonly_fields = ('created_at', 'updated_at')
	fieldsets = (
		('Personal Information', {
			'fields': ('student_id', 'first_name', 'middle_name', 'last_name', 'email', 'phone', 'birth_date', 'gender')
		}),
		('Academic Information', {
			'fields': ('program', 'year_level', 'status')
		}),
		('Address Information', {
			'fields': ('address', 'city', 'province', 'postal_code')
		}),
		('Document Information', {
			'fields': ('contact', 'document_submitted_date')
		}),
		('System Information', {
			'fields': ('created_at', 'updated_at'),
			'classes': ('collapse',)
		}),
	)
	ordering = ('-created_at',)

# Register your models here.
