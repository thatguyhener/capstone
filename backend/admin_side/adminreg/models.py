from django.db import models

class Student(models.Model):
    student_id = models.CharField(max_length=20, unique=True)
    full_name = models.CharField(max_length=150)
    program = models.CharField(max_length=100)
    year_level = models.CharField(max_length=50)
    contact = models.CharField(max_length=20, blank=True)
    status = models.CharField(max_length=30, default="Complete")

    def __str__(self):
        return f"{self.student_id} - {self.full_name}"