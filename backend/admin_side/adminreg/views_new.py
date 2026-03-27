from django.shortcuts import redirect
from rest_framework.response import Response
from rest_framework.decorators import api_view
from rest_framework import status
from django.contrib.auth import authenticate
from rest_framework.views import APIView
from .serializers import RegisterSerializer
from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from .models import Student
from .serializers import StudentSerializer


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


@api_view(['GET'])
def hello_w(request):
    return Response({"message": "Hello pota"})


@api_view(['POST'])
def login_view(request):
    username = request.data.get("username")
    password = request.data.get("password")

    user = authenticate(username=username, password=password)

    if user is not None:
        return Response(
            {
                "message": "Login successful",
                "username": user.username,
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
