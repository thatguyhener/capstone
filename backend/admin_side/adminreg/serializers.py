from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Student, Enrollee, Alumni


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)


class StudentSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = [
            'id', 'student_id', 'first_name', 'middle_name', 'last_name', 'full_name',
            'email', 'phone', 'birth_date', 'gender', 'program', 'year_level', 'strand_or_course',
            'address', 'city', 'province', 'postal_code', 'contact', 'status',
            'document_submitted_date', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_full_name(self, obj):
        """Return concatenated full name"""
        if obj.middle_name:
            return f"{obj.first_name} {obj.middle_name} {obj.last_name}"
        return f"{obj.first_name} {obj.last_name}"


class RegisterSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    first_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    last_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['full_name', 'first_name', 'last_name', 'username', 'password', 'confirm_password']
        extra_kwargs = {
            'password': {'write_only': True}
        }

    def validate(self, attrs):
        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError(
                {"confirm_password": "Passwords do not match."}
            )

        first_name = (attrs.get('first_name') or '').strip()
        last_name = (attrs.get('last_name') or '').strip()
        full_name = (attrs.get('full_name') or '').strip()

        if not (first_name and last_name):
            if not full_name:
                raise serializers.ValidationError(
                    {"first_name": "First and last name are required."}
                )

            name_parts = full_name.split()
            if len(name_parts) < 2:
                raise serializers.ValidationError(
                    {"full_name": "Please provide both first and last name."}
                )

        return attrs

    def create(self, validated_data):
        full_name = (validated_data.pop('full_name', '') or '').strip()
        first_name = (validated_data.pop('first_name', '') or '').strip()
        last_name = (validated_data.pop('last_name', '') or '').strip()
        validated_data.pop('confirm_password')

        if not (first_name and last_name):
            name_parts = full_name.split()
            first_name = name_parts[0] if name_parts else ''
            last_name = ' '.join(name_parts[1:]) if len(name_parts) > 1 else ''

        user = User.objects.create_user(
            username=validated_data['username'],
            password=validated_data['password'],
            first_name=first_name,
            last_name=last_name,
        )
        return user


class EnrolleeSerializer(serializers.ModelSerializer):
    personalInfo = serializers.SerializerMethodField()

    class Meta:
        model = Enrollee
        fields = [
            'id', 'enrollee_code', 'tracking_number', 'full_name',
            'program', 'year_level', 'application_date',
            'documents_submitted', 'total_documents', 'status',
            'birth_date', 'contact_number', 'guardian_name',
            'email', 'address', 'guardian_contact',
            'attachments', 'personalInfo', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_personalInfo(self, obj):
        return {
            'fullName': obj.full_name,
            'birthDate': obj.birth_date.isoformat() if obj.birth_date else '',
            'contactNumber': obj.contact_number or '',
            'program': obj.program,
            'guardianName': obj.guardian_name or '',
            'email': obj.email or '',
            'address': obj.address or '',
            'yearLevel': obj.year_level,
            'guardianContact': obj.guardian_contact or '',
        }


class AlumniSerializer(serializers.ModelSerializer):
    class Meta:
        model = Alumni
        fields = [
            'id', 'student_id', 'full_name', 'program', 'year_graduated',
            'contact', 'became_alumni_on', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'became_alumni_on']