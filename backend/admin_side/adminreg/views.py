from django.shortcuts import redirect
from django.contrib.auth.models import Group
from django.http import FileResponse
from rest_framework.response import Response
from rest_framework.decorators import api_view
from rest_framework import status
from django.contrib.auth import authenticate
from rest_framework.views import APIView
from .serializers import RegisterSerializer
from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from .models import Student, GradeTemplate, Enrollee, Alumni
from .serializers import StudentSerializer, EnrolleeSerializer, AlumniSerializer




def root_redirect(request):
    """Redirect root URL to frontend on localhost:5173"""
    return redirect('http://localhost:5173')

class StudentViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Student CRUD operations:
    - LIST: GET /api/students/
    - CREATE: POST /api/students/
    - RETRIEVE: GET /api/students/{id}/
    - UPDATE: PUT/PATCH /api/students/{id}/
    - DELETE: DELETE /api/students/{id}/
    """
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
    permission_classes = [AllowAny]
    filterset_fields = ['program', 'year_level', 'status']
    search_fields = ['student_id', 'first_name', 'last_name', 'email', 'phone']
    ordering_fields = ['created_at', 'student_id', 'first_name']
    ordering = ['-created_at']


class EnrolleeViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Enrollee CRUD operations:
    - LIST: GET /api/enrollees/
    - CREATE: POST /api/enrollees/
    - RETRIEVE: GET /api/enrollees/{id}/
    - UPDATE: PUT/PATCH /api/enrollees/{id}/
    - DELETE: DELETE /api/enrollees/{id}/
    """
    queryset = Enrollee.objects.all()
    serializer_class = EnrolleeSerializer
    permission_classes = [AllowAny]
    filterset_fields = ['status', 'program', 'year_level']
    search_fields = ['enrollee_code', 'tracking_number', 'full_name', 'program']
    ordering_fields = ['created_at', 'application_date', 'enrollee_code']
    ordering = ['-created_at']


class AlumniViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Alumni CRUD operations:
    - LIST: GET /api/alumni/
    - CREATE: POST /api/alumni/
    - RETRIEVE: GET /api/alumni/{id}/
    - UPDATE: PUT/PATCH /api/alumni/{id}/
    - DELETE: DELETE /api/alumni/{id}/
    """
    queryset = Alumni.objects.all()
    serializer_class = AlumniSerializer
    permission_classes = [AllowAny]
    filterset_fields = ['program', 'year_graduated']
    search_fields = ['student_id', 'full_name', 'program']
    ordering_fields = ['created_at', 'student_id', 'year_graduated']
    ordering = ['-created_at']


@api_view(['GET'])
def hello_w(request):
    return Response({"message": "Hello pota"})


@api_view(['POST'])
def login_view(request):
    username = request.data.get("username")
    password = request.data.get("password")

    user = authenticate(username=username, password=password)

    if user is not None:
        first_name = (user.first_name or '').strip()
        last_name = (user.last_name or '').strip()
        full_name = f"{first_name} {last_name}".strip()
        display_name = full_name or user.get_full_name().strip() or user.username
        if user.is_superuser:
            role = 'Admin'
        elif user.groups.filter(name='Registrar').exists():
            role = 'Registrar'
        else:
            role = 'Admin'
        return Response(
            {
                "message": "Login successful",
                "username": user.username,
                "display_name": display_name,
                "role": role,
            },
            status=status.HTTP_200_OK,
        )

    return Response(
        {"message": "Invalid username or password"},
        status=status.HTTP_401_UNAUTHORIZED,
    )


class RegisterView(APIView):
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Account created successfully"},
                status=status.HTTP_201_CREATED
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CreateRegistrarAccountView(APIView):
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user = serializer.save()
        registrar_group, _ = Group.objects.get_or_create(name='Registrar')
        user.groups.add(registrar_group)

        return Response(
            {
                "message": "Registrar account created successfully",
                "registrar": {
                    "username": user.username,
                    "display_name": user.get_full_name().strip() or user.username,
                    "role": "Registrar",
                },
            },
            status=status.HTTP_201_CREATED,
        )


@api_view(['GET'])
def download_grade_template(request):
    template_type = (request.query_params.get('type') or '').strip().lower()

    if template_type not in {'college', 'shs'}:
        return Response(
            {'message': 'Invalid template type. Use "college" or "shs".'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    template = (
        GradeTemplate.objects.filter(template_type=template_type, is_active=True)
        .order_by('-created_at')
        .first()
    )

    if not template or not template.file:
        return Response(
            {'message': f'No active {template_type.upper()} template found.'},
            status=status.HTTP_404_NOT_FOUND,
        )

    filename = template.file.name.split('/')[-1]
    return FileResponse(template.file.open('rb'), as_attachment=True, filename=filename)
