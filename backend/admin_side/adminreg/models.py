from django.db import models

class Student(models.Model):
    STATUS_CHOICES = [
        ('Complete', 'Complete'),
        ('Incomplete', 'Incomplete'),
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
        ('Graduated', 'Graduated'),
        ('Transferred', 'Transferred'),
    ]
    
    student_id = models.CharField(max_length=20, unique=True)
    first_name = models.CharField(max_length=100)
    middle_name = models.CharField(max_length=100, blank=True, null=True)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    birth_date = models.DateField(blank=True, null=True)
    gender = models.CharField(max_length=20, blank=True, choices=[('M', 'Male'), ('F', 'Female'), ('Other', 'Other')])
    program = models.CharField(max_length=100)
    year_level = models.CharField(max_length=50)
    strand_or_course = models.CharField(max_length=150, blank=True, null=True)
    address = models.CharField(max_length=255, blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    province = models.CharField(max_length=100, blank=True, null=True)
    postal_code = models.CharField(max_length=20, blank=True, null=True)
    contact = models.CharField(max_length=20, blank=True, null=True)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default="Complete")
    document_submitted_date = models.DateField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.student_id} - {self.first_name} {self.last_name}"


class GradeTemplate(models.Model):
    TEMPLATE_TYPE_CHOICES = [
        ('college', 'College'),
        ('shs', 'SHS'),
    ]

    template_type = models.CharField(max_length=20, choices=TEMPLATE_TYPE_CHOICES)
    file = models.FileField(upload_to='grade_templates/')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.get_template_type_display()} Template ({self.file.name})"


class Enrollee(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
    ]

    enrollee_code = models.CharField(max_length=20, unique=True)
    tracking_number = models.CharField(max_length=50, unique=True)
    full_name = models.CharField(max_length=200)
    program = models.CharField(max_length=150)
    year_level = models.CharField(max_length=50)
    application_date = models.DateField()
    documents_submitted = models.PositiveIntegerField(default=0)
    total_documents = models.PositiveIntegerField(default=4)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')

    birth_date = models.DateField(blank=True, null=True)
    contact_number = models.CharField(max_length=30, blank=True, null=True)
    guardian_name = models.CharField(max_length=200, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    address = models.CharField(max_length=255, blank=True, null=True)
    guardian_contact = models.CharField(max_length=30, blank=True, null=True)

    attachments = models.JSONField(default=list, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.enrollee_code} - {self.full_name}"


class Alumni(models.Model):
    student_id = models.CharField(max_length=20, unique=True)
    full_name = models.CharField(max_length=200)
    program = models.CharField(max_length=150)
    year_graduated = models.CharField(max_length=10, blank=True, default='')
    contact = models.CharField(max_length=30, blank=True, default='')
    became_alumni_on = models.DateField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.student_id} - {self.full_name}"